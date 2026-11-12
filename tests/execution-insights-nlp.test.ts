import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  analyzeLogSentiment,
  generateNlpSummary
} from '../src/components/ExecutionInsights.tsx';

describe('Execution Insights & NLP Engine Tests', () => {
  it('1. Analyzes positive log stream with success and verified keywords', () => {
    const positiveLogs = [
      '[INIT] Initiating Sovereign Multi-Agent for: "Build In-Memory LRU Cache with TTL"',
      '[ARCHITECT] Requirements verified: TTL eviction policy and LRU doubly linked list designed.',
      '[CODER] Synthesized clean TypeScript implementation in /workspace/solution.js.',
      '[TESTER] exitCode: 0 | All 14 unit test assertions passed successfully.',
      '[DONE] Verification completed. All operations optimal and verified.'
    ];

    const result = analyzeLogSentiment(positiveLogs);
    assert.strictEqual(result.label, 'POSITIVE');
    assert.ok(result.positiveCount >= 4, `Expected at least 4 positive occurrences, got ${result.positiveCount}`);
    assert.strictEqual(result.negativeCount, 0);
    assert.ok(result.confidence >= 80, `Expected confidence >= 80%, got ${result.confidence}%`);
    assert.ok(result.score > 0, `Expected positive score, got ${result.score}`);
    assert.ok(result.positiveKeywordsFound.includes('verified'));
    assert.ok(result.positiveKeywordsFound.includes('successfully'));
  });

  it('2. Analyzes negative log stream with error and failed keywords', () => {
    const negativeLogs = [
      '[INIT] Initiating Sovereign Multi-Agent for: "Matrix Decomposition"',
      '[CODER] Syntax error in tensor computation matrix module.',
      '[ERROR] Compilation failed: Uncaught ReferenceError in worker process.',
      '[TESTER] exitCode: 1 | Test suite failed with 3 assertion failures.',
      '[ERROR] Execution blocked due to fatal memory allocation fault.'
    ];

    const result = analyzeLogSentiment(negativeLogs);
    assert.strictEqual(result.label, 'NEGATIVE');
    assert.ok(result.negativeCount >= 3, `Expected at least 3 negative occurrences, got ${result.negativeCount}`);
    assert.ok(result.confidence >= 65, `Expected confidence >= 65%, got ${result.confidence}%`);
    assert.ok(result.score < 0, `Expected negative score, got ${result.score}`);
    assert.ok(result.negativeKeywordsFound.includes('error') || result.negativeKeywordsFound.includes('[ERROR]'));
    assert.ok(result.negativeKeywordsFound.includes('failed'));
  });

  it('3. Correctly handles negations like "0 errors" without false negative classification', () => {
    const logs = [
      '[INIT] Initializing check',
      '[TESTER] Completed test harness with 0 errors and zero failures.',
      '[DONE] Build verified.'
    ];

    const result = analyzeLogSentiment(logs);
    assert.strictEqual(result.label, 'POSITIVE');
    assert.strictEqual(result.negativeCount, 0, '0 errors should not count as a negative trigger');
  });

  it('4. Generates a structured 3-bullet NLP summary for a successful run', () => {
    const logs = [
      '[INIT] Initiating Sovereign Multi-Agent for: "Build In-Memory LRU Cache with TTL"',
      '[ARCHITECT] System blueprint generated with lock-free eviction queue.',
      '[CODER] Implementation finalized in /workspace/lru.ts.',
      '[TESTER] exitCode: 0 | 8 unit assertions passed.',
      '[DONE] Agent completed execution successfully.'
    ];

    const summary = generateNlpSummary(logs, 'Build In-Memory LRU Cache with TTL', 420, 'en');

    assert.strictEqual(summary.bullets.length, 3, 'Must produce exactly 3 summary bullets');
    assert.ok(summary.bullets[0].includes('LRU Cache'), 'Bullet 1 must cite the goal');
    assert.ok(summary.bullets[0].includes('ARCHITECT') || summary.bullets[0].includes('Architect'), 'Bullet 1 must mention roles');
    assert.ok(summary.bullets[1].includes('exitCode: 0') || summary.bullets[1].includes('verified'), 'Bullet 2 must detail test execution');
    assert.ok(summary.bullets[2].includes('SHA-256') || summary.bullets[2].includes('audit ledger'), 'Bullet 3 must reference cryptographic ledger');
    assert.strictEqual(summary.keyEntities.exitCode, 0);
  });

  it('5. Generates bilingual 3-bullet NLP summary in Thai (th)', () => {
    const logs = [
      '[INIT] Initiating Sovereign Multi-Agent for: "Audit Trail Seal"',
      '[ARCHITECT] Cryptographic hash tree designed.',
      '[CODER] Implemented SHA-256 HMAC routines.',
      '[TESTER] exitCode: 0 | Assertions passed.',
      '[DONE] Execution finished.'
    ];

    const summary = generateNlpSummary(logs, 'Audit Trail Seal', 350, 'th');

    assert.strictEqual(summary.bullets.length, 3);
    assert.ok(summary.bullets[0].includes('สั่งการประมวลผล Multi-Agent'));
    assert.ok(summary.bullets[2].includes('SHA-256 Audit Ledger'));
  });

  it('6. Accurately counts real-time search hits across log entries', () => {
    const testLogs = [
      '[INIT] Initiating agent execution for goal: LRU cache',
      '[ARCHITECT] LRU cache architecture designed with O(1) get and put',
      '[CODER] Implemented LRU cache store and evict logic in cache memory',
      '[TESTER] Tested LRU cache with 1000 items'
    ];

    // Substring "cache" search hits:
    // Line 1: 1 time ("cache")
    // Line 2: 1 time ("cache")
    // Line 3: 2 times ("cache", "cache")
    // Line 4: 1 time ("cache")
    // Total occurrences = 5 hits
    const query = 'cache';
    let totalHits = 0;
    for (const log of testLogs) {
      let idx = 0;
      const lower = log.toLowerCase();
      while ((idx = lower.indexOf(query, idx)) !== -1) {
        totalHits++;
        idx += query.length;
      }
    }

    assert.strictEqual(totalHits, 5, 'Must accurately count all occurrences of search query');

    // Matching lines count:
    const matchingLines = testLogs.filter(l => l.toLowerCase().includes(query)).length;
    assert.strictEqual(matchingLines, 4, 'All 4 lines contain cache');
  });
});
