# -*- coding: utf-8 -*-
"""
ZYNTHEOR Q+ Sovereign Dataset Generator & PyTorch Dataset
Provides reproducible sample bilingual/code training datasets for autoregressive pre-training.
Zero external downloads required.
"""

import os
import sys
import zlib
from typing import List, Tuple

try:
    import torch
    from torch.utils.data import Dataset, DataLoader
    HAS_TORCH = True
except ImportError:
    HAS_TORCH = False
    Dataset = object
    DataLoader = object

SAMPLE_CORPUS = [
    "ZYNTHEOR Sovereign Neural Engine runs 33.7M parameters with native sovereignty and zero external APIs.",
    "สถาปัตยกรรม ZYNTHEOR ประมวลผลภาษาไทยและอังกฤษบนเครื่องแบบ 100% First-Party โดยไม่ผ่าน Cloud ภายนอก",
    "const hmac = crypto.createHmac('sha256', secret).update(data).digest();",
    "def cross_entropy_loss(logits, targets):\n    return -math.log(softmax(logits)[targets])",
    "The 33.7M Transformer architecture utilizes RMSNorm, Multi-Head Attention, and SwiGLU activation.",
    "โครงสร้างโครงข่ายประสาทเทียมแบบ Transformer 10 Layers และ 8 Attention Heads รองรับงานประมวลผลขั้นสูง",
    "import torch\nimport torch.nn as nn\nimport torch.nn.functional as F",
    "class SwiGLU(nn.Module):\n    def forward(self, x):\n        return self.down(F.silu(self.gate(x)) * self.up(x))",
    "AuditLedger records cryptographic SHA-256 chained hashes for all model weight updates and inference.",
    "ความปลอดภัยระดับ Fail-Closed มาตรฐาน Sovereign AI ปฏิเสธการทำงานหาก Checkpoint เสียหาย",
    "optimizer = torch.optim.AdamW(model.parameters(), lr=1e-3, weight_decay=0.01)",
    "loss.backward()\ntorch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)\noptimizer.step()"
]

class SovereignSampleDataset(Dataset):
    """
    Self-contained PyTorch Dataset that generates training sequences (input_ids, targets).
    Uses deterministic subword/byte hashing to map text tokens into vocabulary [0, vocab_size - 1].
    """
    def __init__(self, vocab_size: int = 16384, seq_len: int = 32, num_samples: int = 128):
        self.vocab_size = vocab_size
        self.seq_len = seq_len
        self.num_samples = num_samples
        self.samples = self._generate_samples()

    def _tokenize(self, text: str) -> List[int]:
        # Fast deterministic token mapping
        tokens = []
        words = text.split()
        for idx, w in enumerate(words):
            h = zlib.crc32(w.encode("utf-8")) % (self.vocab_size - 4) + 4
            tokens.append(h)
            for ch in w[:2]:
                tokens.append((ord(ch) * 31 + idx) % (self.vocab_size - 4) + 4)
        return tokens

    def _generate_samples(self) -> List[Tuple[List[int], List[int]]]:
        all_tokens: List[int] = []
        for line in SAMPLE_CORPUS:
            all_tokens.extend(self._tokenize(line))

        if len(all_tokens) < self.seq_len + 1:
            all_tokens = all_tokens * (self.seq_len * 2)

        samples = []
        step = max(1, (len(all_tokens) - self.seq_len - 1) // self.num_samples)
        for i in range(self.num_samples):
            start = (i * step) % (len(all_tokens) - self.seq_len - 1)
            chunk = all_tokens[start : start + self.seq_len + 1]
            if len(chunk) < self.seq_len + 1:
                chunk = (chunk * 4)[: self.seq_len + 1]
            inp = chunk[:-1]
            tgt = chunk[1:]
            samples.append((inp, tgt))
        return samples

    def __len__(self) -> int:
        return len(self.samples)

    def __getitem__(self, idx: int):
        inp, tgt = self.samples[idx]
        if HAS_TORCH:
            return (
                torch.tensor(inp, dtype=torch.long),
                torch.tensor(tgt, dtype=torch.long)
            )
        return inp, tgt

def get_dataloader(
    vocab_size: int = 16384,
    seq_len: int = 32,
    batch_size: int = 4,
    num_samples: int = 64,
    seed: int = 42
):
    """Returns a PyTorch DataLoader ready for instant training."""
    if not HAS_TORCH:
        raise RuntimeError("PyTorch is required for DataLoader. Run: pip install torch")
    ds = SovereignSampleDataset(vocab_size=vocab_size, seq_len=seq_len, num_samples=num_samples)
    generator = torch.Generator()
    generator.manual_seed(seed)
    return DataLoader(ds, batch_size=batch_size, shuffle=True, generator=generator)

if __name__ == "__main__":
    ds = SovereignSampleDataset(vocab_size=16384, seq_len=16, num_samples=10)
    print(f"Generated {len(ds)} samples.")
    x, y = ds[0]
    print("Sample 0 input shape/len:", len(x) if not HAS_TORCH else x.shape)
    print("Sample 0 target shape/len:", len(y) if not HAS_TORCH else y.shape)
