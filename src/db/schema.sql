-- ============================================================================
-- ZYNTHEOR Q+ Sovereign Cloud Database Schema (PostgreSQL / Cloud SQL)
-- 100% Online Sovereign Cloud Architecture
-- ============================================================================

-- 1. Tenants & Access Control
CREATE TABLE IF NOT EXISTS tenants (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    tier VARCHAR(32) NOT NULL DEFAULT 'tier_pro',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    config JSONB DEFAULT '{}'::jsonb
);

-- 2. Audit Ledger (Cryptographic SHA-256 Chained Blocks)
CREATE TABLE IF NOT EXISTS audit_ledger (
    id BIGSERIAL PRIMARY KEY,
    block_index BIGINT NOT NULL UNIQUE,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    prev_hash CHAR(64) NOT NULL,
    role VARCHAR(32) NOT NULL,
    action VARCHAR(128) NOT NULL,
    payload_digest CHAR(64) NOT NULL,
    payload JSONB NOT NULL,
    entry_hash CHAR(64) NOT NULL UNIQUE,
    tenant_id VARCHAR(64) DEFAULT 'tenant_default',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_audit_ledger_timestamp ON audit_ledger (timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_audit_ledger_role ON audit_ledger (role);
CREATE INDEX IF NOT EXISTS idx_audit_ledger_entry_hash ON audit_ledger (entry_hash);

-- 3. Knowledge Documents
CREATE TABLE IF NOT EXISTS knowledge_documents (
    id VARCHAR(64) PRIMARY KEY,
    title VARCHAR(512) NOT NULL,
    collection VARCHAR(128) NOT NULL DEFAULT 'General',
    content TEXT NOT NULL,
    clean_text TEXT NOT NULL,
    provenance VARCHAR(255) NOT NULL DEFAULT 'Verified Human Technical Corpus',
    format VARCHAR(32) NOT NULL DEFAULT 'text',
    metadata JSONB DEFAULT '{}'::jsonb,
    is_quarantined BOOLEAN DEFAULT FALSE,
    tenant_id VARCHAR(64) DEFAULT 'tenant_default',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_knowledge_docs_collection ON knowledge_documents (collection);
CREATE INDEX IF NOT EXISTS idx_knowledge_docs_tenant ON knowledge_documents (tenant_id);

-- 4. Knowledge Chunks (Inverted Index / Semantic Vector ground)
CREATE TABLE IF NOT EXISTS knowledge_chunks (
    id VARCHAR(96) PRIMARY KEY,
    document_id VARCHAR(64) NOT NULL REFERENCES knowledge_documents(id) ON DELETE CASCADE,
    chunk_index INT NOT NULL,
    content TEXT NOT NULL,
    word_count INT NOT NULL,
    tokens_count INT DEFAULT 0,
    embedding REAL[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_chunks_doc_id ON knowledge_chunks (document_id);

-- 5. Episodic Memory Store
CREATE TABLE IF NOT EXISTS episodic_memory (
    id VARCHAR(64) PRIMARY KEY,
    session_id VARCHAR(64) NOT NULL,
    tenant_id VARCHAR(64) DEFAULT 'tenant_default',
    role VARCHAR(32) NOT NULL,
    content TEXT NOT NULL,
    tags TEXT[] DEFAULT '{}',
    importance REAL DEFAULT 1.0,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_memory_session ON episodic_memory (session_id);
CREATE INDEX IF NOT EXISTS idx_memory_tenant ON episodic_memory (tenant_id);

-- 6. Multi-Run Autonomous Executions
CREATE TABLE IF NOT EXISTS multi_run_executions (
    id VARCHAR(64) PRIMARY KEY,
    task_id VARCHAR(64) NOT NULL,
    goal TEXT NOT NULL,
    seed INT NOT NULL,
    run_index INT NOT NULL,
    status VARCHAR(32) NOT NULL, -- 'SUCCESS', 'FAILED', 'REJECTED'
    plan TEXT NOT NULL,
    final_code TEXT NOT NULL,
    exit_code INT DEFAULT 0,
    duration_ms INT NOT NULL,
    retry_count INT DEFAULT 0,
    test_stdout TEXT,
    test_stderr TEXT,
    divergence_score REAL DEFAULT 0.0,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_multi_run_goal ON multi_run_executions (goal);
CREATE INDEX IF NOT EXISTS idx_multi_run_task ON multi_run_executions (task_id);
