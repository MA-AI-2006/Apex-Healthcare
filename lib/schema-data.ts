/**
 * Certis Production-Ready PostgreSQL Schema with Row-Level Security (RLS)
 * Designed for Zero-Trust Multi-Tenant SaaS Healthcare Architecture
 */

export interface SchemaTable {
  id: string;
  name: string;
  description: string;
  columnsCount: number;
  hasRLS: boolean;
  sql: string;
  rlsPoliciesSql: string;
  columns: { name: string; type: string; constraints: string; description: string }[];
}

export const POSTGRES_SCHEMA_TABLES: SchemaTable[] = [
  {
    id: 'tenants',
    name: 'tenants',
    description: 'Isolated clinic boundaries for multi-tenant SaaS architecture. Stores encryption references and HIPAA compliance settings.',
    columnsCount: 8,
    hasRLS: true,
    sql: `-- ==========================================
-- TABLE: tenants (Multi-Tenant Clinic Isolation)
-- ==========================================
CREATE TABLE IF NOT EXISTS tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_code VARCHAR(64) UNIQUE NOT NULL,
    clinic_name VARCHAR(255) NOT NULL,
    domain VARCHAR(255) UNIQUE,
    kms_key_arn VARCHAR(512) NOT NULL, -- AWS KMS / GCP KMS Key ARN for client-side field encryption
    hipaa_compliance_status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE_BAA',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tenants_code ON tenants(tenant_code);
CREATE INDEX idx_tenants_active ON tenants(is_active);`,
    rlsPoliciesSql: `-- Enable Row-Level Security on tenants
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;

-- Super Admins can manage all tenants; Users can only view their own tenant metadata
CREATE POLICY tenant_isolation_select_policy ON tenants
    FOR SELECT
    USING (
        id = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid
        OR current_setting('app.current_user_role', true) = 'SUPER_ADMIN'
    );`,
    columns: [
      { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY', description: 'Unique Tenant ID' },
      { name: 'tenant_code', type: 'VARCHAR(64)', constraints: 'UNIQUE, NOT NULL', description: 'Human-readable clinic code (e.g., METRO-HEALTH)' },
      { name: 'clinic_name', type: 'VARCHAR(255)', constraints: 'NOT NULL', description: 'Legal entity name of clinic or hospital' },
      { name: 'domain', type: 'VARCHAR(255)', constraints: 'UNIQUE', description: 'Isolated tenant custom domain / subdomain' },
      { name: 'kms_key_arn', type: 'VARCHAR(512)', constraints: 'NOT NULL', description: 'Key Management Service ARN for envelope encryption' },
      { name: 'hipaa_compliance_status', type: 'VARCHAR(32)', constraints: 'DEFAULT ACTIVE_BAA', description: 'Business Associate Agreement & Audit Status' },
      { name: 'is_active', type: 'BOOLEAN', constraints: 'DEFAULT TRUE', description: 'Account status flag' },
      { name: 'created_at', type: 'TIMESTAMPTZ', constraints: 'DEFAULT CURRENT_TIMESTAMP', description: 'Creation timestamp' },
    ],
  },
  {
    id: 'users',
    name: 'users',
    description: 'Multi-tenant User & Identity management supporting fine-grained Role-Based Access Control (RBAC).',
    columnsCount: 11,
    hasRLS: true,
    sql: `-- ==========================================
-- TABLE: users (Multi-Tenant Users & RBAC)
-- ==========================================
CREATE TYPE user_role AS ENUM (
    'SUPER_ADMIN', 
    'CLINIC_ADMIN', 
    'PHYSICIAN', 
    'LAB_TECHNICIAN', 
    'PATIENT', 
    'AUDITOR'
);

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL,
    phone_e164 VARCHAR(32) NOT NULL, -- E.164 format for Vapi/Retell AI automated voice calls
    encrypted_pii_payload BYTEA NOT NULL, -- AES-256-GCM encrypted Name, DOB, SSN/MRN
    role user_role NOT NULL DEFAULT 'PATIENT',
    mfa_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    last_login_at TIMESTAMPTZ,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_tenant_email UNIQUE (tenant_id, email)
);

CREATE INDEX idx_users_tenant_id ON users(tenant_id);
CREATE INDEX idx_users_phone ON users(phone_e164);
CREATE INDEX idx_users_role ON users(role);`,
    rlsPoliciesSql: `-- Enable Row-Level Security on users
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only see records belonging to their tenant
CREATE POLICY user_tenant_isolation_policy ON users
    FOR ALL
    USING (
        tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid
    );

-- Policy: Patients can only view their own record within their tenant
CREATE POLICY patient_self_access_policy ON users
    FOR SELECT
    USING (
        tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid
        AND (
            id = NULLIF(current_setting('app.current_user_id', true), '')::uuid
            OR current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'CLINIC_ADMIN', 'PHYSICIAN', 'AUDITOR')
        )
    );`,
    columns: [
      { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY', description: 'Unique User ID' },
      { name: 'tenant_id', type: 'UUID', constraints: 'FOREIGN KEY (tenants.id)', description: 'Mandatory tenant isolation key' },
      { name: 'email', type: 'VARCHAR(255)', constraints: 'NOT NULL', description: 'User login email (Unique per tenant)' },
      { name: 'phone_e164', type: 'VARCHAR(32)', constraints: 'NOT NULL', description: 'E.164 phone number for AI voice outreach' },
      { name: 'encrypted_pii_payload', type: 'BYTEA', constraints: 'NOT NULL', description: 'KMS-envelope encrypted personal details' },
      { name: 'role', type: 'user_role ENUM', constraints: 'NOT NULL', description: 'SUPER_ADMIN | PHYSICIAN | PATIENT | etc.' },
      { name: 'mfa_enabled', type: 'BOOLEAN', constraints: 'DEFAULT TRUE', description: 'Mandatory HIPAA Multi-Factor Auth flag' },
      { name: 'last_login_at', type: 'TIMESTAMPTZ', constraints: 'NULLABLE', description: 'Last session login timestamp' },
    ],
  },
  {
    id: 'medical_records',
    name: 'medical_records',
    description: 'Medical laboratory & diagnostic report metadata, linking encrypted storage references to cryptographic hashes.',
    columnsCount: 11,
    hasRLS: true,
    sql: `-- ==========================================
-- TABLE: medical_records (Diagnostic Vault Records)
-- ==========================================
CREATE TYPE record_category AS ENUM (
    'LAB_REPORT', 
    'GENOMIC_PANEL', 
    'IMAGING_DICOM', 
    'PRESCRIPTION', 
    'VITAL_SIGNS'
);

CREATE TABLE IF NOT EXISTS medical_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    patient_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    physician_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    category record_category NOT NULL DEFAULT 'LAB_REPORT',
    specimen_identifier VARCHAR(128) NOT NULL,
    encrypted_blob_uri VARCHAR(1024) NOT NULL, -- S3/GCS Encrypted Object URI
    record_sha256_hash CHAR(64) NOT NULL, -- Direct SHA-256 hash of original unencrypted payload
    is_tamper_flagged BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_med_records_tenant ON medical_records(tenant_id);
CREATE INDEX idx_med_records_patient ON medical_records(patient_id);
CREATE INDEX idx_med_records_hash ON medical_records(record_sha256_hash);`,
    rlsPoliciesSql: `-- Enable Row-Level Security on medical_records
ALTER TABLE medical_records ENABLE ROW LEVEL SECURITY;

-- Strict Tenant Boundary + Role Access Control
CREATE POLICY medical_records_isolation_policy ON medical_records
    FOR ALL
    USING (
        tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid
        AND (
            patient_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid
            OR current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'CLINIC_ADMIN', 'PHYSICIAN', 'LAB_TECHNICIAN', 'AUDITOR')
        )
    );`,
    columns: [
      { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY', description: 'Unique Medical Record ID' },
      { name: 'tenant_id', type: 'UUID', constraints: 'FOREIGN KEY', description: 'Clinic tenant partition' },
      { name: 'patient_id', type: 'UUID', constraints: 'FOREIGN KEY', description: 'Associated Patient ID' },
      { name: 'physician_id', type: 'UUID', constraints: 'FOREIGN KEY', description: 'Ordering or Reviewing Physician' },
      { name: 'category', type: 'record_category ENUM', constraints: 'NOT NULL', description: 'LAB_REPORT, GENOMIC, IMAGING, etc.' },
      { name: 'encrypted_blob_uri', type: 'VARCHAR(1024)', constraints: 'NOT NULL', description: 'Secure Cloud Object Storage URI' },
      { name: 'record_sha256_hash', type: 'CHAR(64)', constraints: 'NOT NULL', description: '64-character hex SHA-256 fingerprint' },
      { name: 'is_tamper_flagged', type: 'BOOLEAN', constraints: 'DEFAULT FALSE', description: 'Automated cryptographic breach indicator' },
    ],
  },
  {
    id: 'cryptographic_hashes',
    name: 'cryptographic_hashes',
    description: 'Immutable Cryptographic Verification Ledger storing SHA-256, HMAC, Merkle roots, and block height anchors.',
    columnsCount: 11,
    hasRLS: true,
    sql: `-- ==========================================
-- TABLE: cryptographic_hashes (Anti-Tampering Ledger)
-- ==========================================
CREATE TABLE IF NOT EXISTS cryptographic_hashes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    record_id UUID NOT NULL REFERENCES medical_records(id) ON DELETE CASCADE,
    sha256_hash CHAR(64) NOT NULL,
    hmac_signature VARCHAR(128) NOT NULL, -- HMAC-SHA256 signature using Tenant KMS secret
    merkle_root_hash CHAR(64) NOT NULL, -- Batch Merkle Tree Root
    ledger_block_height BIGINT NOT NULL, -- Immutable Sequence Index
    ledger_transaction_id VARCHAR(255) NOT NULL, -- Blockchain / QLDB Anchor Tx Hash
    signature_algorithm VARCHAR(32) NOT NULL DEFAULT 'HMAC-SHA256',
    verified_status VARCHAR(32) NOT NULL DEFAULT 'VERIFIED',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_record_hash UNIQUE (record_id, sha256_hash)
);

CREATE INDEX idx_hashes_tenant ON cryptographic_hashes(tenant_id);
CREATE INDEX idx_hashes_sha256 ON cryptographic_hashes(sha256_hash);
CREATE INDEX idx_hashes_block ON cryptographic_hashes(ledger_block_height);`,
    rlsPoliciesSql: `-- Enable Row-Level Security on cryptographic_hashes
ALTER TABLE cryptographic_hashes ENABLE ROW LEVEL SECURITY;

-- Read-only for tenant members; inserts strictly reserved for System Vault Service
CREATE POLICY cryptographic_hashes_select_policy ON cryptographic_hashes
    FOR SELECT
    USING (
        tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid
    );

CREATE POLICY cryptographic_hashes_insert_policy ON cryptographic_hashes
    FOR INSERT
    WITH CHECK (
        current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'SYSTEM_VAULT_SERVICE')
    );`,
    columns: [
      { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY', description: 'Ledger Entry ID' },
      { name: 'tenant_id', type: 'UUID', constraints: 'FOREIGN KEY', description: 'Tenant isolation key' },
      { name: 'record_id', type: 'UUID', constraints: 'FOREIGN KEY', description: 'Referenced Medical Record ID' },
      { name: 'sha256_hash', type: 'CHAR(64)', constraints: 'NOT NULL', description: 'Primary SHA-256 fingerprint' },
      { name: 'hmac_signature', type: 'VARCHAR(128)', constraints: 'NOT NULL', description: 'Tenant-keyed HMAC-SHA256 token' },
      { name: 'merkle_root_hash', type: 'CHAR(64)', constraints: 'NOT NULL', description: 'Batch Merkle tree root hash' },
      { name: 'ledger_block_height', type: 'BIGINT', constraints: 'NOT NULL', description: 'Monotonic ledger block index' },
      { name: 'ledger_transaction_id', type: 'VARCHAR(255)', constraints: 'NOT NULL', description: 'External immutable ledger tx ID' },
    ],
  },
  {
    id: 'voice_appointments',
    name: 'voice_appointments',
    description: 'Proactive AI Voice Scheduling, automated outreach session tracking, and patient adherence logs.',
    columnsCount: 12,
    hasRLS: true,
    sql: `-- ==========================================
-- TABLE: voice_appointments (Proactive Voice Engine)
-- ==========================================
CREATE TYPE call_status AS ENUM (
    'SCHEDULED', 
    'IN_PROGRESS', 
    'COMPLETED', 
    'FAILED', 
    'RESCHEDULE_REQUESTED', 
    'PATIENT_UNREACHABLE'
);

CREATE TYPE adherence_state AS ENUM (
    'PENDING_OUTREACH', 
    'COMPLIANT', 
    'NON_COMPLIANT', 
    'PARTIAL_ADHERENCE', 
    'PROVIDER_ESCALATION_REQUIRED'
);

CREATE TABLE IF NOT EXISTS voice_appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    patient_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    physician_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    vapi_session_id VARCHAR(255) UNIQUE, -- Vapi / Retell AI Session Call ID
    scheduled_call_time TIMESTAMPTZ NOT NULL,
    call_status call_status NOT NULL DEFAULT 'SCHEDULED',
    adherence_state adherence_state NOT NULL DEFAULT 'PENDING_OUTREACH',
    outreach_prompt_type VARCHAR(128) NOT NULL, -- e.g., 'POST_LAB_FOLLOWUP', 'DIABETIC_MED_CHECK'
    call_summary TEXT, -- Automated AI summary of patient conversation
    patient_sentiment VARCHAR(64), -- e.g. 'POSITIVE', 'ANXIOUS', 'NEEDS_PHYSICIAN_CALLBACK'
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_voice_appts_tenant ON voice_appointments(tenant_id);
CREATE INDEX idx_voice_appts_patient ON voice_appointments(patient_id);
CREATE INDEX idx_voice_appts_status ON voice_appointments(call_status);`,
    rlsPoliciesSql: `-- Enable Row-Level Security on voice_appointments
ALTER TABLE voice_appointments ENABLE ROW LEVEL SECURITY;

CREATE POLICY voice_appointments_tenant_policy ON voice_appointments
    FOR ALL
    USING (
        tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid
        AND (
            patient_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid
            OR current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'CLINIC_ADMIN', 'PHYSICIAN', 'AUDITOR')
        )
    );`,
    columns: [
      { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY', description: 'Voice Appointment Call ID' },
      { name: 'tenant_id', type: 'UUID', constraints: 'FOREIGN KEY', description: 'Clinic tenant partition' },
      { name: 'patient_id', type: 'UUID', constraints: 'FOREIGN KEY', description: 'Patient receiving AI call' },
      { name: 'vapi_session_id', type: 'VARCHAR(255)', constraints: 'UNIQUE', description: 'Vapi / Retell session handle' },
      { name: 'scheduled_call_time', type: 'TIMESTAMPTZ', constraints: 'NOT NULL', description: 'Planned outreach time' },
      { name: 'call_status', type: 'call_status ENUM', constraints: 'DEFAULT SCHEDULED', description: 'Current call execution state' },
      { name: 'adherence_state', type: 'adherence_state ENUM', constraints: 'DEFAULT PENDING', description: 'Patient treatment adherence state' },
      { name: 'call_summary', type: 'TEXT', constraints: 'NULLABLE', description: 'AI-generated clinical conversation summary' },
    ],
  },
];

export const MASTER_FULL_SQL_SCRIPT = POSTGRES_SCHEMA_TABLES.map(t => `${t.sql}\n\n${t.rlsPoliciesSql}`).join('\n\n------------------------------------------------------------\n\n');
