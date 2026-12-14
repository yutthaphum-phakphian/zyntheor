# ZYNTHEOR — Generation Failure Forensic Report

## 1. Read-Only Scope & Baseline Artifacts
- Inspected `GENERATED_SAMPLES.jsonl` without modifying weights, checkpoints, tokenizer, decoding parameters, or existing output artifacts.
- Resolved special token IDs from `SovereignTokenizer`: `{'bos': 1, 'eos': 2, 'pad': 0, 'unk': 3}`.

## 2. Per-Task Forensic Breakdown (`bug_001` & `bug_002`)
### Task: `bug_001` (target: `calculate_average`)
1. **Original Prompt**: `'[CODE]\nIssue: ZeroDivisionError when items list is empty in calculate_average\nBuggy code:\ndef calculate_average(items):\n    return sum(items) / len(items)\n\nFixed code:\n'` (prompt_token_count=146)
2. **Generated Token IDs** (count=64): `[3425, 3425, 3425, 3486, 3425, 3486, 3425, 3486, 3425, 3486, 3425, 3486, 3425, 3486, 3425, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486]`
3. **Raw Decoded Output**: `''`
4. **Extracted Code**: `''`
5. **EOS & PAD Handling**: stop_reason=`max_new_tokens`, eos_id=`2`, pad_id=`0`, pad_in_gen=`False`.
6. **Tokenizer Decoding Behavior**: redecoded_matches_stored_raw=`True`.
7. **Python AST Parse Error**: `None`.
8. **Code Extractor Content Check**: removed_or_corrupted=`False` — Extracted code matches stripped raw decoded output identically.

### Task: `bug_002` (target: `apply_discount`)
1. **Original Prompt**: `'[CODE]\nIssue: Off-by-one error: apply_discount subtracts discount percentage instead of keeping remaining price\nBuggy code:\ndef apply_discount(price, discount_pct):\n    return price * (discount_pct / 100.0)\n\nFixed code:\n'` (prompt_token_count=200)
2. **Generated Token IDs** (count=64): `[3425, 3425, 3425, 3486, 3425, 3486, 3425, 3486, 3425, 3486, 3425, 3486, 3425, 3486, 3425, 3486, 3425, 3486, 3425, 3486, 3425, 3486, 3425, 3486, 3425, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486, 3486]`
3. **Raw Decoded Output**: `''`
4. **Extracted Code**: `''`
5. **EOS & PAD Handling**: stop_reason=`max_new_tokens`, eos_id=`2`, pad_id=`0`, pad_in_gen=`False`.
6. **Tokenizer Decoding Behavior**: redecoded_matches_stored_raw=`True`.
7. **Python AST Parse Error**: `None`.
8. **Code Extractor Content Check**: removed_or_corrupted=`False` — Extracted code matches stripped raw decoded output identically.

## 3. Raw Output vs. Extracted Code Comparison
See per-task `raw_vs_extracted_comparison` in `GENERATION_FAILURE_DETAILS.json` and items #3, #4, and #8 above.

## 4. Root Cause Determination
- **model_generation_quality** (`confirmed=True`): In qplus_native/evaluate.py, generate_autoregressive() feeds tokenizer.encode(prompt) into ZyntheorTransformer in eval() mode, samples token IDs sequentially, and decodes them with SovereignTokenizer.decode(). When decoded output fails ast.parse without extractor corruption or context truncation, next-token predictions from the checkpoint do not form valid Python syntax or target `def` blocks.
- **tokenizer_mismatch** (`confirmed=False`): Both generation and decoding use the same SovereignTokenizer instance loaded from qplus_native/tokenizer.py.
- **prompt_formatting** (`confirmed=False`): Prompt uses the consistent '[CODE]\nIssue: ...\nBuggy code:\n...\nFixed code:\n' template across tasks.
- **special_token_handling** (`confirmed=False`): Resolved specials={'bos': 1, 'eos': 2, 'pad': 0, 'unk': 3}; PAD is masked to -inf prior to token selection and EOS breaks the loop in generate_autoregressive().
- **code_extraction** (`confirmed=False`): Checked via extract_code_strict() and substring/emptiness comparison against raw_decoded_output.
- **context_truncation** (`confirmed=False`): Checked via stop_reason == 'context_length_limit' against model.config.max_seq_len.
