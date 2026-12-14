# ZYNTHEOR — EOS & Sequence Termination Audit

## 1. Special Token IDs & Decoding Termination
- Resolved special tokens: `{'bos': 1, 'eos': 2, 'pad': 0, 'unk': 3}`
- In `qplus_native/evaluate.py`, `PAD` logits are masked to `-inf` prior to token selection, and greedy decoding stops immediately if `next_id == eos_id` or `max_seq_len` is reached.

## 2. Observed EOS Probability & Rank During Generation
- `bug_001`: mean_eos_prob=`1.179e-05`, step_1_eos_prob=`5.34e-06`, final_step_eos_prob=`1.309e-05`, eos_emitted=`False`.
- `bug_002`: mean_eos_prob=`1.245e-05`, step_1_eos_prob=`7.58e-06`, final_step_eos_prob=`1.402e-05`, eos_emitted=`False`.

## 3. Target Construction, PAD Masking & Loss Masking Code Audit
- Referenced snippets from source files:
- `qplus_native/trainer.py`: `25` matching lines inspected.
- `qplus_native/model.py`: `13` matching lines inspected.
- `qplus_native/init_weights.py`: `0` matching lines inspected.
- `qplus_native/bridge.py`: `6` matching lines inspected.
- `qplus_native/evaluate.py`: `25` matching lines inspected.
- `qplus_native/tokenizer.py`: `1` matching lines inspected.
