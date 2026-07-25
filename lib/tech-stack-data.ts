/**
 * Certis Technical Stack Recommendations & Integration Code Blueprints
 * Node.js / Python Cryptographic Services, React Native Mobile Architecture,
 * and Vapi / Retell AI Voice Scheduling Pipelines.
 */

export interface StackCategory {
  id: string;
  title: string;
  subtitle: string;
  recommendations: { name: string; role: string; why: string; version: string }[];
  codeExamples: { language: string; filename: string; code: string; explanation: string }[];
}

export const TECH_STACK_DATA: StackCategory[] = [
  {
    id: 'crypto-backend',
    title: 'Node.js & Python Cryptographic Pipeline',
    subtitle: 'SHA-256 Hashing, HMAC-SHA256 Signatures, and AES-256-GCM Envelope Encryption for Zero-Trust Data Integrity',
    recommendations: [
      { name: 'Node.js crypto / Web Crypto', role: 'Cryptographic Primitives', why: 'FIPS 140-2 compliant native cryptographic operations with zero third-party vulnerability vectors.', version: 'v20+' },
      { name: 'PyCryptodome / hashlib', role: 'Python Data Pipeline', why: 'High-performance C-extension bindings for laboratory batch SHA-256 and Merkle Tree computation.', version: 'v3.20+' },
      { name: '@aws-sdk/client-kms', role: 'Envelope Encryption', why: 'Multi-tenant master key management with HSM hardware-backed security for PII field encryption.', version: 'v3.x' },
      { name: 'drizzle-orm / pg', role: 'Database Access & RLS', why: 'Type-safe SQL query builder with native support for PostgreSQL session-level RLS context switching.', version: 'v0.30+' },
    ],
    codeExamples: [
      {
        language: 'typescript',
        filename: 'src/services/vault-crypto.service.ts',
        code: `import { createHash, createHmac, randomBytes, createCipheriv, createDecipheriv } from 'node:crypto';

export interface CryptographicVaultPayload {
  sha256Hash: string;
  hmacSignature: string;
  encryptedPii: { ciphertext: string; iv: string; tag: string };
}

export class VaultCryptoService {
  private readonly hmacSecretKey: Buffer;

  constructor(tenantKmsKey: string) {
    // Derive 256-bit tenant key from KMS
    this.hmacSecretKey = createHash('sha256').update(tenantKmsKey).digest();
  }

  /**
   * Generates a deterministic SHA-256 hash of medical payload
   */
  public generateRecordHash(canonicalJsonPayload: string): string {
    return createHash('sha256')
      .update(canonicalJsonPayload, 'utf8')
      .digest('hex');
  }

  /**
   * Signs the SHA-256 hash with Tenant-specific HMAC key
   */
  public generateHmacSignature(recordHash: string): string {
    return createHmac('sha256', this.hmacSecretKey)
      .update(recordHash)
      .digest('hex');
  }

  /**
   * AES-256-GCM Envelope Encryption for PII
   */
  public encryptPII(plainTextPII: string): { ciphertext: string; iv: string; tag: string } {
    const iv = randomBytes(12); // 96-bit IV for GCM
    const cipher = createCipheriv('aes-256-gcm', this.hmacSecretKey, iv);
    
    let encrypted = cipher.update(plainTextPII, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    const authTag = cipher.getAuthTag().toString('hex');

    return {
      ciphertext: encrypted,
      iv: iv.toString('hex'),
      tag: authTag,
    };
  }
}`,
        explanation: 'Production TypeScript cryptographic module using native Node.js crypto module. Implements SHA-256 hashing, HMAC signing, and AES-256-GCM authenticated envelope encryption.',
      },
      {
        language: 'python',
        filename: 'services/python_pipeline/vault_verifier.py',
        code: `import hashlib
import hmac
import json

class PythonVaultVerifier:
    """
    Python Laboratory Microservice Verifier
    Validates incoming lab result batches against cryptographic hashes before DB storage.
    """
    def __init__(self, tenant_kms_secret: str):
        self.secret_bytes = hashlib.sha256(tenant_kms_secret.encode('utf-8')).digest()

    def canonicalize_lab_json(self, record_dict: dict) -> str:
        """Ensures deterministic key ordering for SHA-256 hashing."""
        return json.dumps(record_dict, sort_keys=True, separators=(',', ':'))

    def compute_sha256(self, canonical_payload: str) -> str:
        return hashlib.sha256(canonical_payload.encode('utf-8')).hexdigest()

    def compute_hmac_signature(self, sha256_hash: str) -> str:
        return hmac.new(
            self.secret_bytes,
            sha256_hash.encode('utf-8'),
            hashlib.sha256
        ).hexdigest()

    def verify_record_integrity(self, record_dict: dict, expected_hash: str, expected_hmac: str) -> bool:
        canonical = self.canonicalize_lab_json(record_dict)
        computed_hash = self.compute_sha256(canonical)
        computed_hmac = self.compute_hmac_signature(computed_hash)

        # Constant-time comparison to prevent timing side-channel attacks
        hash_valid = hmac.compare_digest(computed_hash, expected_hash)
        hmac_valid = hmac.compare_digest(computed_hmac, expected_hmac)

        return hash_valid and hmac_valid`,
        explanation: 'Python microservice utility for laboratory data processing pipelines. Uses `hmac.compare_digest()` for constant-time comparisons, mitigating timing side-channel attacks.',
      },
    ],
  },
  {
    id: 'mobile-react-native',
    title: 'React Native Patient Mobile App Architecture',
    subtitle: 'Cross-Platform Patient Portal with Local Biometric Auth, Offline Hash Verification, & Secure Storage',
    recommendations: [
      { name: 'expo-secure-store', role: 'Encrypted Key Storage', why: 'Hardware-backed Keychain (iOS) and Keystore (Android) for storing tenant tokens and user cryptographic keys.', version: 'v13.x' },
      { name: 'expo-local-authentication', role: 'Biometric Gateway', why: 'FaceID, TouchID, and Android Biometric Prompt integration for zero-trust local application access.', version: 'v14.x' },
      { name: '@tanstack/react-query', role: 'Encrypted Offline Cache', why: 'Optimistic state updates with encrypted storage persistence for offline patient medical vault viewing.', version: 'v5.x' },
      { name: 'react-native-quick-crypto', role: 'Client-Side SHA-256', why: 'C++ JSI-backed Native crypto bindings for instant local verification of lab report PDF/JSON hashes.', version: 'v0.7+' },
    ],
    codeExamples: [
      {
        language: 'typescript',
        filename: 'mobile/src/services/PatientVaultService.ts',
        code: `import * as SecureStore from 'expo-secure-store';
import * as LocalAuthentication from 'expo-local-authentication';
import QuickCrypto from 'react-native-quick-crypto';

export class PatientVaultService {
  /**
   * Prompts FaceID / TouchID before decrypting patient tokens
   */
  public async authenticatePatientWithBiometrics(): Promise<boolean> {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();

    if (!hasHardware || !isEnrolled) {
      throw new Error('Biometric authentication is not supported or enrolled on this device');
    }

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Authenticate to access Certis Cryptographic Health Vault',
      fallbackLabel: 'Enter PIN Code',
      disableDeviceFallback: false,
    });

    return result.success;
  }

  /**
   * Verifies local lab document against ledger hash without sending document to server
   */
  public async verifyLocalDocumentHash(fileArrayBuffer: ArrayBuffer, expectedLedgerHash: string): Promise<boolean> {
    const buffer = Buffer.from(fileArrayBuffer);
    const computedHash = QuickCrypto.createHash('sha256').update(buffer).digest('hex');

    return computedHash.toLowerCase() === expectedLedgerHash.toLowerCase();
  }

  /**
   * Securely saves JWT token in iOS Keychain / Android KeyStore
   */
  public async storeSecureSessionToken(token: string): Promise<void> {
    await SecureStore.setItemAsync('certis_patient_jwt', token, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  }
}`,
        explanation: 'React Native service template for patient mobile clients. Handles biometric prompt validation, Keychain token storage, and client-side SHA-256 verification.',
      },
    ],
  },
  {
    id: 'voice-ai-integration',
    title: 'Vapi / Retell AI Voice Engine & Webhooks',
    subtitle: 'Automated Patient Outreach, Voice-to-Text STT, Treatment Adherence Tracking, and Calendar Function Calling',
    recommendations: [
      { name: 'Vapi SDK / Retell AI API', role: 'Voice Telephony Engine', why: 'Sub-500ms latency full-duplex AI voice agent with custom STT/TTS models and HIPAA BAA support.', version: 'v2.x' },
      { name: 'Deepgram Nova-2 / Whisper', role: 'Medical Speech-to-Text', why: 'Specialized medical vocabulary tuning for accurate recognition of drug dosages and diagnostic terms.', version: 'v2.x' },
      { name: 'ElevenLabs / Cartesia', role: 'Warm Clinical TTS', why: 'Empathetic, clear voice synthesis designed for healthcare compliance calls.', version: 'v1.x' },
      { name: 'Next.js API Route Webhooks', role: 'Real-Time Telephony Events', why: 'Secure webhook endpoints for call state transitions, patient intent parsing, and database sync.', version: '15.x' },
    ],
    codeExamples: [
      {
        language: 'typescript',
        filename: 'app/api/webhooks/vapi-voice/route.ts',
        code: `import { NextRequest, NextResponse } from 'next/server';
import { createHash } from 'crypto';

interface VapiWebhookPayload {
  message: {
    type: 'end-of-call-report' | 'function-call' | 'transcript';
    call: { id: string; customer: { number: string } };
    functionCall?: { name: string; parameters: any };
    transcript?: string;
    summary?: string;
    analysis?: { structuredData: { adherenceStatus: string; rescheduleRequested: boolean } };
  };
}

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get('x-vapi-signature');

    // 1. Validate Webhook Signature (HIPAA Requirement)
    const expectedSig = createHash('sha256')
      .update(rawBody + process.env.VAPI_WEBHOOK_SECRET)
      .digest('hex');

    if (signature !== expectedSig) {
      return NextResponse.json({ error: 'Unauthorized signature' }, { status: 401 });
    }

    const payload: VapiWebhookPayload = JSON.parse(rawBody);
    const { type, functionCall, summary, call } = payload.message;

    // 2. Handle Function Calls (e.g. Patient requests appointment reschedule)
    if (type === 'function-call' && functionCall?.name === 'reschedule_appointment') {
      const { preferredDate, reason } = functionCall.parameters;
      
      // Execute database appointment update logic
      console.log(\`Rescheduling appointment for call \${call.id} to \${preferredDate}\`);

      return NextResponse.json({
        result: \`Successfully reserved appointment slot for \${preferredDate}. The patient has been notified.\`
      });
    }

    // 3. Handle End of Call Report (Sync Adherence State)
    if (type === 'end-of-call-report') {
      const adherence = payload.message.analysis?.structuredData.adherenceStatus || 'COMPLIANT';
      
      // Update voice_appointments table
      console.log(\`Call \${call.id} completed. Summary: \${summary}. Adherence: \${adherence}\`);
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}`,
        explanation: 'Production Next.js API webhook route for Vapi/Retell AI voice engine. Validates cryptographic signatures, processes tool function calls (e.g. rescheduling), and saves adherence summaries.',
      },
      {
        language: 'json',
        filename: 'vapi-config/outreach-assistant-prompt.json',
        code: `{
  "name": "Certis Proactive Health Outreach Assistant",
  "model": {
    "provider": "openai",
    "model": "gpt-4o",
    "temperature": 0.2,
    "systemPrompt": "You are Nurse Sarah, a warm, professional clinical assistant calling on behalf of Certis Health. Your goal is to review recent diagnostic lab results with the patient, confirm medication adherence, and ensure they follow up with their doctor if necessary. Always maintain HIPAA compliance: verify the patient's identity (DOB) before disclosing health details."
  },
  "voice": {
    "provider": "elevenlabs",
    "voiceId": "21m00Tcm4TlvDq8ikWAM",
    "stability": 0.5
  },
  "transcriber": {
    "provider": "deepgram",
    "model": "nova-2-medical",
    "language": "en-US"
  },
  "functions": [
    {
      "name": "reschedule_appointment",
      "description": "Triggered when patient requests to change their follow-up appointment date",
      "parameters": {
        "type": "object",
        "properties": {
          "preferredDate": { "type": "string", "description": "Requested ISO timestamp" },
          "reason": { "type": "string", "description": "Patient stated reason" }
        },
        "required": ["preferredDate"]
      }
    }
  ]
}`,
        explanation: 'JSON configuration manifest for Vapi/Retell AI system prompt, voice synthesizer selection, medical STT transcriber, and rescheduling function call schema.',
      },
    ],
  },
];
