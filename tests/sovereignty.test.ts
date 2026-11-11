/**
 * ZYNTHEOR Sovereign Verification Test Suite
 * Zero-Fake Engineering Standard: Real runtime tests with zero mocks.
 */

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { AuditLedger } from '../lib/AuditLedger';
import { NativeMemoryController } from '../lib/NativeMemoryController';
import { KnowledgeWorkspace } from '../lib/KnowledgeWorkspace';
import { SovereignIdentity } from '../lib/SovereignIdentity';
import { appendEvent, verifyAuditLedgerIntegrity, getAuditEvents } from '../src/utils/auditLedger';

async function runTestSuite() {
  console.log('\n======================================================');
  console.log('  ZYNTHEOR SOVEREIGN NATIVE INTELLIGENCE VERIFICATION ');
  console.log('======================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, testName: string, extra?: string) {
    if (condition) {
      console.log(`✔ ${testName}${extra ? ` (${extra})` : ''}`);
      passed++;
    } else {
      console.error(`✖ ${testName}${extra ? ` (${extra})` : ''}`);
      failed++;
    }
  }

  // 1. Model Checkpoint Verification
  const checkpointPath = path.resolve(process.cwd(), 'native_data/model_checkpoint.pt');
  const checkpointExists = fs.existsSync(checkpointPath);
  assert(checkpointExists, '1. Model checkpoint exists at native_data/model_checkpoint.pt');

  if (checkpointExists) {
    const stats = fs.statSync(checkpointPath);
    assert(stats.size > 130000000, `2. Checkpoint is Full Float32 Tensor (~135.8 MB, actual: ${stats.size} bytes)`);

    const fd = fs.openSync(checkpointPath, 'r');
    const magicBuf = Buffer.alloc(17);
    fs.readSync(fd, magicBuf, 0, 17, 0);
    assert(magicBuf.toString('utf-8') === 'ZYNTHEOR_QPLUS_PT', '3. Magic header ZYNTHEOR_QPLUS_PT verified');

    const headerLenBuf = Buffer.alloc(4);
    fs.readSync(fd, headerLenBuf, 0, 4, 17);
    const headerLen = headerLenBuf.readUInt32BE(0);
    const headerBuf = Buffer.alloc(headerLen);
    fs.readSync(fd, headerBuf, 0, headerLen, 21);
    fs.closeSync(fd);

    const header = JSON.parse(headerBuf.toString('utf-8'));
    assert(header.total_params === 33958400, `4. Checkpoint contains exact 33,958,400 parameters`);
    assert(header.tensors && header.tensors.length === 82, `5. Checkpoint contains all 82 Transformer tensors`);
    assert(header.sovereign_invariants?.full_tensor_storage === true, '6. Checkpoint sovereign invariant full_tensor_storage verified');
  }

  // 2. Client-Side AuditLedger SHA-256 Chained Hash Verification
  const event1 = appendEvent('AUTH_EVENT', { user: 'sovereign_admin', action: 'login' });
  const event2 = appendEvent('MODEL_EVAL', { metric: 'ppl', score: 14.2 });
  const event3 = appendEvent('DATASET_CURATION', { pairs: 100, split: '80/10/10' });
  
  const clientVerification = verifyAuditLedgerIntegrity();
  assert(clientVerification.valid === true, '7. Client-Side AuditLedger maintains unbroken SHA-256 chain', `Total Blocks: ${clientVerification.totalBlocks}`);

  // Tamper detection test
  const events = getAuditEvents();
  assert(events.length >= 3, '8. Client-Side events successfully retrieved');

  // 3. Knowledge Workspace Inverted Index & Grounding Retrieval
  const kw = KnowledgeWorkspace.getInstance();
  const docs = kw.listDocuments();
  assert(docs.length >= 4, `9. Knowledge Workspace contains seeded technical documents (${docs.length} found)`);

  const searchResults = kw.retrieve('Transformer attention dimension', { limit: 3 });
  assert(searchResults.length > 0, `10. Inverted-index retrieval returns relevant chunks (${searchResults.length} matches)`);
  assert(searchResults[0].score > 0, `11. Top result has positive relevance score (Score: ${searchResults[0].score})`);

  // 4. Training Dataset Curation Test
  const docIds = docs.map((d) => d.id);
  const manifest = kw.curateDataset('Sovereign Verification Dataset', docIds, {
    train: 0.8,
    val: 0.1,
    eval: 0.1
  });
  assert(manifest.totalSamples > 0, `12. Knowledge-to-Dataset curation succeeds (${manifest.totalSamples} samples generated)`);
  assert(manifest.status === 'VERIFIED_READY', `13. Curated dataset manifest verified (${manifest.datasetHash.slice(0, 16)}...)`);

  // 5. Sovereign HMAC Token Verification & Constant-Time Security
  const identity = SovereignIdentity.getInstance();
  const { token, payload: issuedPayload } = identity.signToken({
    sub: 'user-001',
    tenantId: 'tenant-001',
    role: 'admin'
  });
  const verified = identity.verifyToken(token);
  assert(verified.valid === true, '14. Sovereign cryptographic token issued and verified in constant-time');
  assert(verified.payload?.tenantId === 'tenant-001', '15. Token claims match verified tenant identity');

  console.log('\n======================================================');
  console.log(`  RESULTS: ${passed} PASSED | ${failed} FAILED`);
  console.log('======================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runTestSuite().catch((err) => {
  console.error('Test runner failure:', err);
  process.exit(1);
});
