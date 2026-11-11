# ZYNTHEOR README — claims audit

Scope: this audit covers the **text of the README** only. The project source, checkpoint, and running application were not available, so no runtime claim was re-executed. Where the original wording could not be supported from the README itself, the status was lowered to `PARTIAL` rather than left as `VERIFIED`. "Evidence to attach" lists what would justify restoring `VERIFIED`.

## A. Findings that can be checked from the README alone

| # | Original claim | Problem | New wording |
|---|---|---|---|
| 1 | "33.7M-parameter Transformer" (badge, title, §2, diagram) while the table says `33,958,400` | The two numbers disagree (33.96M ≈ 34.0M, not 33.7M). | "~34M params (reported)"; the exact reported count is kept in §2. |
| 2 | Stated dims: 10 layers, d_model 512, 8 heads, d_ffn 1,472, vocab 16,384 → `33,958,400` | Standard layout at these dims = **41,495,040** (tied head) or **49,883,648** (untied): separate Q/K/V/O (4·512² = 1,048,576), SwiGLU (3·512·1,472 = 2,260,992), 2 RMSNorm (1,024) per layer ×10 = 33,105,920, plus 16,384·512 = 8,388,608 embedding (+ same again if untied) + 512 final norm. Either a dimension, the layout, or the count is wrong. | Reconciliation note in §2, status `PARTIAL`. Printing the loaded model's parameter count settles it. |
| 3 | "74/74 tensor dimensions validated" | Tensor count depends on layout (separate Q/K/V/O gives 92 with these dims). Cannot be reproduced from the README. | Reported as "tensor count reported as 74" with `PARTIAL`. |
| 4 | "33.7M Float32 weights" presented as the model's content | Describes *shape*, not *learned* weights. The README's own `MemoryShardMap` says `PARTIAL` until full-model training is verified. | New "Learned parameters vs. architecture" table in §2. No claim that weights are trained or good. |
| 5 | Badge "100% Air-Gapped" / "Sovereignty-100%_Air--Gapped" | Air-gapped is a deployment property. The README itself requires `git clone`, `npm install`, and a dev server on `localhost:3000`. | "Local-first". Air-gapped listed in §13 as not claimed. |
| 6 | "100% Sovereign", "Zero External Cloud APIs", "Zero Cloud Leakage" | Absolute; no scan or egress test shown. Package installation also uses the network. | "No external AI APIs in the intended core path", `PARTIAL`; scope note added. |
| 7 | "Zero Hallucination Anchors" | Retrieval of stored entries does not eliminate hallucination; no measurement. | "Memory-grounded context … does not eliminate hallucination". |
| 8 | "SHA-256 Blockchain" (badge) | A single append-only hash chain is not a blockchain (no consensus, no distribution). | "SHA-256 hash chain". |
| 9 | "non-repudiation" for the audit ledger | Non-repudiation requires signatures tied to an identity. A hash chain is tamper-*evident*, and whoever can write the file can recompute it unless the tip is anchored elsewhere. | Reworded in §1, §6; `PARTIAL`. |
| 10 | "Zero Unknown Token (`[UNK]=0`)", "100% round-trip" | Holds only for the tested corpora; the vocabulary covers Thai block U+0E01–U+0E5B plus English/code. | Scoped to "tested corpora"; fuzz result listed as evidence to attach. |
| 11 | "Checkpoint Integrity: SHA-256 Validated" | A hash stored next to a file detects corruption but not substitution. | Reworded: detects corruption; authenticity needs a pinned/signed hash. |
| 12 | "Sub-Millisecond IPC" | No measurement shown. | Removed; "latency is not published". |
| 13 | "38,000 – 45,000 tokens/sec", "12 – 18 ms TTFT" | No hardware, prompt, batch size, or method; the author's own telemetry section says values are measured live. | Kept only as "previously reported (unverified)", `PARTIAL`, with a list of what a benchmark must record. |
| 14 | "135.8 MB VRAM / Heap" | Weights only; GPU vs CPU unspecified; excludes activations/KV cache. | Clarified as weights only. |
| 15 | "Verifiable Reasoning Chain" | A rendered 4-stage summary is not a faithful account of model computation. | "Structured reasoning trace", with an explicit limitation. |
| 16 | "Replay Protection" via `exp`/`iat` | Expiry limits a token's lifetime; replay within the window needs a `jti`/nonce store. | Renamed "Expiry checks", caveat added. |
| 17 | "Confined Root … Whitelisted Binaries `node`, `python3`" | Path checks do not constrain what an interpreter then does (files, processes, network). No OS-level isolation is documented. | "Limits to be aware of" paragraph added to §10; `PARTIAL`. |
| 18 | "Autonomous 5-stage self-evolution … synthesizes internal weight adjustments" | No evidence that weights change or improve; before/after scores need a fixed baseline and held-out set to avoid measuring only the loop's own benchmark. | Reworded to "proposes adjustments"; caveat added; `PARTIAL`. |
| 19 | Every row of §13 marked `VERIFIED` | No artifacts attached to the README. | All runtime rows → `PARTIAL` with explicit "evidence to attach". Only the banner row is `VERIFIED` (see `docs/BANNER_EVIDENCE.md`). |
| 20 | ToC listed 15 sections; document has 16 (and "§15 License" was actually §16) | Broken navigation. | ToC rebuilt; checked by `scripts/verify_readme.py`. |

## B. What was preserved
All architecture detail, API endpoints, class and file names, test IDs (`LANG-01…05`), themes and hex values, sandbox parameters, quickstart steps, and UI-module descriptions are kept. Claims were reworded or scoped, not deleted, except the unsupported "sub-millisecond IPC" and "zero hallucination" phrases.

## C. Not assessed
Whether any listed endpoint, file, or component exists; whether the checkpoint loads; whether tests pass; license compliance of dependencies; the GitHub URL.
