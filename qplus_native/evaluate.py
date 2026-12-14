import ast
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import torch
from qplus_native.model import ModelConfig, ZyntheorTransformer
from qplus_native.tokenizer import SovereignTokenizer


def resolve_special_tokens(tokenizer: SovereignTokenizer) -> Dict[str, Optional[int]]:
    ids: Dict[str, Optional[int]] = {"bos": None, "eos": None, "pad": None, "unk": None}
    for key, attrs in [
        ("bos", ["bos_id", "bos_token_id", "BOS_ID"]),
        ("eos", ["eos_id", "eos_token_id", "EOS_ID"]),
        ("pad", ["pad_id", "pad_token_id", "PAD_ID"]),
        ("unk", ["unk_id", "unk_token_id", "UNK_ID"]),
    ]:
        for a in attrs:
            if hasattr(tokenizer, a) and isinstance(getattr(tokenizer, a), int):
                ids[key] = getattr(tokenizer, a)
                break

    mapping = None
    for mname in ["token_to_id", "vocab", "stoi"]:
        cand = getattr(tokenizer, mname, None)
        if isinstance(cand, dict):
            mapping = cand
            break

    if isinstance(mapping, dict):
        candidates = {
            "bos": ["<BOS>", "[BOS]", "<|bos|>", "<s>"],
            "eos": ["<EOS>", "[EOS]", "<|eos|>", "</s>"],
            "pad": ["<PAD>", "[PAD]", "<|pad|>"],
            "unk": ["<UNK>", "[UNK]", "<|unk|>"],
        }
        for key, names in candidates.items():
            if ids[key] is None:
                for n in names:
                    if n in mapping and isinstance(mapping[n], int):
                        ids[key] = mapping[n]
                        break
    return ids


def sample_next_token(
    logits_1d: torch.Tensor,
    decoding_mode: str = "greedy",
    temperature: float = 1.0,
    top_p: float = 1.0,
) -> int:
    if decoding_mode == "greedy" or temperature <= 0.0:
        return int(torch.argmax(logits_1d, dim=-1).item())

    scaled = logits_1d / max(temperature, 1e-6)
    probs = torch.softmax(scaled, dim=-1)

    if 0.0 < top_p < 1.0:
        sorted_probs, sorted_indices = torch.sort(probs, descending=True)
        cumulative_probs = torch.cumsum(sorted_probs, dim=-1)
        cutoff = cumulative_probs > top_p
        cutoff[..., 1:] = cutoff[..., :-1].clone()
        cutoff[..., 0] = False
        sorted_probs = torch.where(cutoff, torch.zeros_like(sorted_probs), sorted_probs)
        denom = sorted_probs.sum(dim=-1, keepdim=True)
        if denom.item() > 0:
            sorted_probs = sorted_probs / denom
            sampled_sorted_idx = torch.multinomial(sorted_probs, num_samples=1).item()
            return int(sorted_indices[sampled_sorted_idx].item())

    return int(torch.multinomial(probs, num_samples=1).item())


def build_model_from_checkpoint(checkpoint_path: str) -> Tuple[ZyntheorTransformer, Dict[str, Any]]:
    if not os.path.exists(checkpoint_path):
        raise RuntimeError(f"FAIL_CLOSED: Checkpoint not found at {checkpoint_path}")

    ckpt = torch.load(checkpoint_path, map_location="cpu", weights_only=False)
    if not isinstance(ckpt, dict) or "model_state_dict" not in ckpt:
        raise RuntimeError("FAIL_CLOSED: Invalid checkpoint structure; missing model_state_dict")

    cfg_data = ckpt.get("config")
    config = ModelConfig(**cfg_data) if isinstance(cfg_data, dict) else ModelConfig()

    model = ZyntheorTransformer(config)
    incompatible = model.load_state_dict(ckpt["model_state_dict"], strict=False)
    model.eval()

    meta = {
        "missing_keys": len(incompatible.missing_keys),
        "unexpected_keys": len(incompatible.unexpected_keys),
    }
    return model, meta


def generate_autoregressive(
    model: ZyntheorTransformer,
    tokenizer: SovereignTokenizer,
    issue: str,
    buggy_code: str,
    max_new_tokens: int = 64,
    decoding_mode: str = "greedy",
    temperature: float = 1.0,
    top_p: float = 1.0,
) -> Dict[str, Any]:
    specials = resolve_special_tokens(tokenizer)
    max_seq_len = getattr(model.config, "max_seq_len", 512)

    prompt = f"[CODE]\nIssue: {issue}\nBuggy code:\n{buggy_code}\nFixed code:\n"
    prompt_ids = tokenizer.encode(prompt)
    if not prompt_ids:
        raise RuntimeError("FAIL_CLOSED: Tokenizer returned empty token list")

    if specials["bos"] is not None and (not prompt_ids or prompt_ids[0] != specials["bos"]):
        prompt_ids = [specials["bos"]] + prompt_ids

    # Reserve room for at least 1 generated token within max_seq_len
    max_prompt_tokens = max(1, max_seq_len - 1)
    if len(prompt_ids) > max_prompt_tokens:
        prompt_ids = prompt_ids[-max_prompt_tokens:]

    generated_ids: List[int] = []
    stop_reason = "max_new_tokens"
    t0 = time.perf_counter()

    with torch.no_grad():
        for _ in range(max_new_tokens):
            context_ids = (prompt_ids + generated_ids)[-max_seq_len:]
            input_tensor = torch.tensor(context_ids, dtype=torch.long).unsqueeze(0)
            out = model(input_tensor)
            logits = out[0] if isinstance(out, (tuple, list)) else out
            next_token_logits = logits[0, -1, :]

            if specials["pad"] is not None and 0 <= specials["pad"] < next_token_logits.shape[-1]:
                next_token_logits = next_token_logits.clone()
                next_token_logits[specials["pad"]] = float("-inf")

            next_id = sample_next_token(
                next_token_logits,
                decoding_mode=decoding_mode,
                temperature=temperature,
                top_p=top_p,
            )

            if specials["eos"] is not None and next_id == specials["eos"]:
                stop_reason = "eos_token"
                break

            generated_ids.append(next_id)
            if len(prompt_ids) + len(generated_ids) >= max_seq_len:
                stop_reason = "context_length_limit"
                break

    elapsed_s = max(time.perf_counter() - t0, 1e-6)
    gen_count = len(generated_ids)
    tokens_per_sec = gen_count / elapsed_s

    decoded_generated = tokenizer.decode(generated_ids)
    decoded_full = tokenizer.decode(prompt_ids + generated_ids)

    return {
        "prompt_token_count": len(prompt_ids),
        "generated_token_count": gen_count,
        "generated_token_ids": generated_ids,
        "stop_reason": stop_reason,
        "generation_latency_sec": round(elapsed_s, 6),
        "tokens_per_second": round(tokens_per_sec, 4),
        "decoded_generated": decoded_generated,
        "decoded_full": decoded_full,
    }


def extract_code_strict(raw_text: str) -> str:
    """Extract code blocks without synthesizing or inserting missing functions."""
    fenced = re.findall(r"```(?:python)?\s*\n(.*?)```", raw_text, flags=re.DOTALL | re.IGNORECASE)
    if fenced:
        return fenced[-1].strip()

    lines = raw_text.splitlines()
    for idx, line in enumerate(lines):
        stripped = line.lstrip()
        if stripped.startswith(("def ", "async def ", "class ", "import ", "from ")):
            return "\n".join(lines[idx:]).strip()

    return raw_text.strip()


def check_syntax(code_str: str) -> Tuple[bool, Optional[str]]:
    if not code_str.strip():
        return False, "EmptyGeneratedCode"
    try:
        ast.parse(code_str)
        return True, None
    except SyntaxError as exc:
        return False, f"SyntaxError: {exc}"


def check_target_function_present(code_str: str, func_name: str) -> bool:
    if not code_str.strip():
        return False
    try:
        tree = ast.parse(code_str)
    except SyntaxError:
        return False
    for node in ast.walk(tree):
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)) and node.name == func_name:
            return True
    return False


def classify_failure(returncode: int, stdout: str, stderr: str, timed_out: bool, sandbox_err: Optional[str]) -> str:
    if sandbox_err:
        return "sandbox_error"
    if timed_out:
        return "timeout"
    if returncode == 0:
        return "none"
    combined = f"{stdout}\n{stderr}"
    if "ImportError" in combined or "ModuleNotFoundError" in combined:
        return "import_error"
    if "AssertionError" in combined or "assert " in combined:
        return "assertion_error"
    return "pytest_other_error"


def run_pytest_in_bwrap(code_str: str, test_str: str, target_file: str, timeout_sec: int = 15) -> Dict[str, Any]:
    bwrap_bin = shutil.which("bwrap")
    if not bwrap_bin:
        return {
            "passed": False,
            "failure_category": "sandbox_error",
            "returncode": -1,
            "stdout": "",
            "stderr": "Bubblewrap ('bwrap') binary not found in PATH.",
        }

    with tempfile.TemporaryDirectory() as tmpdir:
        tmp_path = Path(tmpdir)
        (tmp_path / target_file).write_text(code_str + ("\n" if code_str and not code_str.endswith("\n") else ""), encoding="utf-8")
        (tmp_path / "test_eval.py").write_text(test_str, encoding="utf-8")

        bwrap_cmd = [
            bwrap_bin,
            "--unshare-all",
            "--share-net",
            "--die-with-parent",
            "--ro-bind", "/usr", "/usr",
            "--symlink", "usr/lib", "/lib",
            "--symlink", "usr/lib64", "/lib64",
            "--symlink", "usr/bin", "/bin",
            "--proc", "/proc",
            "--dev", "/dev",
            "--tmpfs", "/tmp",
            "--bind", str(tmp_path), "/work",
            "--chdir", "/work",
            sys.executable, "-B", "-m", "pytest", "-q", "test_eval.py",
        ]

        try:
            proc = subprocess.run(
                bwrap_cmd,
                capture_output=True,
                text=True,
                timeout=timeout_sec,
            )
            passed = proc.returncode == 0
            cat = classify_failure(proc.returncode, proc.stdout, proc.stderr, timed_out=False, sandbox_err=None)
            return {
                "passed": passed,
                "failure_category": cat,
                "returncode": proc.returncode,
                "stdout": proc.stdout.strip(),
                "stderr": proc.stderr.strip(),
            }
        except subprocess.TimeoutExpired as exc:
            return {
                "passed": False,
                "failure_category": "timeout",
                "returncode": -1,
                "stdout": (exc.stdout or "").strip() if isinstance(exc.stdout, str) else "",
                "stderr": f"TimeoutExpired after {timeout_sec}s",
            }
        except Exception as exc:
            return {
                "passed": False,
                "failure_category": "sandbox_error",
                "returncode": -1,
                "stdout": "",
                "stderr": str(exc),
            }


def evaluate(
    tasks_path: str = "eval_tasks/holdout_bugs.jsonl",
    checkpoint_path: str = "native_data/model_checkpoint.pt",
    eval_out_path: str = "GENERATION_EVALUATION.json",
    samples_out_path: str = "GENERATED_SAMPLES.jsonl",
    max_new_tokens: int = 64,
    decoding_mode: str = "greedy",
    temperature: float = 1.0,
    top_p: float = 1.0,
) -> Dict[str, Any]:
    tokenizer = SovereignTokenizer()
    model, ckpt_meta = build_model_from_checkpoint(checkpoint_path)

    tasks: List[Dict[str, Any]] = []
    with open(tasks_path, "r", encoding="utf-8") as f:
        for line in f:
            if line.strip():
                tasks.append(json.loads(line))

    failure_counts = {
        "import_error": 0,
        "assertion_error": 0,
        "timeout": 0,
        "sandbox_error": 0,
        "syntax_error": 0,
        "pytest_other_error": 0,
    }

    sample_records: List[Dict[str, Any]] = []
    task_summaries: List[Dict[str, Any]] = []

    syntax_valid_count = 0
    target_fn_present_count = 0
    pytest_pass_count = 0
    total_latency = 0.0
    total_gen_tokens = 0

    for task in tasks:
        task_id = task["task_id"]
        target_file = task.get("target_file", "solution.py")
        buggy_code = task["buggy_code"]
        test_code = task["test_code"]
        target_fn = task.get("target_function")
        if not target_fn:
            m = re.search(r"from\s+\S+\s+import\s+([a-zA-Z_][a-zA-Z0-9_]*)", test_code)
            target_fn = m.group(1) if m else task_id

        gen_info = generate_autoregressive(
            model=model,
            tokenizer=tokenizer,
            issue=task["issue"],
            buggy_code=buggy_code,
            max_new_tokens=max_new_tokens,
            decoding_mode=decoding_mode,
            temperature=temperature,
            top_p=top_p,
        )

        extracted_code = extract_code_strict(gen_info["decoded_generated"])
        syntax_ok, syntax_err = check_syntax(extracted_code)
        fn_present = check_target_function_present(extracted_code, target_fn)

        if syntax_ok:
            syntax_valid_count += 1
        if fn_present:
            target_fn_present_count += 1

        if syntax_ok:
            pytest_res = run_pytest_in_bwrap(extracted_code, test_code, target_file)
        else:
            pytest_res = {
                "passed": False,
                "failure_category": "syntax_error",
                "returncode": -1,
                "stdout": "",
                "stderr": syntax_err or "SyntaxError",
            }

        fcat = pytest_res["failure_category"]
        if not pytest_res["passed"] and fcat in failure_counts:
            failure_counts[fcat] += 1

        if pytest_res["passed"]:
            pytest_pass_count += 1

        total_latency += gen_info["generation_latency_sec"]
        total_gen_tokens += gen_info["generated_token_count"]

        sample_record = {
            "task_id": task_id,
            "target_function": target_fn,
            "decoding_mode": decoding_mode,
            "temperature": temperature,
            "top_p": top_p,
            "max_new_tokens": max_new_tokens,
            "prompt_token_count": gen_info["prompt_token_count"],
            "generated_token_count": gen_info["generated_token_count"],
            "generated_token_ids": gen_info["generated_token_ids"],
            "stop_reason": gen_info["stop_reason"],
            "generation_latency_sec": gen_info["generation_latency_sec"],
            "tokens_per_second": gen_info["tokens_per_second"],
            "raw_decoded_output": gen_info["decoded_generated"],
            "extracted_code": extracted_code,
            "syntax_valid": syntax_ok,
            "target_function_present": fn_present,
            "pytest_passed": pytest_res["passed"],
            "failure_category": fcat,
            "pytest_stdout": pytest_res["stdout"],
            "pytest_stderr": pytest_res["stderr"],
        }
        sample_records.append(sample_record)

        task_summaries.append({
            "task_id": task_id,
            "target_function": target_fn,
            "generated_token_count": gen_info["generated_token_count"],
            "generation_latency_sec": gen_info["generation_latency_sec"],
            "tokens_per_second": gen_info["tokens_per_second"],
            "syntax_valid": syntax_ok,
            "target_function_present": fn_present,
            "pytest_passed": pytest_res["passed"],
            "failure_category": fcat,
        })

    n = len(tasks)
    pass_at_1 = round((pytest_pass_count / n) * 100, 2) if n else 0.0
    syntax_valid_rate = round((syntax_valid_count / n) * 100, 2) if n else 0.0
    target_fn_rate = round((target_fn_present_count / n) * 100, 2) if n else 0.0
    pytest_pass_rate = round((pytest_pass_count / n) * 100, 2) if n else 0.0
    avg_tps = round(total_gen_tokens / max(total_latency, 1e-6), 4) if n else 0.0

    with open(samples_out_path, "w", encoding="utf-8") as sf:
        for rec in sample_records:
            sf.write(json.dumps(rec, ensure_ascii=False) + "\n")

    report = {
        "phase": "ZYNTHEOR — AUTOREGRESSIVE GENERATION PHASE",
        "checkpoint": checkpoint_path,
        "checkpoint_load_meta": ckpt_meta,
        "sandbox_engine": "bubblewrap (bwrap)",
        "decoding": {
            "mode": decoding_mode,
            "temperature": temperature,
            "top_p": top_p,
            "max_new_tokens": max_new_tokens,
        },
        "total_tasks": n,
        "pass@1": pass_at_1,
        "syntax_valid_rate": syntax_valid_rate,
        "target_function_presence_rate": target_fn_rate,
        "pytest_pass_rate": pytest_pass_rate,
        "generation_latency": round(total_latency, 6),
        "tokens_per_second": avg_tps,
        "generated_token_count": total_gen_tokens,
        "failure_breakdown": failure_counts,
        "tasks": task_summaries,
    }

    with open(eval_out_path, "w", encoding="utf-8") as ef:
        json.dump(report, ef, indent=2, ensure_ascii=False)

    print(json.dumps(report, indent=2, ensure_ascii=False))
    return report


if __name__ == "__main__":
    evaluate()
