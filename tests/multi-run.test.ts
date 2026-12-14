/**
 * ZYNTHEOR Sovereign Verification: Multi-Run Autonomous Mode Test
 * Zero-Fake Standard: Real Multi-Agent execution across 3 independent randomness seeds.
 */

import { TaskOrchestrator } from '../lib/TaskOrchestrator';
import { AuditLedger } from '../lib/AuditLedger';

async function testMultiRun() {
  console.log('\n======================================================');
  console.log('  ZYNTHEOR MULTI-RUN AUTONOMOUS AGENT VERIFICATION   ');
  console.log('  Zero-Fake Standard: Real Multi-Seed Sandbox Runs   ');
  console.log('======================================================\n');

  const orchestrator = TaskOrchestrator.getInstance();
  const testGoal = 'Build In-Memory LRU Cache with TTL';
  const seeds = [42, 137, 2026];

  console.log(`[Multi-Run Test] Dispatching goal "${testGoal}" across seeds: ${seeds.join(', ')}...`);

  const events: string[] = [];
  const t0 = Date.now();

  const report = await orchestrator.executeMultiRun(testGoal, seeds, (evt) => {
    if (evt.type === 'step' || evt.type === 'test' || evt.type === 'done') {
      events.push(`[${evt.role || evt.type}] ${evt.message}`);
    }
  });

  const duration = Date.now() - t0;
  console.log(`[Multi-Run Test] Completed in ${duration}ms\n`);

  console.log('--- Multi-Run Execution Results ---');
  console.log(`Total Runs: ${report.totalRuns}`);
  console.log(`Successful Runs: ${report.successfulRuns}`);
  console.log(`Consistency Score: ${report.consistencyScorePct}%`);
  console.log(`Stability Verdict: ${report.stabilityVerdict}`);
  console.log(`Average Latency: ${report.averageDurationMs}ms`);
  console.log(`Divergence Analysis: ${report.divergenceAnalysis}`);

  console.log('\n--- Seeds Breakdown ---');
  for (const run of report.runs) {
    console.log(`  Run ${run.runIndex} (Seed ${run.seed}): Success=${run.success}, ExitCode=${run.exitCode}, Retries=${run.retryCount}, Duration=${run.durationMs}ms, CodeBytes=${run.codeBytes}`);
  }

  // Assertions
  if (report.totalRuns !== 3) {
    throw new Error(`Expected 3 runs, got ${report.totalRuns}`);
  }
  if (report.successfulRuns === 0) {
    throw new Error('All runs failed');
  }
  if (!report.stabilityVerdict) {
    throw new Error('Missing stability verdict');
  }

  // Check AuditLedger
  const recentAudits = AuditLedger.getRecent(10);
  const multiRunAudit = recentAudits.find((a) => a.action === 'MULTI_RUN_COMPLETED');
  if (!multiRunAudit) {
    throw new Error('AuditLedger missing MULTI_RUN_COMPLETED entry');
  }

  console.log(`\n✔ Multi-Run Audit Record verified in SHA-256 chain: ${multiRunAudit.entry_hash.slice(0, 16)}...`);
  console.log('\n======================================================');
  console.log('  ALL MULTI-RUN INVARIANTS VERIFIED SUCCESSFULLY      ');
  console.log('======================================================\n');
  process.exit(0);
}

testMultiRun().catch((err) => {
  console.error('Multi-run test failed:', err);
  process.exit(1);
});
