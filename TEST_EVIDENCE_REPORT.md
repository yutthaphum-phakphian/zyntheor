# ZYNTHEOR — Sandbox & Pytest Test Evidence Report

## 1. Test Suite & Target Functions
- bug_001 -> calculate_average
- bug_002 -> apply_discount

## 2. Sandbox Execution
- Runs pytest inside Bubblewrap (bwrap) on temporary files with no hardcoded reference solutions.
- Failure categories are recorded separately in GENERATION_EVALUATION.json and GENERATED_SAMPLES.jsonl.
