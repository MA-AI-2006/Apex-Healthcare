/**
 * Certis Zero-Trust Cryptographic Vault Engine
 * Handles SHA-256 record hashing, HMAC signatures, tamper detection,
 * and immutable ledger verification.
 */

export interface LabRecord {
  recordId: string;
  patientId: string;
  patientName: string;
  clinicId: string;
  clinicName: string;
  testType: string;
  timestamp: string;
  specimenId: string;
  results: Record<string, { value: string; unit: string; range: string; status: 'NORMAL' | 'ELEVATED' | 'CRITICAL' }>;
  physicianNotes: string;
}

export interface HashLedgerEntry {
  hashId: string;
  recordId: string;
  sha256Hash: string;
  hmacSignature: string;
  merkleRoot: string;
  blockHeight: number;
  ledgerTxId: string;
  timestamp: string;
  status: 'VERIFIED' | 'TAMPERED' | 'PENDING';
  tenantId: string;
  signatureAlgorithm: string;
}

/**
 * Standard SHA-256 Hash Function (using Web Crypto API in browser / Node)
 */
export async function computeSHA256(data: string): Promise<string> {
  const encoder = new TextEncoder();
  const dataBuffer = encoder.encode(data);
  const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Compute HMAC SHA-256 with secret key
 */
export async function computeHMAC(data: string, secretKey: string): Promise<string> {
  const encoder = new TextEncoder();
  const keyData = encoder.encode(secretKey);
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signatureBuffer = await crypto.subtle.sign('HMAC', cryptoKey, encoder.encode(data));
  const signatureArray = Array.from(new Uint8Array(signatureBuffer));
  return signatureArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Canonical JSON Serializer to ensure deterministic hashing
 */
export function canonicalizeRecord(record: LabRecord): string {
  return JSON.stringify({
    recordId: record.recordId,
    patientId: record.patientId,
    clinicId: record.clinicId,
    testType: record.testType,
    timestamp: record.timestamp,
    specimenId: record.specimenId,
    results: record.results,
    physicianNotes: record.physicianNotes,
  });
}

export const SAMPLE_LAB_RECORDS: LabRecord[] = [
  {
    recordId: 'REC-2026-88192',
    patientId: 'PAT-90412',
    patientName: 'Eleanor Vance',
    clinicId: 'TENANT-CLINIC-METRO',
    clinicName: 'Metropolitan Health Systems',
    testType: 'Comprehensive Blood Panel & Lipid Profile',
    timestamp: '2026-07-25T10:14:00Z',
    specimenId: 'SPEC-77391-A',
    results: {
      'Fast Glucose': { value: '94', unit: 'mg/dL', range: '70 - 99', status: 'NORMAL' },
      'HbA1c': { value: '5.4', unit: '%', range: '4.0 - 5.6', status: 'NORMAL' },
      'Total Cholesterol': { value: '182', unit: 'mg/dL', range: '< 200', status: 'NORMAL' },
      'LDL Cholesterol': { value: '110', unit: 'mg/dL', range: '< 100', status: 'ELEVATED' },
      'Triglycerides': { value: '145', unit: 'mg/dL', range: '< 150', status: 'NORMAL' },
    },
    physicianNotes: 'Patient blood work is within target parameters except mild LDL elevation. Follow-up nutrition consultation recommended.',
  },
  {
    recordId: 'REC-2026-90114',
    patientId: 'PAT-40182',
    patientName: 'Marcus Sterling',
    clinicId: 'TENANT-STJUDE-CARDIO',
    clinicName: 'St. Jude Heart Institute',
    testType: 'Cardiac Biomarker Troponin Panel',
    timestamp: '2026-07-25T11:45:00Z',
    specimenId: 'SPEC-88210-C',
    results: {
      'Troponin I': { value: '0.01', unit: 'ng/mL', range: '< 0.04', status: 'NORMAL' },
      'CK-MB': { value: '2.1', unit: 'ng/mL', range: '< 5.0', status: 'NORMAL' },
      'BNP': { value: '88', unit: 'pg/mL', range: '< 100', status: 'NORMAL' },
    },
    physicianNotes: 'Non-ischemic chest pain panel negative. Scheduled routine automated voice follow-up in 48 hours.',
  },
];
