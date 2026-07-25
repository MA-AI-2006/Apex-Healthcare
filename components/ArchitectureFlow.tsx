'use client';

import React, { useState } from 'react';
import { FileSpreadsheet, KeyRound, Lock, Server, CheckCircle2, AlertTriangle, ArrowRight, Shield, Play, Layers } from 'lucide-react';

export function ArchitectureFlow() {
  const [activeStep, setActiveStep] = useState<number>(0);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);

  const steps = [
    {
      id: 1,
      title: 'Laboratory Upload & Canonicalization',
      subtitle: 'Ingest Lab Report & Normalize JSON',
      icon: FileSpreadsheet,
      color: 'bg-sky-600 text-white',
      description: 'The diagnostic report (blood panel, genomic sequencing, troponin level) is uploaded via TLS 1.3 and converted into deterministic canonical JSON format (sorted keys, stripped whitespace) to ensure repeatable hashing across distributed systems.',
      techDetails: ['Canonical JSON RFC-8785', 'Multi-tenant Header Extraction', 'KMS Envelope Preparation'],
    },
    {
      id: 2,
      title: 'SHA-256 Cryptographic Hashing',
      subtitle: 'Generate Fixed 256-Bit Fingerprint',
      icon: Lock,
      color: 'bg-cyan-600 text-white',
      description: 'A SHA-256 cryptographic hash function computes a unique 64-character hexadecimal digest of the raw lab payload. Any 1-bit alteration in the laboratory payload radically alters the resulting hash output (Avalanche Effect).',
      techDetails: ['FIPS 140-2 SHA-256 Primitive', 'Deterministic Byte Array Stream', 'Non-Reversible Hash Fingerprint'],
    },
    {
      id: 3,
      title: 'Tenant KMS HMAC Signing',
      subtitle: 'Key-Based Digital Authenticity',
      icon: KeyRound,
      color: 'bg-teal-600 text-white',
      description: 'The SHA-256 hash is signed using an HMAC-SHA256 algorithm with a tenant-isolated Key Management Service (KMS) HSM secret key. This binds the hash to the specific authorized clinic tenant ID.',
      techDetails: ['HMAC-SHA256 Digital Signature', 'Hardware Security Module (HSM)', 'Tenant Key Isolation'],
    },
    {
      id: 4,
      title: 'Merkle Tree & Immutable Ledger Block',
      subtitle: 'Batch Anchoring to Immutable Database',
      icon: Layers,
      color: 'bg-emerald-600 text-white',
      description: 'The signed hash is grouped into a Merkle Tree structure alongside adjacent clinical records. The Merkle Root and block height are immutably logged into the zero-trust ledger (cryptographic_hashes table & blockchain anchor).',
      techDetails: ['Merkle Tree Parent Digest', 'Monotonic Ledger Block Index', 'PostgreSQL RLS Protected Ledger'],
    },
    {
      id: 5,
      title: 'Zero-Trust Verification Engine',
      subtitle: '100% Diagnostic Authenticity Seal',
      icon: CheckCircle2,
      color: 'bg-green-600 text-white',
      description: 'When physicians, patients, or auditors access the record, Certis re-computes the SHA-256 hash in real time and compares it with the ledger. If matched, the document receives the Certified & Certainty Verification Seal.',
      techDetails: ['Real-Time On-Demand Recalculation', 'Instant Tamper Flagging', 'HIPAA Audit Logging'],
    },
  ];

  const handleRunSimulation = () => {
    setIsSimulating(true);
    setActiveStep(0);
    let current = 0;
    const interval = setInterval(() => {
      current += 1;
      if (current < steps.length) {
        setActiveStep(current);
      } else {
        clearInterval(interval);
        setIsSimulating(false);
      }
    }, 1200);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-bold text-sky-800">
            <Shield className="h-3.5 w-3.5 text-sky-600" />
            Zero-Trust Architectural Blueprint
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Cryptographic Vault Architecture & Pipeline
          </h1>
          <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
            This flow maps out how every diagnostic upload (blood panel, MRI report, prescription) is cryptographically serialized, hashed using <span className="font-semibold text-sky-700">SHA-256</span>, signed with a <span className="font-semibold text-slate-900">Tenant-KMS HMAC key</span>, and stored in an immutable ledger before granting a 100% authenticity seal.
          </p>

          <div className="pt-2">
            <button
              onClick={handleRunSimulation}
              disabled={isSimulating}
              className="inline-flex items-center gap-2.5 rounded-xl bg-sky-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-sky-600/20 transition-all hover:bg-sky-700 active:scale-[0.98] disabled:opacity-50 cursor-pointer"
            >
              <Play className={`h-4 w-4 fill-current ${isSimulating ? 'animate-spin' : ''}`} />
              {isSimulating ? 'Executing Verification Pipeline...' : 'Run Pipeline Flow Simulation'}
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Flow Diagram Stepper */}
      <div className="grid gap-4 lg:grid-cols-5">
        {steps.map((step, idx) => {
          const StepIcon = step.icon;
          const isActive = activeStep === idx;
          const isPassed = activeStep > idx;

          return (
            <div
              key={step.id}
              onClick={() => setActiveStep(idx)}
              className={`cursor-pointer rounded-xl border transition-all p-5 flex flex-col justify-between shadow-xs ${
                isActive
                  ? 'border-sky-600 bg-sky-50/70 ring-2 ring-sky-400/30 font-semibold'
                  : isPassed
                  ? 'border-emerald-300 bg-emerald-50/50'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold ${
                      isActive
                        ? 'bg-sky-600 text-white'
                        : isPassed
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    0{step.id}
                  </span>
                  {isPassed && <CheckCircle2 className="h-5 w-5 text-emerald-600" />}
                  {isActive && <span className="h-2 w-2 rounded-full bg-sky-600 animate-ping"></span>}
                </div>

                <div className="flex items-center gap-2">
                  <div className={`p-2 rounded-lg ${step.color}`}>
                    <StepIcon className="h-5 w-5 stroke-[2.5]" />
                  </div>
                  <h3 className="text-xs font-bold text-slate-900">{step.title}</h3>
                </div>

                <p className="text-[11px] font-semibold text-sky-800">{step.subtitle}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-200 text-[11px] text-slate-500">
                Click to inspect step details
              </div>
            </div>
          );
        })}
      </div>

      {/* Deep-Dive Step Focus Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          <div className="flex-1 space-y-4">
            <div className="flex items-center gap-3">
              <span className="rounded-lg bg-sky-100 px-3 py-1 text-xs font-bold text-sky-900 border border-sky-200">
                Step 0{steps[activeStep].id} Specification
              </span>
              <h2 className="text-lg font-bold text-slate-900">{steps[activeStep].title}</h2>
            </div>

            <p className="text-sm leading-relaxed text-slate-700">
              {steps[activeStep].description}
            </p>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Technical Execution Specifications
              </h4>
              <div className="flex flex-wrap gap-2">
                {steps[activeStep].techDetails.map((tech, i) => (
                  <span
                    key={i}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs text-slate-800"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive Live Output Sandbox Card */}
          <div className="w-full lg:w-96 rounded-xl border border-slate-200 bg-slate-900 p-5 space-y-3 font-mono text-xs text-white">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-slate-400">Pipeline State Output</span>
              <span className="text-emerald-400 text-[11px]">ACTIVE_NODE_VERIFIED</span>
            </div>

            {activeStep === 0 && (
              <div className="space-y-2 text-slate-300">
                <div className="text-slate-400">&#47;&#47; Ingesting Diagnostic Lab JSON</div>
                <div className="text-sky-300">&#123; &quot;specimenId&quot;: &quot;SPEC-77391-A&quot;, &quot;glucose&quot;: &quot;94 mg/dL&quot;, &quot;clinicId&quot;: &quot;METRO-0812&quot; &#125;</div>
                <div className="text-xs text-slate-500">Normalizing UTF-8 Byte Array...</div>
              </div>
            )}

            {activeStep === 1 && (
              <div className="space-y-2 text-slate-300">
                <div className="text-slate-400">&#47;&#47; SHA-256 Digest Output (64 Hex Chars)</div>
                <div className="break-all rounded bg-slate-950 p-2 text-sky-300 border border-slate-800">
                  e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
                </div>
                <div className="text-[11px] text-emerald-400">Entropy Score: 256 Bits (Maximum Security)</div>
              </div>
            )}

            {activeStep === 2 && (
              <div className="space-y-2 text-slate-300">
                <div className="text-slate-400">&#47;&#47; HMAC-SHA256 Tenant Signature</div>
                <div className="text-cyan-300">Tenant KMS Key: kms:us-east-1:tenant-metro-0812</div>
                <div className="break-all rounded bg-slate-950 p-2 text-cyan-200 border border-slate-800">
                  7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284ddd200126d9069
                </div>
              </div>
            )}

            {activeStep === 3 && (
              <div className="space-y-2 text-slate-300">
                <div className="text-slate-400">&#47;&#47; Merkle Tree Batch Anchor</div>
                <div>Block Height: #1,849,021</div>
                <div>Merkle Root: 9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08</div>
                <div className="text-emerald-400">DB Table: cryptographic_hashes</div>
              </div>
            )}

            {activeStep === 4 && (
              <div className="space-y-2 text-slate-300">
                <div className="text-slate-400">&#47;&#47; Zero-Trust Authenticity Seal</div>
                <div className="flex items-center gap-2 rounded bg-emerald-500/10 p-2.5 text-emerald-400 border border-emerald-500/30">
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  <div>
                    <div className="font-bold">100% DIAGNOSTIC AUTHENTICITY</div>
                    <div className="text-[10px] text-emerald-300/80">0 Tamper Violations Detected across 184,902 Blocks</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
