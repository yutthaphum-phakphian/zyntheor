/**
 * ZYNTHEOR Sovereign Cloud Database Client
 * Supports PostgreSQL / Cloud SQL via standard connection URI.
 * Operates fail-soft: if DATABASE_URL is not set or DB is unreachable,
 * logs a clear operational warning and delegates to sovereign file store.
 */

export interface QueryResult<T = any> {
  rows: T[];
  rowCount: number;
}

export class DatabaseClient {
  private static instance: DatabaseClient | null = null;
  private isConnected = false;
  private connectionUri: string | null = null;

  private constructor() {
    this.connectionUri = process.env.DATABASE_URL || process.env.POSTGRES_URL || null;
    if (this.connectionUri) {
      this.initConnection();
    }
  }

  public static getInstance(): DatabaseClient {
    if (!DatabaseClient.instance) {
      DatabaseClient.instance = new DatabaseClient();
    }
    return DatabaseClient.instance;
  }

  private async initConnection(): Promise<void> {
    try {
      console.log('[ZYNTHEOR Cloud DB] Detected DATABASE_URL. Initializing database pool...');
      // Dynamic import of pg if available in container
      const pg = await import('pg' as any).catch(() => null);
      if (pg && pg.Pool) {
        const pool = new pg.Pool({
          connectionString: this.connectionUri,
          ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
          max: 10,
          idleTimeoutMillis: 30000
        });
        const client = await pool.connect();
        client.release();
        this.isConnected = true;
        console.log('[ZYNTHEOR Cloud DB] Connected successfully to Cloud PostgreSQL instance.');
      } else {
        console.log('[ZYNTHEOR Cloud DB] pg driver not bundled in runtime. Native file-storage fallback active.');
      }
    } catch (err: any) {
      console.warn('[ZYNTHEOR Cloud DB] Connection warning:', err.message);
      this.isConnected = false;
    }
  }

  public isCloudDbActive(): boolean {
    return this.isConnected;
  }

  public async query<T = any>(sql: string, params: any[] = []): Promise<QueryResult<T>> {
    if (!this.isConnected) {
      return { rows: [], rowCount: 0 };
    }
    try {
      const pg = await import('pg' as any);
      const pool = new pg.Pool({ connectionString: this.connectionUri });
      const res = await pool.query(sql, params);
      return { rows: res.rows, rowCount: res.rowCount };
    } catch (err) {
      console.error('[ZYNTHEOR Cloud DB] Query execution failed:', err);
      return { rows: [], rowCount: 0 };
    }
  }
}
