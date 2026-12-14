# ZYNTHEOR — Dataset / Tokenizer / Trainer Alignment Audit (Static Phase 1)


## 0. Revision & Environment Alignment Notice
- **GitHub Reference**: `main` @ `e7c3ba8f4fdd5e7e0e5da8614d292ce620611cbe`
- **Codespaces HEAD**: `dd8500b66dc8fb16f880731ed758e41beb4265fe` (branch: `main`)
- **Exact Commit Match**: `False`
- **Warning**: ผลตรวจจาก GitHub (`e7c3ba8f4fdd5e7e0e5da8614d292ce620611cbe`) อาจไม่ตรงกับ Codespaces เนื่องจาก `HEAD` ใน Codespaces (`dd8500b66dc8fb16f880731ed758e41beb4265fe`) เป็นคนละ revision และมีไฟล์แก้ไข (`M`) / untracked (`??`) ใน working tree
- **Project Status**: Forensic Audit — ยังไม่อนุมัติ Training หรือ Model Modification (ไม่แตะ weights, checkpoint, tokenizer, architecture, dataset หรือ source code)
- **Mode**: `STRICT READ-ONLY` (`checkpoint_loaded=False`, `batch_inspection_executed=False`, `training_executed=False`)
- **Epistemic Rule**: Unverified claims stay `UNKNOWN`; syntax parsing (`ast.parse`) is not treated as proof of code-generation input/target pairs.

## 1. `SAMPLE_CORPUS` (`qplus_native/dataset.py`)
- `assignment_found`: `True`
- `literal_evaluated`: `True`
- `evaluation_note`: Evaluated literal list with 12 items.
- `evaluated_item_count`: `12`
- `syntax_parsable_count_only`: `5`
- `def_statement_count`: `2`
- `non_parsable_or_other_count`: `7`
- *Caveat*: ast.parse() verifies Python syntax of individual items only; it does NOT prove code-generation training examples or complete input/target pairs.

## 2. Tokenizer & Special-Token Context Matches (Static)
```json
{
  "dataset": [
    {
      "line": 53,
      "context": [
        {
          "line": 51,
          "text": "        words = text.split()"
        },
        {
          "line": 52,
          "text": "        for idx, w in enumerate(words):"
        },
        {
          "line": 53,
          "text": "            h = zlib.crc32(w.encode(\"utf-8\")) % (self.vocab_size - 4) + 4"
        },
        {
          "line": 54,
          "text": "            tokens.append(h)"
        },
        {
          "line": 55,
          "text": "            for ch in w[:2]:"
        }
      ]
    }
  ],
  "tokenizer": [
    {
      "line": 3,
      "context": [
        {
          "line": 1,
          "text": "# -*- coding: utf-8 -*-"
        },
        {
          "line": 2,
          "text": "\"\"\""
        },
        {
          "line": 3,
          "text": "ZYNTHEOR Q+ Sovereign Tokenizer"
        },
        {
          "line": 4,
          "text": "100% First-party vocabulary and subword tokenization engine."
        },
        {
          "line": 5,
          "text": "Zero external dependencies."
        }
      ]
    },
    {
      "line": 13,
      "context": [
        {
          "line": 11,
          "text": "class SovereignTokenizer:"
        },
        {
          "line": 12,
          "text": "    SPECIAL_TOKENS = ["
        },
        {
          "line": 13,
          "text": "        \"[PAD]\", \"[BOS]\", \"[EOS]\", \"[UNK]\","
        },
        {
          "line": 14,
          "text": "        \"[PLAN]\", \"[CODE]\", \"[REVIEW]\", \"[TEST]\", \"[EVOLVE]\","
        },
        {
          "line": 15,
          "text": "        \"[INPUT]\", \"[OUTPUT]\", \"[PASS]\", \"[FAIL]\""
        }
      ]
    },
    {
      "line": 90,
      "context": [
        {
          "line": 88,
          "text": "            curr_id += 1"
        },
        {
          "line": 89,
          "text": ""
        },
        {
          "line": 90,
          "text": "    def encode(self, text: str) -> List[int]:"
        },
        {
          "line": 91,
          "text": "        \"\"\"Encodes text to a list of token IDs with longest-prefix match.\"\"\""
        },
        {
          "line": 92,
          "text": "        tokens: List[int] = []"
        }
      ]
    },
    {
      "line": 112,
      "context": [
        {
          "line": 110,
          "text": "                    tokens.append(self.token_to_id[char])"
        },
        {
          "line": 111,
          "text": "                else:"
        },
        {
          "line": 112,
          "text": "                    tokens.append(self.token_to_id[\"[UNK]\"])"
        },
        {
          "line": 113,
          "text": "                i += 1"
        },
        {
          "line": 114,
          "text": "                "
        }
      ]
    },
    {
      "line": 117,
      "context": [
        {
          "line": 115,
          "text": "        return tokens"
        },
        {
          "line": 116,
          "text": ""
        },
        {
          "line": 117,
          "text": "    def decode(self, token_ids: List[int]) -> str:"
        },
        {
          "line": 118,
          "text": "        \"\"\"Decodes token IDs back to a string.\"\"\""
        },
        {
          "line": 119,
          "text": "        parts = []"
        }
      ]
    }
  ],
  "trainer": [
    {
      "line": 28,
      "context": [
        {
          "line": 26,
          "text": "    check_numerical_gradient, analyze_gradient_coverage"
        },
        {
          "line": 27,
          "text": ")"
        },
        {
          "line": 28,
          "text": "from qplus_native.tokenizer import SovereignTokenizer"
        },
        {
          "line": 29,
          "text": ""
        },
        {
          "line": 30,
          "text": ""
        }
      ]
    },
    {
      "line": 306,
      "context": [
        {
          "line": 304,
          "text": "        self.d_ffn = d_ffn"
        },
        {
          "line": 305,
          "text": "        self.vocab_size = vocab_size"
        },
        {
          "line": 306,
          "text": "        self.tokenizer = SovereignTokenizer(vocab_size)"
        },
        {
          "line": 307,
          "text": ""
        },
        {
          "line": 308,
          "text": "        self.attn = MultiHeadAttentionLayer(d_model, n_heads=4, name=\"transformer.attn\")"
        }
      ]
    },
    {
      "line": 346,
      "context": [
        {
          "line": 344,
          "text": ""
        },
        {
          "line": 345,
          "text": "    def train_on_text(self, text: str, epochs: int = 2) -> Dict[str, Any]:"
        },
        {
          "line": 346,
          "text": "        tokens = self.tokenizer.encode(text)"
        },
        {
          "line": 347,
          "text": "        if len(tokens) < 3:"
        },
        {
          "line": 348,
          "text": "            return {\"error\": \"Text too short\"}"
        }
      ]
    },
    {
      "line": 458,
      "context": [
        {
          "line": 456,
          "text": "            metadata.update(extra_meta)"
        },
        {
          "line": 457,
          "text": ""
        },
        {
          "line": 458,
          "text": "        meta_json = json.dumps(metadata, indent=2).encode('utf-8')"
        },
        {
          "line": 459,
          "text": "        meta_len = struct.pack(\">I\", len(meta_json))"
        },
        {
          "line": 460,
          "text": ""
        }
      ]
    }
  ],
  "model": [
    {
      "line": 174,
      "context": [
        {
          "line": 172,
          "text": "        \"\"\""
        },
        {
          "line": 173,
          "text": "        ZYNTHEOR Q+ 33.7M Parameter Transformer Language Model."
        },
        {
          "line": 174,
          "text": "        Exact architecture: 10 layers, 8 heads, d_model=512, d_ffn=1472, vocab=16384."
        },
        {
          "line": 175,
          "text": "        \"\"\""
        },
        {
          "line": 176,
          "text": "        def __init__(self, config: Optional[ModelConfig] = None):"
        }
      ]
    },
    {
      "line": 246,
      "context": [
        {
          "line": 244,
          "text": "# Sovereign Native Fallback Model (For Local Engine & Offline Compatibility)"
        },
        {
          "line": 245,
          "text": "# =============================================================================="
        },
        {
          "line": 246,
          "text": "from qplus_native.tokenizer import SovereignTokenizer"
        },
        {
          "line": 247,
          "text": "from qplus_native.engine import ("
        },
        {
          "line": 248,
          "text": "    MultiHeadAttentionLayer, RMSNormLayer, SwiGLUFeedForwardLayer, LinearLayer"
        }
      ]
    },
    {
      "line": 255,
      "context": [
        {
          "line": 253,
          "text": "        self.config = ModelConfig()"
        },
        {
          "line": 254,
          "text": "        self.checkpoint_path = checkpoint_path"
        },
        {
          "line": 255,
          "text": "        self.tokenizer = SovereignTokenizer(self.config.vocab_size)"
        },
        {
          "line": 256,
          "text": "        self.weights_loaded = False"
        },
        {
          "line": 257,
          "text": "        self.checkpoint_hash = \"\""
        }
      ]
    },
    {
      "line": 284,
      "context": [
        {
          "line": 282,
          "text": "                    raise ValueError(\"FAIL_CLOSED: Truncated checkpoint metadata length.\")"
        },
        {
          "line": 283,
          "text": "                meta_len = struct.unpack(\">I\", meta_len_bytes)[0]"
        },
        {
          "line": 284,
          "text": "                meta_json = f.read(meta_len).decode(\"utf-8\")"
        },
        {
          "line": 285,
          "text": "                metadata = json.loads(meta_json)"
        },
        {
          "line": 286,
          "text": ""
        }
      ]
    }
  ],
  "evaluate": [
    {
      "line": 15,
      "context": [
        {
          "line": 13,
          "text": "import torch"
        },
        {
          "line": 14,
          "text": "from qplus_native.model import ModelConfig, ZyntheorTransformer"
        },
        {
          "line": 15,
          "text": "from qplus_native.tokenizer import SovereignTokenizer"
        },
        {
          "line": 16,
          "text": ""
        },
        {
          "line": 17,
          "text": ""
        }
      ]
    },
    {
      "line": 18,
      "context": [
        {
          "line": 16,
          "text": ""
        },
        {
          "line": 17,
          "text": ""
        },
        {
          "line": 18,
          "text": "def resolve_special_tokens(tokenizer: SovereignTokenizer) -> Dict[str, Optional[int]]:"
        },
        {
          "line": 19,
          "text": "    ids: Dict[str, Optional[int]] = {\"bos\": None, \"eos\": None, \"pad\": None, \"unk\": None}"
        },
        {
          "line": 20,
          "text": "    for key, attrs in ["
        }
      ]
    },
    {
      "line": 19,
      "context": [
        {
          "line": 17,
          "text": ""
        },
        {
          "line": 18,
          "text": "def resolve_special_tokens(tokenizer: SovereignTokenizer) -> Dict[str, Optional[int]]:"
        },
        {
          "line": 19,
          "text": "    ids: Dict[str, Optional[int]] = {\"bos\": None, \"eos\": None, \"pad\": None, \"unk\": None}"
        },
        {
          "line": 20,
          "text": "    for key, attrs in ["
        },
        {
          "line": 21,
          "text": "        (\"bos\", [\"bos_id\", \"bos_token_id\", \"BOS_ID\"]),"
        }
      ]
    },
    {
      "line": 21,
      "context": [
        {
          "line": 19,
          "text": "    ids: Dict[str, Optional[int]] = {\"bos\": None, \"eos\": None, \"pad\": None, \"unk\": None}"
        },
        {
          "line": 20,
          "text": "    for key, attrs in ["
        },
        {
          "line": 21,
          "text": "        (\"bos\", [\"bos_id\", \"bos_token_id\", \"BOS_ID\"]),"
        },
        {
          "line": 22,
          "text": "        (\"eos\", [\"eos_id\", \"eos_token_id\", \"EOS_ID\"]),"
        },
        {
          "line": 23,
          "text": "        (\"pad\", [\"pad_id\", \"pad_token_id\", \"PAD_ID\"]),"
        }
      ]
    },
    {
      "line": 22,
      "context": [
        {
          "line": 20,
          "text": "    for key, attrs in ["
        },
        {
          "line": 21,
          "text": "        (\"bos\", [\"bos_id\", \"bos_token_id\", \"BOS_ID\"]),"
        },
        {
          "line": 22,
          "text": "        (\"eos\", [\"eos_id\", \"eos_token_id\", \"EOS_ID\"]),"
        },
        {
          "line": 23,
          "text": "        (\"pad\", [\"pad_id\", \"pad_token_id\", \"PAD_ID\"]),"
        },
        {
          "line": 24,
          "text": "        (\"unk\", [\"unk_id\", \"unk_token_id\", \"UNK_ID\"]),"
        }
      ]
    },
    {
      "line": 23,
      "context": [
        {
          "line": 21,
          "text": "        (\"bos\", [\"bos_id\", \"bos_token_id\", \"BOS_ID\"]),"
        },
        {
          "line": 22,
          "text": "        (\"eos\", [\"eos_id\", \"eos_token_id\", \"EOS_ID\"]),"
        },
        {
          "line": 23,
          "text": "        (\"pad\", [\"pad_id\", \"pad_token_id\", \"PAD_ID\"]),"
        },
        {
          "line": 24,
          "text": "        (\"unk\", [\"unk_id\", \"unk_token_id\", \"UNK_ID\"]),"
        },
        {
          "line": 25,
          "text": "    ]:"
        }
      ]
    },
    {
      "line": 24,
      "context": [
        {
          "line": 22,
          "text": "        (\"eos\", [\"eos_id\", \"eos_token_id\", \"EOS_ID\"]),"
        },
        {
          "line": 23,
          "text": "        (\"pad\", [\"pad_id\", \"pad_token_id\", \"PAD_ID\"]),"
        },
        {
          "line": 24,
          "text": "        (\"unk\", [\"unk_id\", \"unk_token_id\", \"UNK_ID\"]),"
        },
        {
          "line": 25,
          "text": "    ]:"
        },
        {
          "line": 26,
          "text": "        for a in attrs:"
        }
      ]
    },
    {
      "line": 27,
      "context": [
        {
          "line": 25,
          "text": "    ]:"
        },
        {
          "line": 26,
          "text": "        for a in attrs:"
        },
        {
          "line": 27,
          "text": "            if hasattr(tokenizer, a) and isinstance(getattr(tokenizer, a), int):"
        },
        {
          "line": 28,
          "text": "                ids[key] = getattr(tokenizer, a)"
        },
        {
          "line": 29,
          "text": "                break"
        }
      ]
    },
    {
      "line": 28,
      "context": [
        {
          "line": 26,
          "text": "        for a in attrs:"
        },
        {
          "line": 27,
          "text": "            if hasattr(tokenizer, a) and isinstance(getattr(tokenizer, a), int):"
        },
        {
          "line": 28,
          "text": "                ids[key] = getattr(tokenizer, a)"
        },
        {
          "line": 29,
          "text": "                break"
        },
        {
          "line": 30,
          "text": ""
        }
      ]
    },
    {
      "line": 32,
      "context": [
        {
          "line": 30,
          "text": ""
        },
        {
          "line": 31,
          "text": "    mapping = None"
        },
        {
          "line": 32,
          "text": "    for mname in [\"token_to_id\", \"vocab\", \"stoi\"]:"
        },
        {
          "line": 33,
          "text": "        cand = getattr(tokenizer, mname, None)"
        },
        {
          "line": 34,
          "text": "        if isinstance(cand, dict):"
        }
      ]
    },
    {
      "line": 33,
      "context": [
        {
          "line": 31,
          "text": "    mapping = None"
        },
        {
          "line": 32,
          "text": "    for mname in [\"token_to_id\", \"vocab\", \"stoi\"]:"
        },
        {
          "line": 33,
          "text": "        cand = getattr(tokenizer, mname, None)"
        },
        {
          "line": 34,
          "text": "        if isinstance(cand, dict):"
        },
        {
          "line": 35,
          "text": "            mapping = cand"
        }
      ]
    },
    {
      "line": 40,
      "context": [
        {
          "line": 38,
          "text": "    if isinstance(mapping, dict):"
        },
        {
          "line": 39,
          "text": "        candidates = {"
        },
        {
          "line": 40,
          "text": "            \"bos\": [\"<BOS>\", \"[BOS]\", \"<|bos|>\", \"<s>\"],"
        },
        {
          "line": 41,
          "text": "            \"eos\": [\"<EOS>\", \"[EOS]\", \"<|eos|>\", \"</s>\"],"
        },
        {
          "line": 42,
          "text": "            \"pad\": [\"<PAD>\", \"[PAD]\", \"<|pad|>\"],"
        }
      ]
    },
    {
      "line": 41,
      "context": [
        {
          "line": 39,
          "text": "        candidates = {"
        },
        {
          "line": 40,
          "text": "            \"bos\": [\"<BOS>\", \"[BOS]\", \"<|bos|>\", \"<s>\"],"
        },
        {
          "line": 41,
          "text": "            \"eos\": [\"<EOS>\", \"[EOS]\", \"<|eos|>\", \"</s>\"],"
        },
        {
          "line": 42,
          "text": "            \"pad\": [\"<PAD>\", \"[PAD]\", \"<|pad|>\"],"
        },
        {
          "line": 43,
          "text": "            \"unk\": [\"<UNK>\", \"[UNK]\", \"<|unk|>\"],"
        }
      ]
    },
    {
      "line": 42,
      "context": [
        {
          "line": 40,
          "text": "            \"bos\": [\"<BOS>\", \"[BOS]\", \"<|bos|>\", \"<s>\"],"
        },
        {
          "line": 41,
          "text": "            \"eos\": [\"<EOS>\", \"[EOS]\", \"<|eos|>\", \"</s>\"],"
        },
        {
          "line": 42,
          "text": "            \"pad\": [\"<PAD>\", \"[PAD]\", \"<|pad|>\"],"
        },
        {
          "line": 43,
          "text": "            \"unk\": [\"<UNK>\", \"[UNK]\", \"<|unk|>\"],"
        },
        {
          "line": 44,
          "text": "        }"
        }
      ]
    },
    {
      "line": 43,
      "context": [
        {
          "line": 41,
          "text": "            \"eos\": [\"<EOS>\", \"[EOS]\", \"<|eos|>\", \"</s>\"],"
        },
        {
          "line": 42,
          "text": "            \"pad\": [\"<PAD>\", \"[PAD]\", \"<|pad|>\"],"
        },
        {
          "line": 43,
          "text": "            \"unk\": [\"<UNK>\", \"[UNK]\", \"<|unk|>\"],"
        },
        {
          "line": 44,
          "text": "        }"
        },
        {
          "line": 45,
          "text": "        for key, names in candidates.items():"
        }
      ]
    },
    {
      "line": 106,
      "context": [
        {
          "line": 104,
          "text": "def generate_autoregressive("
        },
        {
          "line": 105,
          "text": "    model: ZyntheorTransformer,"
        },
        {
          "line": 106,
          "text": "    tokenizer: SovereignTokenizer,"
        },
        {
          "line": 107,
          "text": "    issue: str,"
        },
        {
          "line": 108,
          "text": "    buggy_code: str,"
        }
      ]
    },
    {
      "line": 114,
      "context": [
        {
          "line": 112,
          "text": "    top_p: float = 1.0,"
        },
        {
          "line": 113,
          "text": ") -> Dict[str, Any]:"
        },
        {
          "line": 114,
          "text": "    specials = resolve_special_tokens(tokenizer)"
        },
        {
          "line": 115,
          "text": "    max_seq_len = getattr(model.config, \"max_seq_len\", 512)"
        },
        {
          "line": 116,
          "text": ""
        }
      ]
    },
    {
      "line": 118,
      "context": [
        {
          "line": 116,
          "text": ""
        },
        {
          "line": 117,
          "text": "    prompt = f\"[CODE]\\nIssue: {issue}\\nBuggy code:\\n{buggy_code}\\nFixed code:\\n\""
        },
        {
          "line": 118,
          "text": "    prompt_ids = tokenizer.encode(prompt)"
        },
        {
          "line": 119,
          "text": "    if not prompt_ids:"
        },
        {
          "line": 120,
          "text": "        raise RuntimeError(\"FAIL_CLOSED: Tokenizer returned empty token list\")"
        }
      ]
    },
    {
      "line": 120,
      "context": [
        {
          "line": 118,
          "text": "    prompt_ids = tokenizer.encode(prompt)"
        },
        {
          "line": 119,
          "text": "    if not prompt_ids:"
        },
        {
          "line": 120,
          "text": "        raise RuntimeError(\"FAIL_CLOSED: Tokenizer returned empty token list\")"
        },
        {
          "line": 121,
          "text": ""
        },
        {
          "line": 122,
          "text": "    if specials[\"bos\"] is not None and (not prompt_ids or prompt_ids[0] != specials[\"bos\"]):"
        }
      ]
    },
    {
      "line": 122,
      "context": [
        {
          "line": 120,
          "text": "        raise RuntimeError(\"FAIL_CLOSED: Tokenizer returned empty token list\")"
        },
        {
          "line": 121,
          "text": ""
        },
        {
          "line": 122,
          "text": "    if specials[\"bos\"] is not None and (not prompt_ids or prompt_ids[0] != specials[\"bos\"]):"
        },
        {
          "line": 123,
          "text": "        prompt_ids = [specials[\"bos\"]] + prompt_ids"
        },
        {
          "line": 124,
          "text": ""
        }
      ]
    },
    {
      "line": 123,
      "context": [
        {
          "line": 121,
          "text": ""
        },
        {
          "line": 122,
          "text": "    if specials[\"bos\"] is not None and (not prompt_ids or prompt_ids[0] != specials[\"bos\"]):"
        },
        {
          "line": 123,
          "text": "        prompt_ids = [specials[\"bos\"]] + prompt_ids"
        },
        {
          "line": 124,
          "text": ""
        },
        {
          "line": 125,
          "text": "    # Reserve room for at least 1 generated token within max_seq_len"
        }
      ]
    },
    {
      "line": 142,
      "context": [
        {
          "line": 140,
          "text": "            next_token_logits = logits[0, -1, :]"
        },
        {
          "line": 141,
          "text": ""
        },
        {
          "line": 142,
          "text": "            if specials[\"pad\"] is not None and 0 <= specials[\"pad\"] < next_token_logits.shape[-1]:"
        },
        {
          "line": 143,
          "text": "                next_token_logits = next_token_logits.clone()"
        },
        {
          "line": 144,
          "text": "                next_token_logits[specials[\"pad\"]] = float(\"-inf\")"
        }
      ]
    },
    {
      "line": 144,
      "context": [
        {
          "line": 142,
          "text": "            if specials[\"pad\"] is not None and 0 <= specials[\"pad\"] < next_token_logits.shape[-1]:"
        },
        {
          "line": 143,
          "text": "                next_token_logits = next_token_logits.clone()"
        },
        {
          "line": 144,
          "text": "                next_token_logits[specials[\"pad\"]] = float(\"-inf\")"
        },
        {
          "line": 145,
          "text": ""
        },
        {
          "line": 146,
          "text": "            next_id = sample_next_token("
        }
      ]
    },
    {
      "line": 153,
      "context": [
        {
          "line": 151,
          "text": "            )"
        },
        {
          "line": 152,
          "text": ""
        },
        {
          "line": 153,
          "text": "            if specials[\"eos\"] is not None and next_id == specials[\"eos\"]:"
        },
        {
          "line": 154,
          "text": "                stop_reason = \"eos_token\""
        },
        {
          "line": 155,
          "text": "                break"
        }
      ]
    },
    {
      "line": 166,
      "context": [
        {
          "line": 164,
          "text": "    tokens_per_sec = gen_count / elapsed_s"
        },
        {
          "line": 165,
          "text": ""
        },
        {
          "line": 166,
          "text": "    decoded_generated = tokenizer.decode(generated_ids)"
        },
        {
          "line": 167,
          "text": "    decoded_full = tokenizer.decode(prompt_ids + generated_ids)"
        },
        {
          "line": 168,
          "text": ""
        }
      ]
    },
    {
      "line": 167,
      "context": [
        {
          "line": 165,
          "text": ""
        },
        {
          "line": 166,
          "text": "    decoded_generated = tokenizer.decode(generated_ids)"
        },
        {
          "line": 167,
          "text": "    decoded_full = tokenizer.decode(prompt_ids + generated_ids)"
        },
        {
          "line": 168,
          "text": ""
        },
        {
          "line": 169,
          "text": "    return {"
        }
      ]
    },
    {
      "line": 311,
      "context": [
        {
          "line": 309,
          "text": "    top_p: float = 1.0,"
        },
        {
          "line": 310,
          "text": ") -> Dict[str, Any]:"
        },
        {
          "line": 311,
          "text": "    tokenizer = SovereignTokenizer()"
        },
        {
          "line": 312,
          "text": "    model, ckpt_meta = build_model_from_checkpoint(checkpoint_path)"
        },
        {
          "line": 313,
          "text": ""
        }
      ]
    },
    {
      "line": 350,
      "context": [
        {
          "line": 348,
          "text": "        gen_info = generate_autoregressive("
        },
        {
          "line": 349,
          "text": "            model=model,"
        },
        {
          "line": 350,
          "text": "            tokenizer=tokenizer,"
        },
        {
          "line": 351,
          "text": "            issue=task[\"issue\"],"
        },
        {
          "line": 352,
          "text": "            buggy_code=buggy_code,"
        }
      ]
    }
  ]
}
```

## 3. Static Code Context Matches (`dataset.py`, `trainer.py`, `model.py`, `evaluate.py`)
```json
{
  "dataset_chunk_and_target": [
    {
      "line": 40,
      "context": [
        {
          "line": 38,
          "text": "    \"\"\""
        },
        {
          "line": 39,
          "text": "    Self-contained PyTorch Dataset that generates training sequences (input_ids, targets)."
        },
        {
          "line": 40,
          "text": "    Uses deterministic subword/byte hashing to map text tokens into vocabulary [0, vocab_size - 1]."
        },
        {
          "line": 41,
          "text": "    \"\"\""
        },
        {
          "line": 42,
          "text": "    def __init__(self, vocab_size: int = 16384, seq_len: int = 32, num_samples: int = 128):"
        }
      ]
    },
    {
      "line": 42,
      "context": [
        {
          "line": 40,
          "text": "    Uses deterministic subword/byte hashing to map text tokens into vocabulary [0, vocab_size - 1]."
        },
        {
          "line": 41,
          "text": "    \"\"\""
        },
        {
          "line": 42,
          "text": "    def __init__(self, vocab_size: int = 16384, seq_len: int = 32, num_samples: int = 128):"
        },
        {
          "line": 43,
          "text": "        self.vocab_size = vocab_size"
        },
        {
          "line": 44,
          "text": "        self.seq_len = seq_len"
        }
      ]
    },
    {
      "line": 43,
      "context": [
        {
          "line": 41,
          "text": "    \"\"\""
        },
        {
          "line": 42,
          "text": "    def __init__(self, vocab_size: int = 16384, seq_len: int = 32, num_samples: int = 128):"
        },
        {
          "line": 43,
          "text": "        self.vocab_size = vocab_size"
        },
        {
          "line": 44,
          "text": "        self.seq_len = seq_len"
        },
        {
          "line": 45,
          "text": "        self.num_samples = num_samples"
        }
      ]
    },
    {
      "line": 44,
      "context": [
        {
          "line": 42,
          "text": "    def __init__(self, vocab_size: int = 16384, seq_len: int = 32, num_samples: int = 128):"
        },
        {
          "line": 43,
          "text": "        self.vocab_size = vocab_size"
        },
        {
          "line": 44,
          "text": "        self.seq_len = seq_len"
        },
        {
          "line": 45,
          "text": "        self.num_samples = num_samples"
        },
        {
          "line": 46,
          "text": "        self.samples = self._generate_samples()"
        }
      ]
    },
    {
      "line": 46,
      "context": [
        {
          "line": 44,
          "text": "        self.seq_len = seq_len"
        },
        {
          "line": 45,
          "text": "        self.num_samples = num_samples"
        },
        {
          "line": 46,
          "text": "        self.samples = self._generate_samples()"
        },
        {
          "line": 47,
          "text": ""
        },
        {
          "line": 48,
          "text": "    def _tokenize(self, text: str) -> List[int]:"
        }
      ]
    },
    {
      "line": 48,
      "context": [
        {
          "line": 46,
          "text": "        self.samples = self._generate_samples()"
        },
        {
          "line": 47,
          "text": ""
        },
        {
          "line": 48,
          "text": "    def _tokenize(self, text: str) -> List[int]:"
        },
        {
          "line": 49,
          "text": "        # Fast deterministic token mapping"
        },
        {
          "line": 50,
          "text": "        tokens = []"
        }
      ]
    },
    {
      "line": 53,
      "context": [
        {
          "line": 51,
          "text": "        words = text.split()"
        },
        {
          "line": 52,
          "text": "        for idx, w in enumerate(words):"
        },
        {
          "line": 53,
          "text": "            h = zlib.crc32(w.encode(\"utf-8\")) % (self.vocab_size - 4) + 4"
        },
        {
          "line": 54,
          "text": "            tokens.append(h)"
        },
        {
          "line": 55,
          "text": "            for ch in w[:2]:"
        }
      ]
    },
    {
      "line": 56,
      "context": [
        {
          "line": 54,
          "text": "            tokens.append(h)"
        },
        {
          "line": 55,
          "text": "            for ch in w[:2]:"
        },
        {
          "line": 56,
          "text": "                tokens.append((ord(ch) * 31 + idx) % (self.vocab_size - 4) + 4)"
        },
        {
          "line": 57,
          "text": "        return tokens"
        },
        {
          "line": 58,
          "text": ""
        }
      ]
    },
    {
      "line": 59,
      "context": [
        {
          "line": 57,
          "text": "        return tokens"
        },
        {
          "line": 58,
          "text": ""
        },
        {
          "line": 59,
          "text": "    def _generate_samples(self) -> List[Tuple[List[int], List[int]]]:"
        },
        {
          "line": 60,
          "text": "        all_tokens: List[int] = []"
        },
        {
          "line": 61,
          "text": "        for line in SAMPLE_CORPUS:"
        }
      ]
    },
    {
      "line": 60,
      "context": [
        {
          "line": 58,
          "text": ""
        },
        {
          "line": 59,
          "text": "    def _generate_samples(self) -> List[Tuple[List[int], List[int]]]:"
        },
        {
          "line": 60,
          "text": "        all_tokens: List[int] = []"
        },
        {
          "line": 61,
          "text": "        for line in SAMPLE_CORPUS:"
        },
        {
          "line": 62,
          "text": "            all_tokens.extend(self._tokenize(line))"
        }
      ]
    },
    {
      "line": 62,
      "context": [
        {
          "line": 60,
          "text": "        all_tokens: List[int] = []"
        },
        {
          "line": 61,
          "text": "        for line in SAMPLE_CORPUS:"
        },
        {
          "line": 62,
          "text": "            all_tokens.extend(self._tokenize(line))"
        },
        {
          "line": 63,
          "text": ""
        },
        {
          "line": 64,
          "text": "        if len(all_tokens) < self.seq_len + 1:"
        }
      ]
    },
    {
      "line": 64,
      "context": [
        {
          "line": 62,
          "text": "            all_tokens.extend(self._tokenize(line))"
        },
        {
          "line": 63,
          "text": ""
        },
        {
          "line": 64,
          "text": "        if len(all_tokens) < self.seq_len + 1:"
        },
        {
          "line": 65,
          "text": "            all_tokens = all_tokens * (self.seq_len * 2)"
        },
        {
          "line": 66,
          "text": ""
        }
      ]
    },
    {
      "line": 65,
      "context": [
        {
          "line": 63,
          "text": ""
        },
        {
          "line": 64,
          "text": "        if len(all_tokens) < self.seq_len + 1:"
        },
        {
          "line": 65,
          "text": "            all_tokens = all_tokens * (self.seq_len * 2)"
        },
        {
          "line": 66,
          "text": ""
        },
        {
          "line": 67,
          "text": "        samples = []"
        }
      ]
    },
    {
      "line": 68,
      "context": [
        {
          "line": 66,
          "text": ""
        },
        {
          "line": 67,
          "text": "        samples = []"
        },
        {
          "line": 68,
          "text": "        step = max(1, (len(all_tokens) - self.seq_len - 1) // self.num_samples)"
        },
        {
          "line": 69,
          "text": "        for i in range(self.num_samples):"
        },
        {
          "line": 70,
          "text": "            start = (i * step) % (len(all_tokens) - self.seq_len - 1)"
        }
      ]
    },
    {
      "line": 70,
      "context": [
        {
          "line": 68,
          "text": "        step = max(1, (len(all_tokens) - self.seq_len - 1) // self.num_samples)"
        },
        {
          "line": 69,
          "text": "        for i in range(self.num_samples):"
        },
        {
          "line": 70,
          "text": "            start = (i * step) % (len(all_tokens) - self.seq_len - 1)"
        },
        {
          "line": 71,
          "text": "            chunk = all_tokens[start : start + self.seq_len + 1]"
        },
        {
          "line": 72,
          "text": "            if len(chunk) < self.seq_len + 1:"
        }
      ]
    },
    {
      "line": 71,
      "context": [
        {
          "line": 69,
          "text": "        for i in range(self.num_samples):"
        },
        {
          "line": 70,
          "text": "            start = (i * step) % (len(all_tokens) - self.seq_len - 1)"
        },
        {
          "line": 71,
          "text": "            chunk = all_tokens[start : start + self.seq_len + 1]"
        },
        {
          "line": 72,
          "text": "            if len(chunk) < self.seq_len + 1:"
        },
        {
          "line": 73,
          "text": "                chunk = (chunk * 4)[: self.seq_len + 1]"
        }
      ]
    },
    {
      "line": 72,
      "context": [
        {
          "line": 70,
          "text": "            start = (i * step) % (len(all_tokens) - self.seq_len - 1)"
        },
        {
          "line": 71,
          "text": "            chunk = all_tokens[start : start + self.seq_len + 1]"
        },
        {
          "line": 72,
          "text": "            if len(chunk) < self.seq_len + 1:"
        },
        {
          "line": 73,
          "text": "                chunk = (chunk * 4)[: self.seq_len + 1]"
        },
        {
          "line": 74,
          "text": "            inp = chunk[:-1]"
        }
      ]
    },
    {
      "line": 73,
      "context": [
        {
          "line": 71,
          "text": "            chunk = all_tokens[start : start + self.seq_len + 1]"
        },
        {
          "line": 72,
          "text": "            if len(chunk) < self.seq_len + 1:"
        },
        {
          "line": 73,
          "text": "                chunk = (chunk * 4)[: self.seq_len + 1]"
        },
        {
          "line": 74,
          "text": "            inp = chunk[:-1]"
        },
        {
          "line": 75,
          "text": "            tgt = chunk[1:]"
        }
      ]
    },
    {
      "line": 74,
      "context": [
        {
          "line": 72,
          "text": "            if len(chunk) < self.seq_len + 1:"
        },
        {
          "line": 73,
          "text": "                chunk = (chunk * 4)[: self.seq_len + 1]"
        },
        {
          "line": 74,
          "text": "            inp = chunk[:-1]"
        },
        {
          "line": 75,
          "text": "            tgt = chunk[1:]"
        },
        {
          "line": 76,
          "text": "            samples.append((inp, tgt))"
        }
      ]
    },
    {
      "line": 75,
      "context": [
        {
          "line": 73,
          "text": "                chunk = (chunk * 4)[: self.seq_len + 1]"
        },
        {
          "line": 74,
          "text": "            inp = chunk[:-1]"
        },
        {
          "line": 75,
          "text": "            tgt = chunk[1:]"
        },
        {
          "line": 76,
          "text": "            samples.append((inp, tgt))"
        },
        {
          "line": 77,
          "text": "        return samples"
        }
      ]
    },
    {
      "line": 76,
      "context": [
        {
          "line": 74,
          "text": "            inp = chunk[:-1]"
        },
        {
          "line": 75,
          "text": "            tgt = chunk[1:]"
        },
        {
          "line": 76,
          "text": "            samples.append((inp, tgt))"
        },
        {
          "line": 77,
          "text": "        return samples"
        },
        {
          "line": 78,
          "text": ""
        }
      ]
    },
    {
      "line": 83,
      "context": [
        {
          "line": 81,
          "text": ""
        },
        {
          "line": 82,
          "text": "    def __getitem__(self, idx: int):"
        },
        {
          "line": 83,
          "text": "        inp, tgt = self.samples[idx]"
        },
        {
          "line": 84,
          "text": "        if HAS_TORCH:"
        },
        {
          "line": 85,
          "text": "            return ("
        }
      ]
    },
    {
      "line": 86,
      "context": [
        {
          "line": 84,
          "text": "        if HAS_TORCH:"
        },
        {
          "line": 85,
          "text": "            return ("
        },
        {
          "line": 86,
          "text": "                torch.tensor(inp, dtype=torch.long),"
        },
        {
          "line": 87,
          "text": "                torch.tensor(tgt, dtype=torch.long)"
        },
        {
          "line": 88,
          "text": "            )"
        }
      ]
    },
    {
      "line": 87,
      "context": [
        {
          "line": 85,
          "text": "            return ("
        },
        {
          "line": 86,
          "text": "                torch.tensor(inp, dtype=torch.long),"
        },
        {
          "line": 87,
          "text": "                torch.tensor(tgt, dtype=torch.long)"
        },
        {
          "line": 88,
          "text": "            )"
        },
        {
          "line": 89,
          "text": "        return inp, tgt"
        }
      ]
    },
    {
      "line": 89,
      "context": [
        {
          "line": 87,
          "text": "                torch.tensor(tgt, dtype=torch.long)"
        },
        {
          "line": 88,
          "text": "            )"
        },
        {
          "line": 89,
          "text": "        return inp, tgt"
        },
        {
          "line": 90,
          "text": ""
        },
        {
          "line": 91,
          "text": "def get_dataloader("
        }
      ]
    },
    {
      "line": 91,
      "context": [
        {
          "line": 89,
          "text": "        return inp, tgt"
        },
        {
          "line": 90,
          "text": ""
        },
        {
          "line": 91,
          "text": "def get_dataloader("
        },
        {
          "line": 92,
          "text": "    vocab_size: int = 16384,"
        },
        {
          "line": 93,
          "text": "    seq_len: int = 32,"
        }
      ]
    },
    {
      "line": 92,
      "context": [
        {
          "line": 90,
          "text": ""
        },
        {
          "line": 91,
          "text": "def get_dataloader("
        },
        {
          "line": 92,
          "text": "    vocab_size: int = 16384,"
        },
        {
          "line": 93,
          "text": "    seq_len: int = 32,"
        },
        {
          "line": 94,
          "text": "    batch_size: int = 4,"
        }
      ]
    },
    {
      "line": 93,
      "context": [
        {
          "line": 91,
          "text": "def get_dataloader("
        },
        {
          "line": 92,
          "text": "    vocab_size: int = 16384,"
        },
        {
          "line": 93,
          "text": "    seq_len: int = 32,"
        },
        {
          "line": 94,
          "text": "    batch_size: int = 4,"
        },
        {
          "line": 95,
          "text": "    num_samples: int = 64,"
        }
      ]
    },
    {
      "line": 101,
      "context": [
        {
          "line": 99,
          "text": "    if not HAS_TORCH:"
        },
        {
          "line": 100,
          "text": "        raise RuntimeError(\"PyTorch is required for DataLoader. Run: pip install torch\")"
        },
        {
          "line": 101,
          "text": "    ds = SovereignSampleDataset(vocab_size=vocab_size, seq_len=seq_len, num_samples=num_samples)"
        },
        {
          "line": 102,
          "text": "    generator = torch.Generator()"
        },
        {
          "line": 103,
          "text": "    generator.manual_seed(seed)"
        }
      ]
    },
    {
      "line": 107,
      "context": [
        {
          "line": 105,
          "text": ""
        },
        {
          "line": 106,
          "text": "if __name__ == \"__main__\":"
        },
        {
          "line": 107,
          "text": "    ds = SovereignSampleDataset(vocab_size=16384, seq_len=16, num_samples=10)"
        },
        {
          "line": 108,
          "text": "    print(f\"Generated {len(ds)} samples.\")"
        },
        {
          "line": 109,
          "text": "    x, y = ds[0]"
        }
      ]
    }
  ],
  "trainer_loop_and_calls": [
    {
      "line": 21,
      "context": [
        {
          "line": 19,
          "text": "sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))"
        },
        {
          "line": 20,
          "text": ""
        },
        {
          "line": 21,
          "text": "from qplus_native.model import ZyntheorTransformer, ModelConfig, HAS_TORCH"
        },
        {
          "line": 22,
          "text": "from qplus_native.dataset import get_dataloader, SovereignSampleDataset"
        },
        {
          "line": 23,
          "text": "from qplus_native.engine import ("
        }
      ]
    },
    {
      "line": 22,
      "context": [
        {
          "line": 20,
          "text": ""
        },
        {
          "line": 21,
          "text": "from qplus_native.model import ZyntheorTransformer, ModelConfig, HAS_TORCH"
        },
        {
          "line": 22,
          "text": "from qplus_native.dataset import get_dataloader, SovereignSampleDataset"
        },
        {
          "line": 23,
          "text": "from qplus_native.engine import ("
        },
        {
          "line": 24,
          "text": "    Tensor, LinearLayer, RMSNormLayer, MultiHeadAttentionLayer,"
        }
      ]
    },
    {
      "line": 51,
      "context": [
        {
          "line": 49,
          "text": "            history = json.load(history_file)"
        },
        {
          "line": 50,
          "text": "    except (OSError, json.JSONDecodeError) as err:"
        },
        {
          "line": 51,
          "text": "        raise RuntimeError(f\"FAIL_CLOSED: Unable to read training loss history: {err}\") from err"
        },
        {
          "line": 52,
          "text": ""
        },
        {
          "line": 53,
          "text": "    if not isinstance(history, list):"
        }
      ]
    },
    {
      "line": 54,
      "context": [
        {
          "line": 52,
          "text": ""
        },
        {
          "line": 53,
          "text": "    if not isinstance(history, list):"
        },
        {
          "line": 54,
          "text": "        raise RuntimeError(\"FAIL_CLOSED: Training loss history must be a JSON array\")"
        },
        {
          "line": 55,
          "text": ""
        },
        {
          "line": 56,
          "text": "    for index, entry in enumerate(history):"
        }
      ]
    },
    {
      "line": 64,
      "context": [
        {
          "line": 62,
          "text": "            or entry[\"step\"] < 1"
        },
        {
          "line": 63,
          "text": "            or int(entry[\"step\"]) != entry[\"step\"]"
        },
        {
          "line": 64,
          "text": "            or isinstance(entry.get(\"loss\"), bool)"
        },
        {
          "line": 65,
          "text": "            or not isinstance(entry.get(\"loss\"), (int, float))"
        },
        {
          "line": 66,
          "text": "            or not math.isfinite(entry[\"loss\"])"
        }
      ]
    },
    {
      "line": 65,
      "context": [
        {
          "line": 63,
          "text": "            or int(entry[\"step\"]) != entry[\"step\"]"
        },
        {
          "line": 64,
          "text": "            or isinstance(entry.get(\"loss\"), bool)"
        },
        {
          "line": 65,
          "text": "            or not isinstance(entry.get(\"loss\"), (int, float))"
        },
        {
          "line": 66,
          "text": "            or not math.isfinite(entry[\"loss\"])"
        },
        {
          "line": 67,
          "text": "        ):"
        }
      ]
    },
    {
      "line": 66,
      "context": [
        {
          "line": 64,
          "text": "            or isinstance(entry.get(\"loss\"), bool)"
        },
        {
          "line": 65,
          "text": "            or not isinstance(entry.get(\"loss\"), (int, float))"
        },
        {
          "line": 66,
          "text": "            or not math.isfinite(entry[\"loss\"])"
        },
        {
          "line": 67,
          "text": "        ):"
        },
        {
          "line": 68,
          "text": "            raise RuntimeError(f\"FAIL_CLOSED: Invalid training loss history entry at index {index}\")"
        }
      ]
    },
    {
      "line": 68,
      "context": [
        {
          "line": 66,
          "text": "            or not math.isfinite(entry[\"loss\"])"
        },
        {
          "line": 67,
          "text": "        ):"
        },
        {
          "line": 68,
          "text": "            raise RuntimeError(f\"FAIL_CLOSED: Invalid training loss history entry at index {index}\")"
        },
        {
          "line": 69,
          "text": ""
        },
        {
          "line": 70,
          "text": "    return history"
        }
      ]
    },
    {
      "line": 74,
      "context": [
        {
          "line": 72,
          "text": ""
        },
        {
          "line": 73,
          "text": "def _record_loss("
        },
        {
          "line": 74,
          "text": "    loss: float,"
        },
        {
          "line": 75,
          "text": "    *,"
        },
        {
          "line": 76,
          "text": "    run_id: str,"
        }
      ]
    },
    {
      "line": 82,
      "context": [
        {
          "line": 80,
          "text": "    source: str"
        },
        {
          "line": 81,
          "text": ") -> Dict[str, Any]:"
        },
        {
          "line": 82,
          "text": "    if not math.isfinite(loss):"
        },
        {
          "line": 83,
          "text": "        raise ValueError(\"Training loss must be a finite number\")"
        },
        {
          "line": 84,
          "text": ""
        }
      ]
    },
    {
      "line": 83,
      "context": [
        {
          "line": 81,
          "text": ") -> Dict[str, Any]:"
        },
        {
          "line": 82,
          "text": "    if not math.isfinite(loss):"
        },
        {
          "line": 83,
          "text": "        raise ValueError(\"Training loss must be a finite number\")"
        },
        {
          "line": 84,
          "text": ""
        },
        {
          "line": 85,
          "text": "    history = _load_loss_history()"
        }
      ]
    },
    {
      "line": 91,
      "context": [
        {
          "line": 89,
          "text": "        \"epoch\": epoch,"
        },
        {
          "line": 90,
          "text": "        \"training_step\": training_step,"
        },
        {
          "line": 91,
          "text": "        \"loss\": round(float(loss), 6),"
        },
        {
          "line": 92,
          "text": "        \"loss_reduction_pct\": round(float(loss_reduction_pct), 2),"
        },
        {
          "line": 93,
          "text": "        \"timestamp\": int(time.time()),"
        }
      ]
    },
    {
      "line": 152,
      "context": [
        {
          "line": 150,
          "text": "    \"\"\""
        },
        {
          "line": 151,
          "text": "    Executes PyTorch training loop using AdamW, CrossEntropyLoss, and Autograd."
        },
        {
          "line": 152,
          "text": "    Prints epoch-by-epoch loss reduction."
        },
        {
          "line": 153,
          "text": "    \"\"\""
        },
        {
          "line": 154,
          "text": "    if not HAS_TORCH:"
        }
      ]
    },
    {
      "line": 185,
      "context": [
        {
          "line": 183,
          "text": "        tie_embeddings=True"
        },
        {
          "line": 184,
          "text": "    )"
        },
        {
          "line": 185,
          "text": "    model = ZyntheorTransformer(config).to(device)"
        },
        {
          "line": 186,
          "text": "    param_counts = model.count_parameters()"
        },
        {
          "line": 187,
          "text": "    print(f\"  Total Parameters  : {param_counts['total_params']:,}\")"
        }
      ]
    },
    {
      "line": 186,
      "context": [
        {
          "line": 184,
          "text": "    )"
        },
        {
          "line": 185,
          "text": "    model = ZyntheorTransformer(config).to(device)"
        },
        {
          "line": 186,
          "text": "    param_counts = model.count_parameters()"
        },
        {
          "line": 187,
          "text": "    print(f\"  Total Parameters  : {param_counts['total_params']:,}\")"
        },
        {
          "line": 188,
          "text": "    print(f\"  Backbone Layers   : {param_counts['n_layers']} Transformer blocks\")"
        }
      ]
    },
    {
      "line": 191,
      "context": [
        {
          "line": 189,
          "text": "    print(\"=\" * 65 + \"\\n\")"
        },
        {
          "line": 190,
          "text": ""
        },
        {
          "line": 191,
          "text": "    loader = get_dataloader("
        },
        {
          "line": 192,
          "text": "        vocab_size=config.vocab_size,"
        },
        {
          "line": 193,
          "text": "        seq_len=seq_len,"
        }
      ]
    },
    {
      "line": 199,
      "context": [
        {
          "line": 197,
          "text": "    )"
        },
        {
          "line": 198,
          "text": ""
        },
        {
          "line": 199,
          "text": "    optimizer = optim.AdamW(model.parameters(), lr=lr, weight_decay=weight_decay)"
        },
        {
          "line": 200,
          "text": ""
        },
        {
          "line": 201,
          "text": "    epoch_losses: List[float] = []"
        }
      ]
    },
    {
      "line": 207,
      "context": [
        {
          "line": 205,
          "text": "    total_steps = 0"
        },
        {
          "line": 206,
          "text": ""
        },
        {
          "line": 207,
          "text": "    model.train()"
        },
        {
          "line": 208,
          "text": "    for epoch in range(1, epochs + 1):"
        },
        {
          "line": 209,
          "text": "        epoch_start = time.time()"
        }
      ]
    },
    {
      "line": 213,
      "context": [
        {
          "line": 211,
          "text": "        batch_count = 0"
        },
        {
          "line": 212,
          "text": ""
        },
        {
          "line": 213,
          "text": "        for batch_idx, (inputs, targets) in enumerate(loader):"
        },
        {
          "line": 214,
          "text": "            inputs = inputs.to(device, non_blocking=device.type == \"cuda\")"
        },
        {
          "line": 215,
          "text": "            targets = targets.to(device, non_blocking=device.type == \"cuda\")"
        }
      ]
    },
    {
      "line": 215,
      "context": [
        {
          "line": 213,
          "text": "        for batch_idx, (inputs, targets) in enumerate(loader):"
        },
        {
          "line": 214,
          "text": "            inputs = inputs.to(device, non_blocking=device.type == \"cuda\")"
        },
        {
          "line": 215,
          "text": "            targets = targets.to(device, non_blocking=device.type == \"cuda\")"
        },
        {
          "line": 216,
          "text": ""
        },
        {
          "line": 217,
          "text": "            optimizer.zero_grad()"
        }
      ]
    },
    {
      "line": 218,
      "context": [
        {
          "line": 216,
          "text": ""
        },
        {
          "line": 217,
          "text": "            optimizer.zero_grad()"
        },
        {
          "line": 218,
          "text": "            logits, loss = model(inputs, targets=targets)"
        },
        {
          "line": 219,
          "text": "            loss.backward()"
        },
        {
          "line": 220,
          "text": "            grad_norm = torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)"
        }
      ]
    },
    {
      "line": 219,
      "context": [
        {
          "line": 217,
          "text": "            optimizer.zero_grad()"
        },
        {
          "line": 218,
          "text": "            logits, loss = model(inputs, targets=targets)"
        },
        {
          "line": 219,
          "text": "            loss.backward()"
        },
        {
          "line": 220,
          "text": "            grad_norm = torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)"
        },
        {
          "line": 221,
          "text": "            optimizer.step()"
        }
      ]
    },
    {
      "line": 220,
      "context": [
        {
          "line": 218,
          "text": "            logits, loss = model(inputs, targets=targets)"
        },
        {
          "line": 219,
          "text": "            loss.backward()"
        },
        {
          "line": 220,
          "text": "            grad_norm = torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)"
        },
        {
          "line": 221,
          "text": "            optimizer.step()"
        },
        {
          "line": 222,
          "text": ""
        }
      ]
    },
    {
      "line": 223,
      "context": [
        {
          "line": 221,
          "text": "            optimizer.step()"
        },
        {
          "line": 222,
          "text": ""
        },
        {
          "line": 223,
          "text": "            running_loss += loss.item()"
        },
        {
          "line": 224,
          "text": "            batch_count += 1"
        },
        {
          "line": 225,
          "text": ""
        }
      ]
    },
    {
      "line": 272,
      "context": [
        {
          "line": 270,
          "text": ""
        },
        {
          "line": 271,
          "text": "    torch.save({"
        },
        {
          "line": 272,
          "text": "        \"model_state_dict\": model.state_dict(),"
        },
        {
          "line": 273,
          "text": "        \"optimizer_state_dict\": optimizer.state_dict(),"
        },
        {
          "line": 274,
          "text": "        \"config\": config,"
        }
      ]
    },
    {
      "line": 345,
      "context": [
        {
          "line": 343,
          "text": "        return logits, {\"x_emb\": x_emb, \"h1\": h1, \"norm1_out\": norm1_out, \"ffn_out\": ffn_out, \"h2\": h2, \"norm2_out\": norm2_out}"
        },
        {
          "line": 344,
          "text": ""
        },
        {
          "line": 345,
          "text": "    def train_on_text(self, text: str, epochs: int = 2) -> Dict[str, Any]:"
        },
        {
          "line": 346,
          "text": "        tokens = self.tokenizer.encode(text)"
        },
        {
          "line": 347,
          "text": "        if len(tokens) < 3:"
        }
      ]
    },
    {
      "line": 392,
      "context": [
        {
          "line": 390,
          "text": "            \"loss_after\": round(loss_after, 4),"
        },
        {
          "line": 391,
          "text": "            \"loss_reduction_pct\": reduction_pct,"
        },
        {
          "line": 392,
          "text": "            \"epoch_losses\": [round(loss, 6) for loss in losses],"
        },
        {
          "line": 393,
          "text": "            \"loss_history\": history_entries,"
        },
        {
          "line": 394,
          "text": "            \"run_id\": run_id,"
        }
      ]
    },
    {
      "line": 485,
      "context": [
        {
          "line": 483,
          "text": ""
        },
        {
          "line": 484,
          "text": "if __name__ == \"__main__\":"
        },
        {
          "line": 485,
          "text": "    parser = argparse.ArgumentParser(description=\"Train the ZYNTHEOR PyTorch model on CPU or CUDA.\")"
        },
        {
          "line": 486,
          "text": "    parser.add_argument(\"--device\", default=\"auto\", help=\"cpu, cuda, cuda:N, or auto (default: auto)\")"
        },
        {
          "line": 487,
          "text": "    parser.add_argument(\"--epochs\", type=int, default=5)"
        }
      ]
    }
  ],
  "model_forward_and_loss": [
    {
      "line": 78,
      "context": [
        {
          "line": 76,
          "text": "            self.weight = nn.Parameter(torch.ones(dim))"
        },
        {
          "line": 77,
          "text": ""
        },
        {
          "line": 78,
          "text": "        def forward(self, x: torch.Tensor) -> torch.Tensor:"
        },
        {
          "line": 79,
          "text": "            variance = x.pow(2).mean(-1, keepdim=True)"
        },
        {
          "line": 80,
          "text": "            return x * torch.rsqrt(variance + self.eps) * self.weight"
        }
      ]
    },
    {
      "line": 121,
      "context": [
        {
          "line": 119,
          "text": "            self.register_buffer(\"sin_cached\", sin, persistent=False)"
        },
        {
          "line": 120,
          "text": ""
        },
        {
          "line": 121,
          "text": "        def forward(self, x: torch.Tensor, mask: Optional[torch.Tensor] = None) -> torch.Tensor:"
        },
        {
          "line": 122,
          "text": "            batch_size, seq_len, _ = x.shape"
        },
        {
          "line": 123,
          "text": ""
        }
      ]
    },
    {
      "line": 153,
      "context": [
        {
          "line": 151,
          "text": "            self.dropout = nn.Dropout(config.dropout)"
        },
        {
          "line": 152,
          "text": ""
        },
        {
          "line": 153,
          "text": "        def forward(self, x: torch.Tensor) -> torch.Tensor:"
        },
        {
          "line": 154,
          "text": "            hidden = F.silu(self.gate_proj(x)) * self.up_proj(x)"
        },
        {
          "line": 155,
          "text": "            return self.dropout(self.down_proj(hidden))"
        }
      ]
    },
    {
      "line": 166,
      "context": [
        {
          "line": 164,
          "text": "            self.ffn = SwiGLU(config)"
        },
        {
          "line": 165,
          "text": ""
        },
        {
          "line": 166,
          "text": "        def forward(self, x: torch.Tensor, mask: Optional[torch.Tensor] = None) -> torch.Tensor:"
        },
        {
          "line": 167,
          "text": "            h = x + self.attn(self.attn_norm(x), mask=mask)"
        },
        {
          "line": 168,
          "text": "            out = h + self.ffn(self.ffn_norm(h))"
        }
      ]
    },
    {
      "line": 200,
      "context": [
        {
          "line": 198,
          "text": "                nn.init.normal_(module.weight, mean=0.0, std=0.02)"
        },
        {
          "line": 199,
          "text": ""
        },
        {
          "line": 200,
          "text": "        def forward("
        },
        {
          "line": 201,
          "text": "            self,"
        },
        {
          "line": 202,
          "text": "            input_ids: torch.Tensor,"
        }
      ]
    },
    {
      "line": 203,
      "context": [
        {
          "line": 201,
          "text": "            self,"
        },
        {
          "line": 202,
          "text": "            input_ids: torch.Tensor,"
        },
        {
          "line": 203,
          "text": "            targets: Optional[torch.Tensor] = None"
        },
        {
          "line": 204,
          "text": "        ) -> Tuple[torch.Tensor, Optional[torch.Tensor]]:"
        },
        {
          "line": 205,
          "text": "            x = self.tok_embeddings(input_ids)"
        }
      ]
    },
    {
      "line": 213,
      "context": [
        {
          "line": 211,
          "text": "            logits = self.lm_head(x)"
        },
        {
          "line": 212,
          "text": ""
        },
        {
          "line": 213,
          "text": "            loss = None"
        },
        {
          "line": 214,
          "text": "            if targets is not None:"
        },
        {
          "line": 215,
          "text": "                shift_logits = logits[..., :-1, :].contiguous()"
        }
      ]
    },
    {
      "line": 214,
      "context": [
        {
          "line": 212,
          "text": ""
        },
        {
          "line": 213,
          "text": "            loss = None"
        },
        {
          "line": 214,
          "text": "            if targets is not None:"
        },
        {
          "line": 215,
          "text": "                shift_logits = logits[..., :-1, :].contiguous()"
        },
        {
          "line": 216,
          "text": "                shift_targets = targets[..., 1:].contiguous()"
        }
      ]
    },
    {
      "line": 216,
      "context": [
        {
          "line": 214,
          "text": "            if targets is not None:"
        },
        {
          "line": 215,
          "text": "                shift_logits = logits[..., :-1, :].contiguous()"
        },
        {
          "line": 216,
          "text": "                shift_targets = targets[..., 1:].contiguous()"
        },
        {
          "line": 217,
          "text": "                loss = F.cross_entropy("
        },
        {
          "line": 218,
          "text": "                    shift_logits.view(-1, self.config.vocab_size),"
        }
      ]
    },
    {
      "line": 217,
      "context": [
        {
          "line": 215,
          "text": "                shift_logits = logits[..., :-1, :].contiguous()"
        },
        {
          "line": 216,
          "text": "                shift_targets = targets[..., 1:].contiguous()"
        },
        {
          "line": 217,
          "text": "                loss = F.cross_entropy("
        },
        {
          "line": 218,
          "text": "                    shift_logits.view(-1, self.config.vocab_size),"
        },
        {
          "line": 219,
          "text": "                    shift_targets.view(-1)"
        }
      ]
    },
    {
      "line": 222,
      "context": [
        {
          "line": 220,
          "text": "                )"
        },
        {
          "line": 221,
          "text": ""
        },
        {
          "line": 222,
          "text": "            return logits, loss"
        },
        {
          "line": 223,
          "text": ""
        },
        {
          "line": 224,
          "text": "        def count_parameters(self) -> dict:"
        }
      ]
    }
  ],
  "evaluate_inference_path": [
    {
      "line": 19,
      "context": [
        {
          "line": 17,
          "text": ""
        },
        {
          "line": 18,
          "text": "def resolve_special_tokens(tokenizer: SovereignTokenizer) -> Dict[str, Optional[int]]:"
        },
        {
          "line": 19,
          "text": "    ids: Dict[str, Optional[int]] = {\"bos\": None, \"eos\": None, \"pad\": None, \"unk\": None}"
        },
        {
          "line": 20,
          "text": "    for key, attrs in ["
        },
        {
          "line": 21,
          "text": "        (\"bos\", [\"bos_id\", \"bos_token_id\", \"BOS_ID\"]),"
        }
      ]
    },
    {
      "line": 21,
      "context": [
        {
          "line": 19,
          "text": "    ids: Dict[str, Optional[int]] = {\"bos\": None, \"eos\": None, \"pad\": None, \"unk\": None}"
        },
        {
          "line": 20,
          "text": "    for key, attrs in ["
        },
        {
          "line": 21,
          "text": "        (\"bos\", [\"bos_id\", \"bos_token_id\", \"BOS_ID\"]),"
        },
        {
          "line": 22,
          "text": "        (\"eos\", [\"eos_id\", \"eos_token_id\", \"EOS_ID\"]),"
        },
        {
          "line": 23,
          "text": "        (\"pad\", [\"pad_id\", \"pad_token_id\", \"PAD_ID\"]),"
        }
      ]
    },
    {
      "line": 22,
      "context": [
        {
          "line": 20,
          "text": "    for key, attrs in ["
        },
        {
          "line": 21,
          "text": "        (\"bos\", [\"bos_id\", \"bos_token_id\", \"BOS_ID\"]),"
        },
        {
          "line": 22,
          "text": "        (\"eos\", [\"eos_id\", \"eos_token_id\", \"EOS_ID\"]),"
        },
        {
          "line": 23,
          "text": "        (\"pad\", [\"pad_id\", \"pad_token_id\", \"PAD_ID\"]),"
        },
        {
          "line": 24,
          "text": "        (\"unk\", [\"unk_id\", \"unk_token_id\", \"UNK_ID\"]),"
        }
      ]
    },
    {
      "line": 23,
      "context": [
        {
          "line": 21,
          "text": "        (\"bos\", [\"bos_id\", \"bos_token_id\", \"BOS_ID\"]),"
        },
        {
          "line": 22,
          "text": "        (\"eos\", [\"eos_id\", \"eos_token_id\", \"EOS_ID\"]),"
        },
        {
          "line": 23,
          "text": "        (\"pad\", [\"pad_id\", \"pad_token_id\", \"PAD_ID\"]),"
        },
        {
          "line": 24,
          "text": "        (\"unk\", [\"unk_id\", \"unk_token_id\", \"UNK_ID\"]),"
        },
        {
          "line": 25,
          "text": "    ]:"
        }
      ]
    },
    {
      "line": 40,
      "context": [
        {
          "line": 38,
          "text": "    if isinstance(mapping, dict):"
        },
        {
          "line": 39,
          "text": "        candidates = {"
        },
        {
          "line": 40,
          "text": "            \"bos\": [\"<BOS>\", \"[BOS]\", \"<|bos|>\", \"<s>\"],"
        },
        {
          "line": 41,
          "text": "            \"eos\": [\"<EOS>\", \"[EOS]\", \"<|eos|>\", \"</s>\"],"
        },
        {
          "line": 42,
          "text": "            \"pad\": [\"<PAD>\", \"[PAD]\", \"<|pad|>\"],"
        }
      ]
    },
    {
      "line": 41,
      "context": [
        {
          "line": 39,
          "text": "        candidates = {"
        },
        {
          "line": 40,
          "text": "            \"bos\": [\"<BOS>\", \"[BOS]\", \"<|bos|>\", \"<s>\"],"
        },
        {
          "line": 41,
          "text": "            \"eos\": [\"<EOS>\", \"[EOS]\", \"<|eos|>\", \"</s>\"],"
        },
        {
          "line": 42,
          "text": "            \"pad\": [\"<PAD>\", \"[PAD]\", \"<|pad|>\"],"
        },
        {
          "line": 43,
          "text": "            \"unk\": [\"<UNK>\", \"[UNK]\", \"<|unk|>\"],"
        }
      ]
    },
    {
      "line": 42,
      "context": [
        {
          "line": 40,
          "text": "            \"bos\": [\"<BOS>\", \"[BOS]\", \"<|bos|>\", \"<s>\"],"
        },
        {
          "line": 41,
          "text": "            \"eos\": [\"<EOS>\", \"[EOS]\", \"<|eos|>\", \"</s>\"],"
        },
        {
          "line": 42,
          "text": "            \"pad\": [\"<PAD>\", \"[PAD]\", \"<|pad|>\"],"
        },
        {
          "line": 43,
          "text": "            \"unk\": [\"<UNK>\", \"[UNK]\", \"<|unk|>\"],"
        },
        {
          "line": 44,
          "text": "        }"
        }
      ]
    },
    {
      "line": 109,
      "context": [
        {
          "line": 107,
          "text": "    issue: str,"
        },
        {
          "line": 108,
          "text": "    buggy_code: str,"
        },
        {
          "line": 109,
          "text": "    max_new_tokens: int = 64,"
        },
        {
          "line": 110,
          "text": "    decoding_mode: str = \"greedy\","
        },
        {
          "line": 111,
          "text": "    temperature: float = 1.0,"
        }
      ]
    },
    {
      "line": 118,
      "context": [
        {
          "line": 116,
          "text": ""
        },
        {
          "line": 117,
          "text": "    prompt = f\"[CODE]\\nIssue: {issue}\\nBuggy code:\\n{buggy_code}\\nFixed code:\\n\""
        },
        {
          "line": 118,
          "text": "    prompt_ids = tokenizer.encode(prompt)"
        },
        {
          "line": 119,
          "text": "    if not prompt_ids:"
        },
        {
          "line": 120,
          "text": "        raise RuntimeError(\"FAIL_CLOSED: Tokenizer returned empty token list\")"
        }
      ]
    },
    {
      "line": 122,
      "context": [
        {
          "line": 120,
          "text": "        raise RuntimeError(\"FAIL_CLOSED: Tokenizer returned empty token list\")"
        },
        {
          "line": 121,
          "text": ""
        },
        {
          "line": 122,
          "text": "    if specials[\"bos\"] is not None and (not prompt_ids or prompt_ids[0] != specials[\"bos\"]):"
        },
        {
          "line": 123,
          "text": "        prompt_ids = [specials[\"bos\"]] + prompt_ids"
        },
        {
          "line": 124,
          "text": ""
        }
      ]
    },
    {
      "line": 123,
      "context": [
        {
          "line": 121,
          "text": ""
        },
        {
          "line": 122,
          "text": "    if specials[\"bos\"] is not None and (not prompt_ids or prompt_ids[0] != specials[\"bos\"]):"
        },
        {
          "line": 123,
          "text": "        prompt_ids = [specials[\"bos\"]] + prompt_ids"
        },
        {
          "line": 124,
          "text": ""
        },
        {
          "line": 125,
          "text": "    # Reserve room for at least 1 generated token within max_seq_len"
        }
      ]
    },
    {
      "line": 131,
      "context": [
        {
          "line": 129,
          "text": ""
        },
        {
          "line": 130,
          "text": "    generated_ids: List[int] = []"
        },
        {
          "line": 131,
          "text": "    stop_reason = \"max_new_tokens\""
        },
        {
          "line": 132,
          "text": "    t0 = time.perf_counter()"
        },
        {
          "line": 133,
          "text": ""
        }
      ]
    },
    {
      "line": 135,
      "context": [
        {
          "line": 133,
          "text": ""
        },
        {
          "line": 134,
          "text": "    with torch.no_grad():"
        },
        {
          "line": 135,
          "text": "        for _ in range(max_new_tokens):"
        },
        {
          "line": 136,
          "text": "            context_ids = (prompt_ids + generated_ids)[-max_seq_len:]"
        },
        {
          "line": 137,
          "text": "            input_tensor = torch.tensor(context_ids, dtype=torch.long).unsqueeze(0)"
        }
      ]
    },
    {
      "line": 139,
      "context": [
        {
          "line": 137,
          "text": "            input_tensor = torch.tensor(context_ids, dtype=torch.long).unsqueeze(0)"
        },
        {
          "line": 138,
          "text": "            out = model(input_tensor)"
        },
        {
          "line": 139,
          "text": "            logits = out[0] if isinstance(out, (tuple, list)) else out"
        },
        {
          "line": 140,
          "text": "            next_token_logits = logits[0, -1, :]"
        },
        {
          "line": 141,
          "text": ""
        }
      ]
    },
    {
      "line": 140,
      "context": [
        {
          "line": 138,
          "text": "            out = model(input_tensor)"
        },
        {
          "line": 139,
          "text": "            logits = out[0] if isinstance(out, (tuple, list)) else out"
        },
        {
          "line": 140,
          "text": "            next_token_logits = logits[0, -1, :]"
        },
        {
          "line": 141,
          "text": ""
        },
        {
          "line": 142,
          "text": "            if specials[\"pad\"] is not None and 0 <= specials[\"pad\"] < next_token_logits.shape[-1]:"
        }
      ]
    },
    {
      "line": 142,
      "context": [
        {
          "line": 140,
          "text": "            next_token_logits = logits[0, -1, :]"
        },
        {
          "line": 141,
          "text": ""
        },
        {
          "line": 142,
          "text": "            if specials[\"pad\"] is not None and 0 <= specials[\"pad\"] < next_token_logits.shape[-1]:"
        },
        {
          "line": 143,
          "text": "                next_token_logits = next_token_logits.clone()"
        },
        {
          "line": 144,
          "text": "                next_token_logits[specials[\"pad\"]] = float(\"-inf\")"
        }
      ]
    },
    {
      "line": 144,
      "context": [
        {
          "line": 142,
          "text": "            if specials[\"pad\"] is not None and 0 <= specials[\"pad\"] < next_token_logits.shape[-1]:"
        },
        {
          "line": 143,
          "text": "                next_token_logits = next_token_logits.clone()"
        },
        {
          "line": 144,
          "text": "                next_token_logits[specials[\"pad\"]] = float(\"-inf\")"
        },
        {
          "line": 145,
          "text": ""
        },
        {
          "line": 146,
          "text": "            next_id = sample_next_token("
        }
      ]
    },
    {
      "line": 153,
      "context": [
        {
          "line": 151,
          "text": "            )"
        },
        {
          "line": 152,
          "text": ""
        },
        {
          "line": 153,
          "text": "            if specials[\"eos\"] is not None and next_id == specials[\"eos\"]:"
        },
        {
          "line": 154,
          "text": "                stop_reason = \"eos_token\""
        },
        {
          "line": 155,
          "text": "                break"
        }
      ]
    },
    {
      "line": 166,
      "context": [
        {
          "line": 164,
          "text": "    tokens_per_sec = gen_count / elapsed_s"
        },
        {
          "line": 165,
          "text": ""
        },
        {
          "line": 166,
          "text": "    decoded_generated = tokenizer.decode(generated_ids)"
        },
        {
          "line": 167,
          "text": "    decoded_full = tokenizer.decode(prompt_ids + generated_ids)"
        },
        {
          "line": 168,
          "text": ""
        }
      ]
    },
    {
      "line": 167,
      "context": [
        {
          "line": 165,
          "text": ""
        },
        {
          "line": 166,
          "text": "    decoded_generated = tokenizer.decode(generated_ids)"
        },
        {
          "line": 167,
          "text": "    decoded_full = tokenizer.decode(prompt_ids + generated_ids)"
        },
        {
          "line": 168,
          "text": ""
        },
        {
          "line": 169,
          "text": "    return {"
        }
      ]
    },
    {
      "line": 306,
      "context": [
        {
          "line": 304,
          "text": "    eval_out_path: str = \"GENERATION_EVALUATION.json\","
        },
        {
          "line": 305,
          "text": "    samples_out_path: str = \"GENERATED_SAMPLES.jsonl\","
        },
        {
          "line": 306,
          "text": "    max_new_tokens: int = 64,"
        },
        {
          "line": 307,
          "text": "    decoding_mode: str = \"greedy\","
        },
        {
          "line": 308,
          "text": "    temperature: float = 1.0,"
        }
      ]
    },
    {
      "line": 353,
      "context": [
        {
          "line": 351,
          "text": "            issue=task[\"issue\"],"
        },
        {
          "line": 352,
          "text": "            buggy_code=buggy_code,"
        },
        {
          "line": 353,
          "text": "            max_new_tokens=max_new_tokens,"
        },
        {
          "line": 354,
          "text": "            decoding_mode=decoding_mode,"
        },
        {
          "line": 355,
          "text": "            temperature=temperature,"
        }
      ]
    },
    {
      "line": 395,
      "context": [
        {
          "line": 393,
          "text": "            \"temperature\": temperature,"
        },
        {
          "line": 394,
          "text": "            \"top_p\": top_p,"
        },
        {
          "line": 395,
          "text": "            \"max_new_tokens\": max_new_tokens,"
        },
        {
          "line": 396,
          "text": "            \"prompt_token_count\": gen_info[\"prompt_token_count\"],"
        },
        {
          "line": 397,
          "text": "            \"generated_token_count\": gen_info[\"generated_token_count\"],"
        }
      ]
    },
    {
      "line": 445,
      "context": [
        {
          "line": 443,
          "text": "            \"temperature\": temperature,"
        },
        {
          "line": 444,
          "text": "            \"top_p\": top_p,"
        },
        {
          "line": 445,
          "text": "            \"max_new_tokens\": max_new_tokens,"
        },
        {
          "line": 446,
          "text": "        },"
        },
        {
          "line": 447,
          "text": "        \"total_tasks\": n,"
        }
      ]
    }
  ]
}
```

## 4. Evidence Buckets & Open Questions
- **CONFIRMED**: *(none marked confirmed without complete helper/contract verification)*
- **LIKELY**: *(none marked confirmed without complete helper/contract verification)*
- **NOT_OBSERVED**: *(none marked confirmed without complete helper/contract verification)*
- **UNKNOWN**:
  - Whether SAMPLE_CORPUS (if dynamically constructed) contains code generation examples or input/target pairs.
  - Whether every training path and the inference path use identical token ID mappings across full inputs.
  - Whether token ID 2 (EOS) is explicitly appended to training targets in all active training paths.
  - Whether logits vs. targets indexing and shift behavior match the intended contract without unintended misalignment.
  - Whether PAD masking / ignore_index excludes padding tokens in every loss calculation path.

## 5. Questions Pending Full Evidence
- **1_same_tokenizer_train_vs_inference**: UNKNOWN — requires inspecting all batch/tokenization paths and inference encode/decode paths rather than relying solely on keyword matches.
- **2_python_code_training_examples_in_dataset**: UNKNOWN / PARTIAL — syntax-only AST counts apply only when SAMPLE_CORPUS is a literal list; syntax validity alone does not prove code-generation input/target pairs.
- **3_eos_in_target**: UNKNOWN — requires confirming explicit EOS token ID (2) insertion in target construction across training paths.
- **4_double_shift_or_alignment_issue**: UNKNOWN — requires inspecting full helper definitions and target/loss contract before concluding.
- **5_first_area_to_investigate_before_fixing**: Complete source-level verification across SAMPLE_CORPUS, tokenizer call sites, EOS target insertion, alignment/shift logic, PAD masking, and inference path before editing code or training.
