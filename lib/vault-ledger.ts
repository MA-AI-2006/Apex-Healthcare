// In-memory fallback vault ledger store to guarantee fast access across edge and serverless invocations

export interface VaultRecordEntry {
  recordId: string;
  fileName: string;
  fileSize: number;
  sha256Hash: string;
  hmacSignature: string;
  merkleRoot: string;
  blockHeight: number;
  ledgerTxId: string;
  timestamp: string;
  patientId: string;
  patientName: string;
  clinicId: string;
  clinicName: string;
  testType: string;
  status: string;
  verificationSeal: string;
}

// Global reference to retain in-memory state during hot-reloads/development
const globalForLedger = globalThis as unknown as {
  memoryVaultLedger: Map<string, VaultRecordEntry>;
};

export const memoryVaultLedger =
  globalForLedger.memoryVaultLedger || new Map<string, VaultRecordEntry>();

if (process.env.NODE_ENV !== 'production') {
  globalForLedger.memoryVaultLedger = memoryVaultLedger;
}
