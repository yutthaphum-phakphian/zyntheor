import assert from 'assert';
import { KnowledgeWorkspace, parseBinaryDocument, MAX_BINARY_FILE_BYTES } from '../lib/KnowledgeWorkspace';

async function runKnowledgeE2ETests() {
  console.log('======================================================');
  console.log('  ZYNTHEOR KNOWLEDGE WORKSPACE E2E VERIFICATION       ');
  console.log('======================================================');

  let passed = 0;
  let failed = 0;

  const test = async (name: string, fn: () => Promise<void> | void) => {
    try {
      await fn();
      console.log(`✔ ${name}`);
      passed++;
    } catch (err: any) {
      console.error(`✖ ${name}: ${err.message}`);
      failed++;
    }
  };

  await test('1. Rejects empty/malformed binary buffer', async () => {
    let threw = false;
    try {
      await parseBinaryDocument(Buffer.alloc(0), 'pdf', 'empty.pdf');
    } catch {
      threw = true;
    }
    assert.strictEqual(threw, true, 'Expected empty buffer to throw');
  });

  await test('2. Rejects oversized binary buffer (> 15 MB)', async () => {
    const oversized = Buffer.alloc(MAX_BINARY_FILE_BYTES + 1);
    let threw = false;
    try {
      await parseBinaryDocument(oversized, 'pdf', 'oversized.pdf');
    } catch {
      threw = true;
    }
    assert.strictEqual(threw, true, 'Expected oversized buffer to throw');
  });

  await test('3. KnowledgeWorkspace ingest -> retrieve -> grounded citation', () => {
    const kw = KnowledgeWorkspace.getInstance();
    const uniqueToken = `ZYNTHEOR_E2E_TOKEN_${Date.now()}`;
    const doc = kw.createDocument({
      title: `E2E Test Document ${uniqueToken}`,
      content: `Sovereign intelligence requires verifiable provenance. ${uniqueToken} is anchored in native_data.`,
      collection: 'e2e_verification',
      tags: ['e2e', 'citation'],
      format: 'markdown',
      source: 'automated_e2e',
      provenance: 'VERIFIED_HUMAN',
    });
    assert.ok(doc.id, 'Document ID should be generated');
    const results = kw.retrieve(uniqueToken, { limit: 5 });
    assert.ok(results.length >= 1, 'Retrieval should return at least 1 matching chunk');
    assert.strictEqual(results[0].documentId, doc.id, 'Top citation must match ingested document ID');
    kw.deleteDocument(doc.id);
  });

  console.log('======================================================');
  console.log(`  RESULTS: ${passed} PASSED | ${failed} FAILED`);
  console.log('======================================================');
  if (failed > 0) process.exit(1);
}

runKnowledgeE2ETests();
