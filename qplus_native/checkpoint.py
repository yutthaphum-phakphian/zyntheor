# -*- coding: utf-8 -*-
"""
ZYNTHEOR Q+ Sovereign Checkpoint Exporter & Loader
Saves and loads PyTorch model weights, optimizer states, and training metadata.
"""

import os
import sys
import hashlib
from typing import Dict, Any, Optional

import torch

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from qplus_native.model import ZyntheorTransformer, ModelConfig


def save_checkpoint(
    model: torch.nn.Module,
    optimizer: Optional[torch.optim.Optimizer],
    epoch: int,
    loss: float,
    filepath: str,
    extra_meta: Optional[Dict[str, Any]] = None
) -> str:
    """Saves model state dict and metadata to .pt file."""
    os.makedirs(os.path.dirname(os.path.abspath(filepath)), exist_ok=True)
    payload = {
        "model_state_dict": model.state_dict(),
        "optimizer_state_dict": optimizer.state_dict() if optimizer is not None else None,
        "epoch": epoch,
        "loss": loss,
        "config": getattr(model, "config", None),
    }
    if extra_meta:
        payload.update(extra_meta)

    torch.save(payload, filepath)
    return filepath


def load_checkpoint(
    filepath: str,
    model: torch.nn.Module,
    optimizer: Optional[torch.optim.Optimizer] = None,
    device: str = "cpu"
) -> Dict[str, Any]:
    """Loads model weights and optimizer state from .pt file."""
    if not os.path.exists(filepath):
        raise FileNotFoundError(f"Checkpoint not found at: {filepath}")

    checkpoint = torch.load(filepath, map_location=torch.device(device))
    model.load_state_dict(checkpoint["model_state_dict"])

    if optimizer is not None and checkpoint.get("optimizer_state_dict") is not None:
        optimizer.load_state_dict(checkpoint["optimizer_state_dict"])

    return {
        "epoch": checkpoint.get("epoch", 0),
        "loss": checkpoint.get("loss", 0.0),
        "config": checkpoint.get("config"),
    }
