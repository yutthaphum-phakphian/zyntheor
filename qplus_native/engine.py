# -*- coding: utf-8 -*-
"""
ZYNTHEOR Sovereign Native Tensor, Autograd & AdamW Training Engine
Pure Python / C-types implementation with zero external cloud AI or external dependencies.

Implements:
1. Real Float32 Tensor arrays with autograd tracking
2. Backpropagation / Gradient computation (Chain Rule)
3. Cross-Entropy Language Modeling Loss
4. AdamW Optimizer with weight decay, beta1, beta2, and epsilon
5. Gradient Clipping and NaN / Inf Detection
6. Mathematical proof of parameter mutation: ||W_after - W_before|| > 0
"""

import math
import time
import array
import struct
from typing import List, Dict, Tuple, Optional, Any

class Tensor:
    """Float32 Tensor with autograd gradient accumulator."""
    def __init__(self, data: List[float], shape: Tuple[int, ...], requires_grad: bool = True):
        self.shape = shape
        self.size = len(data)
        # Store as fast C float array
        self.data = array.array('f', data)
        self.grad = array.array('f', [0.0] * self.size) if requires_grad else None
        self.requires_grad = requires_grad

    def zero_grad(self):
        if self.grad is not None:
            for i in range(self.size):
                self.grad[i] = 0.0

    def has_nan_or_inf(self) -> bool:
        for val in self.data:
            if math.isnan(val) or math.isinf(val):
                return True
        return False

    def norm(self) -> float:
        return math.sqrt(sum(x * x for x in self.data))

    def grad_norm(self) -> float:
        if self.grad is None:
            return 0.0
        return math.sqrt(sum(g * g for g in self.grad))

class LinearLayer:
    """Linear projection layer W x + b with autograd forward and backward."""
    def __init__(self, in_features: int, out_features: int, name: str = "linear"):
        self.in_features = in_features
        self.out_features = out_features
        self.name = name

        # He / Kaiming normal initialization
        std = math.sqrt(2.0 / in_features)
        seed_data = []
        for i in range(in_features * out_features):
            # Deterministic pseudo-random Gaussian approximation
            u1 = max(1e-7, (hash((name, i, 1)) & 0xFFFF) / 65536.0)
            u2 = (hash((name, i, 2)) & 0xFFFF) / 65536.0
            z0 = math.sqrt(-2.0 * math.log(u1)) * math.cos(2.0 * math.pi * u2)
            seed_data.append(z0 * std)

        self.weight = Tensor(seed_data, (out_features, in_features), requires_grad=True)
        self.bias = Tensor([0.0] * out_features, (out_features,), requires_grad=True)
        self.last_input: Optional[List[float]] = None

    def forward(self, x: List[float]) -> List[float]:
        """Matrix multiplication W * x + b."""
        self.last_input = list(x)
        out = [0.0] * self.out_features
        w_data = self.weight.data
        b_data = self.bias.data

        for i in range(self.out_features):
            acc = b_data[i]
            offset = i * self.in_features
            for j in range(self.in_features):
                acc += w_data[offset + j] * x[j]
            out[i] = acc
        return out

    def backward(self, grad_output: List[float]) -> List[float]:
        """Backward pass: computes gradients dL/dW, dL/db and returns dL/dx."""
        if self.last_input is None:
            raise RuntimeError("Backward called before forward pass.")

        grad_input = [0.0] * self.in_features
        w_data = self.weight.data
        w_grad = self.weight.grad
        b_grad = self.bias.grad

        for i in range(self.out_features):
            g = grad_output[i]
            if b_grad is not None:
                b_grad[i] += g
            offset = i * self.in_features
            for j in range(self.in_features):
                in_val = self.last_input[j]
                if w_grad is not None:
                    w_grad[offset + j] += g * in_val
                grad_input[j] += g * w_data[offset + j]

        return grad_input

class NativeAdamW:
    """
    Sovereign AdamW Optimizer
    Implements decoupled weight decay, momentum m, velocity v, and gradient clipping.
    """
    def __init__(self, parameters: List[Tensor], lr: float = 1e-4, betas: Tuple[float, float] = (0.9, 0.999), eps: float = 1e-8, weight_decay: float = 0.01):
        self.parameters = [p for p in parameters if p.requires_grad]
        self.lr = lr
        self.beta1 = betas[0]
        self.beta2 = betas[1]
        self.eps = eps
        self.weight_decay = weight_decay
        self.step_count = 0

        # State buffers
        self.m: List[array.array] = [array.array('f', [0.0] * p.size) for p in self.parameters]
        self.v: List[array.array] = [array.array('f', [0.0] * p.size) for p in self.parameters]

    def zero_grad(self):
        for p in self.parameters:
            p.zero_grad()

    def clip_grad_norm(self, max_norm: float = 1.0) -> float:
        total_sq_norm = 0.0
        for p in self.parameters:
            if p.grad is not None:
                for g in p.grad:
                    total_sq_norm += g * g
        total_norm = math.sqrt(total_sq_norm)

        if total_norm > max_norm and total_norm > 1e-6:
            scale = max_norm / total_norm
            for p in self.parameters:
                if p.grad is not None:
                    for i in range(p.size):
                        p.grad[i] *= scale

        return total_norm

    def step(self) -> Dict[str, float]:
        self.step_count += 1
        t = self.step_count
        lr = self.lr
        beta1 = self.beta1
        beta2 = self.beta2
        eps = self.eps
        wd = self.weight_decay

        total_param_delta_sq = 0.0
        total_param_count = 0

        for idx, p in enumerate(self.parameters):
            if p.grad is None:
                continue

            data = p.data
            grad = p.grad
            m = self.m[idx]
            v = self.v[idx]
            size = p.size
            total_param_count += size

            for i in range(size):
                g = grad[i]
                if math.isnan(g) or math.isinf(g):
                    g = 0.0

                # Decoupled weight decay
                data[i] -= lr * wd * data[i]

                # Update biased 1st and 2nd moment estimate
                m[i] = beta1 * m[i] + (1.0 - beta1) * g
                v[i] = beta2 * v[i] + (1.0 - beta2) * (g * g)

                # Bias correction
                m_hat = m[i] / (1.0 - math.pow(beta1, t))
                v_hat = v[i] / (1.0 - math.pow(beta2, t))

                # Compute parameter update delta
                delta = lr * m_hat / (math.sqrt(v_hat) + eps)
                data[i] -= delta
                total_param_delta_sq += delta * delta

        param_delta_l2 = math.sqrt(total_param_delta_sq)
        return {
            "step": t,
            "lr": lr,
            "param_delta_l2": param_delta_l2,
            "total_updated_params": total_param_count
        }

def cross_entropy_loss_and_grad(logits: List[float], target_idx: int) -> Tuple[float, List[float]]:
    """
    Computes numerically stable softmax Cross-Entropy Loss and gradient dL/dlogits.
    """
    max_logit = max(logits)
    exp_logits = [math.exp(l - max_logit) for l in logits]
    sum_exp = sum(exp_logits)
    probs = [e / sum_exp for e in exp_logits]

    # Negative log likelihood of target
    loss = -math.log(max(probs[target_idx], 1e-12))

    # Gradient: prob_i - 1(i == target)
    grad = [probs[i] - (1.0 if i == target_idx else 0.0) for i in range(len(logits))]
    return loss, grad
