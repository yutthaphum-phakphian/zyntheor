# ZYNTHEOR — Model Repetition Collapse Investigation

## 1. Vocabulary Resolution for Token IDs 3425 & 3486
- Token `3425`: `{'id': 3425, 'entry': '<tok_3425>', 'source_attr': 'id_to_token'}`
- Token `3486`: `{'id': 3486, 'entry': '<tok_3486>', 'source_attr': 'id_to_token'}`

## 2. Step-by-Step Top-10 Logits, Probabilities & Entropy
Full step-by-step top-10 logits, probabilities, and Shannon entropy (in nats) for all steps are saved in `TOKEN_DISTRIBUTION_ANALYSIS.json`.
### Task `bug_001` (`None`)
- Generated tokens: `64`, count(3425)=`9`, count(3486)=`55`, unique_tokens=`2`
- Mean entropy: `4.864018` nats
- Transition counts: `[{'from_token': 3486, 'to_token': 3486, 'count': 48}, {'from_token': 3425, 'to_token': 3486, 'count': 7}, {'from_token': 3486, 'to_token': 3425, 'count': 6}, {'from_token': 3425, 'to_token': 3425, 'count': 2}, {'from_token': 23, 'to_token': 3425, 'count': 1}]`
- Step 1 top-3: `[{'rank': 1, 'token_id': 3425, 'logit': 5.821991, 'prob': 0.08509944}, {'rank': 2, 'token_id': 3486, 'logit': 5.656157, 'prob': 0.07209506}, {'rank': 3, 'token_id': 3022, 'logit': 5.576126, 'prob': 0.06655007}]`
- Last step (`64`) top-3: `[{'rank': 1, 'token_id': 3486, 'logit': 6.244746, 'prob': 0.08731657}, {'rank': 2, 'token_id': 3022, 'logit': 6.115849, 'prob': 0.07675685}, {'rank': 3, 'token_id': 3425, 'logit': 6.037602, 'prob': 0.07097988}]`

### Task `bug_002` (`None`)
- Generated tokens: `64`, count(3425)=`14`, count(3486)=`50`, unique_tokens=`2`
- Mean entropy: `4.935028` nats
- Transition counts: `[{'from_token': 3486, 'to_token': 3486, 'count': 38}, {'from_token': 3425, 'to_token': 3486, 'count': 12}, {'from_token': 3486, 'to_token': 3425, 'count': 11}, {'from_token': 3425, 'to_token': 3425, 'count': 2}, {'from_token': 23, 'to_token': 3425, 'count': 1}]`
- Step 1 top-3: `[{'rank': 1, 'token_id': 3425, 'logit': 5.908923, 'prob': 0.08651455}, {'rank': 2, 'token_id': 3486, 'logit': 5.774297, 'prob': 0.07561743}, {'rank': 3, 'token_id': 3022, 'logit': 5.733251, 'prob': 0.07257643}]`
- Last step (`64`) top-3: `[{'rank': 1, 'token_id': 3486, 'logit': 6.157653, 'prob': 0.08483763}, {'rank': 2, 'token_id': 3425, 'logit': 6.064607, 'prob': 0.07729996}, {'rank': 3, 'token_id': 3022, 'logit': 5.995902, 'prob': 0.07216737}]`

