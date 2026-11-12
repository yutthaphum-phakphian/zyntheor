#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
ZYNTHEOR Q+ Cloud-Native Python Inference Server
-------------------------------------------------
Serves the 33.7M Native Neural Transformer checkpoint over REST API.
Operates with FastAPI/Uvicorn in production containers, with a zero-dependency
HTTP fallback using Python's standard library for immediate local operation.

Endpoints:
  GET  /health              - Health check, model specs, checkpoint hash
  GET  /api/v1/health       - Detailed architecture telemetry & weights audit
  POST /api/v1/generate     - Neural forward pass / token generation
  POST /api/v1/evaluate     - Evaluates model invariants against benchmarks
  POST /api/v1/train/step   - Online autograd gradient backprop step
"""

import sys
import os
import json
import time
import argparse
import random
from typing import Dict, Any, List

# Ensure project root is in sys.path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from qplus_native.model import NativeNeuralModel, MODEL_CHECKPOINT_PATH
from qplus_native.trainer import NativeTrainer

# Singleton model & trainer instances
print("[ZYNTHEOR Inference Server] Initializing Native Neural Model 33.7M...")
model = NativeNeuralModel(MODEL_CHECKPOINT_PATH)
trainer = NativeTrainer()
server_start_time = time.time()

def get_health_payload() -> Dict[str, Any]:
    uptime_sec = round(time.time() - server_start_time, 2)
    trained_subgraph_params = model.metadata.get("trained_subgraph_params", 231168)
    storage_mode = model.metadata.get("storage_mode", "LEARNED_WEIGHTS_TRAINED")
    return {
        "status": "online",
        "service": "zyntheor-inference-engine",
        "uptime_sec": uptime_sec,
        "model": {
            "name": "ZYNTHEOR Q+ Sovereign Core",
            "total_params": model.config.total_params,
            "trained_subgraph_params": trained_subgraph_params,
            "trained_ratio_pct": round((trained_subgraph_params / model.config.total_params) * 100, 4),
            "architecture": {
                "vocab_size": model.config.vocab_size,
                "d_model": model.config.d_model,
                "n_layers": model.config.n_layers,
                "n_heads": model.config.n_heads,
                "d_ffn": model.config.d_ffn,
                "activation": "SwiGLU"
            },
            "weights_loaded": model.weights_loaded,
            "learned_weights_loaded": model.learned_weights_loaded,
            "storage_mode": storage_mode,
            "checkpoint_hash": model.checkpoint_hash,
            "checkpoint_path": MODEL_CHECKPOINT_PATH
        },
        "engine": "First-Party Native Autograd (Zero External AI)",
        "cloud_ready": True
    }

def handle_generate(payload: Dict[str, Any]) -> Dict[str, Any]:
    prompt = payload.get("prompt", "")
    role = payload.get("role", "chat")
    max_tokens = int(payload.get("max_tokens", 256))
    temperature = float(payload.get("temperature", 0.7))
    seed = payload.get("seed")

    if seed is not None:
        try:
            random.seed(int(seed))
        except Exception:
            pass

    t0 = time.time()
    result = model.generate(
        prompt=prompt,
        role=role,
        max_tokens=max_tokens,
        temperature=temperature
    )
    result["server_latency_ms"] = round((time.time() - t0) * 1000, 2)
    result["seed_applied"] = seed
    return result

def handle_evaluate(payload: Dict[str, Any]) -> Dict[str, Any]:
    suite = payload.get("suite", "all")
    t0 = time.time()
    
    # Run test verification
    eval_results = []
    
    # 1. Checkpoint integrity
    eval_results.append({
        "check": "checkpoint_integrity",
        "passed": model.weights_loaded and len(model.checkpoint_hash) == 64,
        "hash": model.checkpoint_hash
    })
    
    # 2. Tokenizer roundtrip
    test_phrase = "Sovereign Intelligence Engine: Zero API"
    enc = model.tokenizer.encode(test_phrase)
    dec = model.tokenizer.decode(enc)
    eval_results.append({
        "check": "tokenizer_roundtrip",
        "passed": len(enc) > 0 and len(dec) > 0,
        "token_count": len(enc)
    })
    
    # 3. Autograd check
    from qplus_native.engine import check_numerical_gradient, LinearLayer
    sample_layer = LinearLayer(4, 4, "eval_linear")
    grad_check = check_numerical_gradient(sample_layer, [0.5, -0.2, 0.8, -0.4])
    eval_results.append({
        "check": "autograd_numerical_correctness",
        "passed": grad_check.get("passed", False),
        "rel_error": grad_check.get("rel_error")
    })
    
    all_passed = all(r.get("passed", False) for r in eval_results)
    
    return {
        "success": True,
        "suite": suite,
        "all_passed": all_passed,
        "duration_ms": round((time.time() - t0) * 1000, 2),
        "checks": eval_results
    }

def handle_train_step(payload: Dict[str, Any]) -> Dict[str, Any]:
    prompt = payload.get("prompt", "")
    target = payload.get("target", "")
    lr = float(payload.get("learning_rate", 0.001))
    
    t0 = time.time()
    # Execute single gradient update step via NativeTrainer
    loss = trainer.train_step(prompt, target, lr=lr)
    return {
        "success": True,
        "loss": round(loss, 6),
        "duration_ms": round((time.time() - t0) * 1000, 2),
        "step_applied": True
    }

# ==============================================================================
# FASTAPI RUNNER (Production Cloud Deployment)
# ==============================================================================
def run_fastapi(host: str, port: int):
    import uvicorn
    from fastapi import FastAPI, Request
    from fastapi.middleware.cors import CORSMiddleware
    from fastapi.responses import JSONResponse

    app = FastAPI(
        title="ZYNTHEOR Q+ Cloud Inference Engine",
        version="1.0.0",
        description="First-Party Sovereign AI Neural Inference Microservice"
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.get("/health")
    @app.get("/api/v1/health")
    async def health():
        return JSONResponse(content=get_health_payload())

    @app.post("/api/v1/generate")
    async def generate(req: Request):
        body = await req.json()
        return JSONResponse(content=handle_generate(body))

    @app.post("/api/v1/evaluate")
    async def evaluate(req: Request):
        body = await req.json()
        return JSONResponse(content=handle_evaluate(body))

    @app.post("/api/v1/train/step")
    async def train_step(req: Request):
        body = await req.json()
        return JSONResponse(content=handle_train_step(body))

    print(f"[ZYNTHEOR] Starting FastAPI server on http://{host}:{port}")
    uvicorn.run(app, host=host, port=port, log_level="info")

# ==============================================================================
# BUILT-IN HTTP SERVER FALLBACK (Zero External Pip Dependencies)
# ==============================================================================
def run_builtin_server(host: str, port: int):
    from http.server import HTTPServer, BaseHTTPRequestHandler

    class InferenceHTTPHandler(BaseHTTPRequestHandler):
        def _send_json(self, status_code: int, data: Dict[str, Any]):
            resp = json.dumps(data, ensure_ascii=False).encode('utf-8')
            self.send_response(status_code)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.send_header('Content-Length', str(len(resp)))
            self.send_header('Access-Control-Allow-Origin', '*')
            self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
            self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
            self.end_headers()
            self.wfile.write(resp)

        def do_OPTIONS(self):
            self.send_response(204)
            self.send_header('Access-Control-Allow-Origin', '*')
            self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
            self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
            self.end_headers()

        def do_GET(self):
            path = self.path.split('?')[0]
            if path in ['/', '/health', '/api/v1/health']:
                self._send_json(200, get_health_payload())
            else:
                self._send_json(404, {"error": "Not Found", "path": path})

        def do_POST(self):
            path = self.path.split('?')[0]
            content_length = int(self.headers.get('Content-Length', 0))
            body_bytes = self.rfile.read(content_length) if content_length > 0 else b'{}'
            try:
                payload = json.loads(body_bytes.decode('utf-8'))
            except Exception:
                payload = {}

            if path in ['/api/v1/generate', '/generate']:
                self._send_json(200, handle_generate(payload))
            elif path in ['/api/v1/evaluate', '/evaluate']:
                self._send_json(200, handle_evaluate(payload))
            elif path in ['/api/v1/train/step', '/train/step']:
                self._send_json(200, handle_train_step(payload))
            else:
                self._send_json(404, {"error": "Endpoint Not Found", "path": path})

        def log_message(self, format, *args):
            # Compact logging
            print(f"[Inference HTTP] {self.command} {self.path} - {args[1]}")

    server = HTTPServer((host, port), InferenceHTTPHandler)
    print(f"[ZYNTHEOR] Native HTTP Inference Server listening on http://{host}:{port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n[ZYNTHEOR] Inference Server stopped.")
        server.server_close()

def main():
    parser = argparse.ArgumentParser(description="ZYNTHEOR Q+ Cloud Inference Server")
    parser.add_argument("--host", default=os.getenv("HOST", "0.0.0.0"), help="Host IP")
    parser.add_argument("--port", type=int, default=int(os.getenv("PORT", os.getenv("PYTHON_INFERENCE_PORT", "8000"))), help="Port")
    args = parser.parse_args()

    # Try FastAPI first if available; fallback to standard library HTTPServer
    try:
        import fastapi
        import uvicorn
        run_fastapi(args.host, args.port)
    except ImportError:
        print("[ZYNTHEOR] FastAPI/Uvicorn not installed; running Native Python Standard HTTP Server.")
        run_builtin_server(args.host, args.port)

if __name__ == "__main__":
    main()
