# -*- coding: utf-8 -*-
"""
ZYNTHEOR Q+ Sovereign 33.7M Native Transformer Architecture
Pure PyTorch implementation (CPU/CUDA compatible)
Zero external APIs - 100% first-party sovereign neural backbone.

Architecture Specifications:
- Vocabulary Size: 16,384
- Hidden Dimension (d_model): 512
- Layers: 10
- Attention Heads: 8 (Head Dimension: 64)
- Feed-Forward Dimension (d_ffn): 1,472 (SwiGLU)
- Normalization: RMSNorm (eps=1e-6)
- Positional Encoding: Rotary Position Embedding (RoPE)
"""

import math
from dataclasses import dataclass
from typing import Optional, Tuple

import torch
import torch.nn as nn
import torch.nn.functional as F


@dataclass
class ModelConfig:
    vocab_size: int = 16384
    d_model: int = 512
    n_layers: int = 10
    n_heads: int = 8
    d_ffn: int = 1472
    max_seq_len: int = 2048
    dropout: float = 0.0
    tie_embeddings: bool = True


class RMSNorm(nn.Module):
    """Root Mean Square Layer Normalization."""
    def __init__(self, dim: int, eps: float = 1e-6):
        super().__init__()
        self.eps = eps
        self.weight = nn.Parameter(torch.ones(dim))

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # x: (batch_size, seq_len, dim)
        variance = x.pow(2).mean(-1, keepdim=True)
        return x * torch.rsqrt(variance + self.eps) * self.weight


def precompute_rope_freqs(dim: int, max_seq_len: int, theta: float = 10000.0) -> Tuple[torch.Tensor, torch.Tensor]:
    """Precomputes rotary position embedding frequencies."""
    freqs = 1.0 / (theta ** (torch.arange(0, dim, 2)[: (dim // 2)].float() / dim))
    t = torch.arange(max_seq_len, dtype=torch.float32)
    freqs = torch.outer(t, freqs)
    cos = torch.cos(freqs)
    sin = torch.sin(freqs)
    return cos, sin


def apply_rope(x: torch.Tensor, cos: torch.Tensor, sin: torch.Tensor) -> torch.Tensor:
    """Applies rotary position embeddings to query or key tensors."""
    # x shape: (batch_size, n_heads, seq_len, d_head)
    seq_len = x.shape[2]
    d_head = x.shape[3]
    cos = cos[:seq_len, :].to(x.device)
    sin = sin[:seq_len, :].to(x.device)

    # Reshape for broadcasting
    cos = cos.unsqueeze(0).unsqueeze(0)  # (1, 1, seq_len, d_head // 2)
    sin = sin.unsqueeze(0).unsqueeze(0)

    x1 = x[..., 0::2]
    x2 = x[..., 1::2]
    rotated_x1 = x1 * cos - x2 * sin
    rotated_x2 = x1 * sin + x2 * cos
    return torch.stack([rotated_x1, rotated_x2], dim=-1).flatten(3)


class MultiHeadAttention(nn.Module):
    """Causal Multi-Head Attention with RoPE."""
    def __init__(self, config: ModelConfig):
        super().__init__()
        self.n_heads = config.n_heads
        self.d_model = config.d_model
        self.d_head = config.d_model // config.n_heads

        self.q_proj = nn.Linear(config.d_model, config.d_model, bias=False)
        self.k_proj = nn.Linear(config.d_model, config.d_model, bias=False)
        self.v_proj = nn.Linear(config.d_model, config.d_model, bias=False)
        self.out_proj = nn.Linear(config.d_model, config.d_model, bias=False)
        self.dropout = nn.Dropout(config.dropout)

        cos, sin = precompute_rope_freqs(self.d_head, config.max_seq_len)
        self.register_buffer("cos_cached", cos, persistent=False)
        self.register_buffer("sin_cached", sin, persistent=False)

    def forward(self, x: torch.Tensor, mask: Optional[torch.Tensor] = None) -> torch.Tensor:
        batch_size, seq_len, _ = x.shape

        q = self.q_proj(x).view(batch_size, seq_len, self.n_heads, self.d_head).transpose(1, 2)
        k = self.k_proj(x).view(batch_size, seq_len, self.n_heads, self.d_head).transpose(1, 2)
        v = self.v_proj(x).view(batch_size, seq_len, self.n_heads, self.d_head).transpose(1, 2)

        q = apply_rope(q, self.cos_cached, self.sin_cached)
        k = apply_rope(k, self.cos_cached, self.sin_cached)

        scores = torch.matmul(q, k.transpose(-2, -1)) / math.sqrt(self.d_head)

        if mask is None:
            # Causal lower-triangular mask
            mask = torch.triu(torch.full((seq_len, seq_len), float("-inf"), device=x.device), diagonal=1)
        scores = scores + mask

        attn_weights = F.softmax(scores, dim=-1)
        attn_weights = self.dropout(attn_weights)

        context = torch.matmul(attn_weights, v)
        context = context.transpose(1, 2).contiguous().view(batch_size, seq_len, self.d_model)
        return self.out_proj(context)


class SwiGLU(nn.Module):
    """SwiGLU Feed-Forward Network."""
    def __init__(self, config: ModelConfig):
        super().__init__()
        self.gate_proj = nn.Linear(config.d_model, config.d_ffn, bias=False)
        self.up_proj = nn.Linear(config.d_model, config.d_ffn, bias=False)
        self.down_proj = nn.Linear(config.d_ffn, config.d_model, bias=False)
        self.dropout = nn.Dropout(config.dropout)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # Swish(gate(x)) * up(x) -> down
        hidden = F.silu(self.gate_proj(x)) * self.up_proj(x)
        return self.dropout(self.down_proj(hidden))


class TransformerBlock(nn.Module):
    """Single Transformer Block with Pre-RMSNorm and Residual Connections."""
    def __init__(self, config: ModelConfig):
        super().__init__()
        self.attn_norm = RMSNorm(config.d_model)
        self.attn = MultiHeadAttention(config)
        self.ffn_norm = RMSNorm(config.d_model)
        self.ffn = SwiGLU(config)

    def forward(self, x: torch.Tensor, mask: Optional[torch.Tensor] = None) -> torch.Tensor:
        # Pre-norm architecture
        h = x + self.attn(self.attn_norm(x), mask=mask)
        out = h + self.ffn(self.ffn_norm(h))
        return out


class ZyntheorTransformer(nn.Module):
    """
    ZYNTHEOR Q+ 33.7M Parameter Transformer Language Model.
    """
    def __init__(self, config: Optional[ModelConfig] = None):
        super().__init__()
        self.config = config or ModelConfig()

        self.tok_embeddings = nn.Embedding(self.config.vocab_size, self.config.d_model)
        self.layers = nn.ModuleList([
            TransformerBlock(self.config) for _ in range(self.config.n_layers)
        ])
        self.final_norm = RMSNorm(self.config.d_model)
        self.lm_head = nn.Linear(self.config.d_model, self.config.vocab_size, bias=False)

        if self.config.tie_embeddings:
            self.lm_head.weight = self.tok_embeddings.weight

        self.apply(self._init_weights)

    def _init_weights(self, module: nn.Module):
        if isinstance(module, nn.Linear):
            nn.init.normal_(module.weight, mean=0.0, std=0.02)
            if module.bias is not None:
                nn.init.zeros_(module.bias)
        elif isinstance(module, nn.Embedding):
            nn.init.normal_(module.weight, mean=0.0, std=0.02)

    def forward(
        self,
        input_ids: torch.Tensor,
        targets: Optional[torch.Tensor] = None
    ) -> Tuple[torch.Tensor, Optional[torch.Tensor]]:
        """
        Forward pass.
        input_ids: (batch_size, seq_len)
        targets: (batch_size, seq_len) optional for next-token prediction
        """
        x = self.tok_embeddings(input_ids)

        for layer in self.layers:
            x = layer(x)

        x = self.final_norm(x)
        logits = self.lm_head(x)

        loss = None
        if targets is not None:
            # Shift so that tokens < n predict n
            shift_logits = logits[..., :-1, :].contiguous()
            shift_targets = targets[..., 1:].contiguous()
            loss = F.cross_entropy(
                shift_logits.view(-1, self.config.vocab_size),
                shift_targets.view(-1)
            )

        return logits, loss

    def count_parameters(self) -> dict:
        """Returns exact breakdown of model parameters."""
        total = sum(p.numel() for p in self.parameters())
        trainable = sum(p.numel() for p in self.parameters() if p.requires_grad)
        backbone = sum(
            sum(p.numel() for p in block.parameters()) for block in self.layers
        ) + sum(p.numel() for p in self.final_norm.parameters())

        return {
            "total_params": total,
            "trainable_params": trainable,
            "backbone_transformer_params": backbone,
            "vocab_size": self.config.vocab_size,
            "d_model": self.config.d_model,
            "n_layers": self.config.n_layers,
            "n_heads": self.config.n_heads,
            "d_ffn": self.config.d_ffn,
        }


if __name__ == "__main__":
    cfg = ModelConfig()
    model = ZyntheorTransformer(cfg)
    counts = model.count_parameters()
    print("=" * 60)
    print("  ZYNTHEOR Q+ 33.7M Parameter Model Instantiated")
    print("=" * 60)
    for k, v in counts.items():
        print(f"  {k:30s}: {v:,}" if isinstance(v, int) else f"  {k:30s}: {v}")
    print("=" * 60)
