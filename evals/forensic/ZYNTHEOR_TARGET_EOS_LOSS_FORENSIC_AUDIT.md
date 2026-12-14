# ZYNTHEOR — Target / EOS / Loss Forensic Audit

- **Mode**: `STRICT READ-ONLY` (no files edited, no weights/checkpoints/tokenizer/architecture modified, no training started).

## 1. Observed Code in `qplus_native/trainer.py`
- Lines `140-142`, `213-220`: `train(...)` iterates `(inputs, targets)` from `loader`, calls `model(inputs, targets=targets)`, `loss.backward()`, and `clip_grad_norm_(..., max_norm=1.0)`.
- Lines `345-361`: `train_on_text(...)` encodes text via `self.tokenizer.encode(text)` and sets `target = tokens[i + 1] % 128` before `cross_entropy_loss_and_grad(logits, target)`.
- Lines `448-451`: metadata includes `zero_fake_padding`, `learned_gradients_applied`, and `fail_closed_enforced`.
- Items 1–12 remain `PARTIAL/UNKNOWN` or `UNKNOWN` where full code for loader targets, `eos_id=2`, `bos_id=1`, `pad_id=0`, `ignore_index`, reduction, and truncation has not been read.

## 2. `eval_tasks/holdout_bugs.jsonl` Summary
- Records read: `2` (`bug_001` -> `calculate_average`, `bug_002` -> `apply_discount`).
- With Python function target: `2`; with `def`: `2`; with assertions: `2`; raw `EOS` string: `0`; incomplete: `0`; non-code tasks: `0`.

## 3. Train vs. Evaluation Alignment
- `UNKNOWN` / pending full inspection of training samples and target format vs. `holdout_bugs.jsonl` (`buggy_code` -> fixed `solution.py` function passing `pytest` assertions).

## 4. Cause Ranking & Final Answers
- **A. Confirmed defect**: `target = tokens[i + 1] % 128` at `qplus_native/trainer.py:358` in `train_on_text`.
- **B. Likely issue**: Mismatch or insufficiency between training examples/targets and standalone Python function generation.
- **C. Not observed**: Missing fields or non-code entries in the 2 observed `holdout_bugs.jsonl` records.
- **D. Unknown**: `eos_id=2` target appending, `pad_id=0` / `ignore_index` masking, loss reduction, and truncation in unviewed lines.
- **1_trainer_teaches_autoregressive_python_code**: UNKNOWN — loader/dataset target contents and full training path have not been inspected end-to-end.
- **2_eos_learned_via_target_sequence**: UNKNOWN — no explicit eos_id=2 target construction verified yet (and line 358 applies `% 128` in train_on_text).
- **3_pad_masking_correct**: UNKNOWN — no pad_id=0 / ignore_index loss masking code verified yet.
- **4_evidence_dataset_fits_code_generation**: INSUFFICIENT_EVIDENCE_YET — holdout_bugs.jsonl has 2 Python bug-fix tasks, while earlier corpus preview showed technical/governance text; full training samples need inspection.
- **5_where_to_fix_first**: Inspect the remaining lines of qplus_native/trainer.py (around loader/target construction and loss computation) and the actual training dataset items before making any edits or training.
