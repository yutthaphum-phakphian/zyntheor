import { useState, useEffect, useCallback } from 'react';

export interface AuditIntegrityState {
  rollingHash: string;
  lastLedgerHash: string | null;
  isTampered: boolean;
  setIsTampered: (val: boolean) => void;
  reconcileNow: () => Promise<void>;
}

export function useAuditIntegrity(quickLogs: string[], expectedHash: string | null = null): AuditIntegrityState {
  const [rollingHash, setRollingHash] = useState<string>('');
  const [lastLedgerHash, setLastLedgerHash] = useState<string | null>(expectedHash);
  const [isTampered, setIsTampered] = useState<boolean>(false);

  const computeRollingHash = useCallback(async (logs: string[]) => {
    if (typeof window === 'undefined' || !window.crypto?.subtle) return '';
    const payload = logs.join('\n');
    const encoded = new TextEncoder().encode(payload);
    const digest = await window.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }, []);

  const reconcileNow = useCallback(async () => {
    const hash = await computeRollingHash(quickLogs);
    setRollingHash(hash);
    if (lastLedgerHash && hash && hash !== lastLedgerHash && quickLogs.length > 0) {
      setIsTampered(true);
    }
  }, [quickLogs, lastLedgerHash, computeRollingHash]);

  useEffect(() => {
    let cancelled = false;
    computeRollingHash(quickLogs).then((hash) => {
      if (!cancelled) {
        setRollingHash(hash);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [quickLogs, computeRollingHash]);

  useEffect(() => {
    if (expectedHash) {
      setLastLedgerHash(expectedHash);
    }
  }, [expectedHash]);

  return {
    rollingHash,
    lastLedgerHash,
    isTampered,
    setIsTampered,
    reconcileNow,
  };
}
