'use client';

import React, { useState, useEffect } from 'react';
import { SAMPLE_LAB_RECORDS, LabRecord, computeSHA256, computeHMAC, canonicalizeRecord } from '@/lib/crypto-vault';
import { ShieldCheck, AlertOctagon, RefreshCw, Lock, Sparkles, CheckCircle2, Copy, FileText, Cpu, UploadCloud, FileCheck, ArrowRight, Server, ShieldAlert } from 'lucide-react';

export function CryptographicVaultSimulator() {
  const [selectedRecordIndex, setSelectedRecordIndex] = useState<number>(0);
  const [currentRecord, setCurrentRecord] = useState<LabRecord>(SAMPLE_LAB_RECORDS[0]);
  const [originalHash, setOriginalHash] = useState<string>('');
  const [originalHmac, setOriginalHmac] = useState<string>('');
  const [liveHash, setLiveHash] = useState<string>('');
  const [liveHmac, setLiveHmac] = useState<string>('');
  const [isTampered, setIsTampered] = useState<boolean>(false);
  const [tamperReason, setTamperReason] = useState<string>('');
  const [copiedHash, setCopiedHash] = useState<boolean>(false);

  // Phase 2 Live PDF / File Upload & Verify API States
  const [activeSubTab, setActiveSubTab] = useState<'sandbox' | 'api-uploader'>('sandbox');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadPatientName, setUploadPatientName] = useState<string>('Eleanor Vance');
  const [uploadRecordId, setUploadRecordId] = useState<string>('REC-2026-88192');
  const [uploadStatus, setUploadStatus] = useState<string>('');
  const [uploadResult, setUploadResult] = useState<any>(null);

  const [verifyRecordId, setVerifyRecordId] = useState<string>('');
  const [verifyFile, setVerifyFile] = useState<File | null>(null);
  const [verifyStatus, setVerifyStatus] = useState<string>('');
  const [verifyResult, setVerifyResult] = useState<any>(null);

  // Initialize and compute baseline hash
  useEffect(() => {
    const initHash = async () => {
      const canonical = canonicalizeRecord(SAMPLE_LAB_RECORDS[selectedRecordIndex]);
      const hash = await computeSHA256(canonical);
      const hmac = await computeHMAC(hash, 'TENANT_METRO_KMS_HSM_SECRET');

      setCurrentRecord(JSON.parse(JSON.stringify(SAMPLE_LAB_RECORDS[selectedRecordIndex])));
      setOriginalHash(hash);
      setOriginalHmac(hmac);
      setLiveHash(hash);
      setLiveHmac(hmac);
      setIsTampered(false);
      setTamperReason('');
    };

    initHash();
  }, [selectedRecordIndex]);

  // Recalculate live hash when currentRecord changes
  useEffect(() => {
    const updateLiveHash = async () => {
      const canonical = canonicalizeRecord(currentRecord);
      const newHash = await computeSHA256(canonical);
      const newHmac = await computeHMAC(newHash, 'TENANT_METRO_KMS_HSM_SECRET');

      setLiveHash(newHash);
      setLiveHmac(newHmac);

      if (newHash !== originalHash) {
        setIsTampered(true);
      } else {
        setIsTampered(false);
      }
    };

    updateLiveHash();
  }, [currentRecord, originalHash]);

  // Handle manual field change in Lab Result
  const handleResultValueChange = (metricKey: string, newValue: string) => {
    setCurrentRecord((prev) => {
      const updatedResults = { ...prev.results };
      if (updatedResults[metricKey]) {
        updatedResults[metricKey] = { ...updatedResults[metricKey], value: newValue };
      }
      return { ...prev, results: updatedResults };
    });
    setTamperReason(`Modified diagnostic result metric "${metricKey}" to "${newValue}"`);
  };

  // Handle physician notes edit
  const handleNotesChange = (newNotes: string) => {
    setCurrentRecord((prev) => ({ ...prev, physicianNotes: newNotes }));
    setTamperReason('Altered physician review clinical notes');
  };

  // Simulate a malicious lab result alteration
  const handleSimulateTamper = () => {
    const isGlucose = currentRecord.results['Fast Glucose'];
    if (isGlucose) {
      handleResultValueChange('Fast Glucose', '240');
    } else {
      handleResultValueChange('Troponin I', '0.85');
    }
  };

  // Reset to original untampered state
  const handleResetRecord = () => {
    setCurrentRecord(JSON.parse(JSON.stringify(SAMPLE_LAB_RECORDS[selectedRecordIndex])));
    setTamperReason('');
    setIsTampered(false);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2000);
  };

  // API Call: POST /api/v1/records/upload
  const handleApiUpload = async () => {
    setUploadStatus('Hashing PDF document & persisting to Vault database...');
    setUploadResult(null);

    try {
      const formData = new FormData();
      formData.append('recordId', uploadRecordId);
      formData.append('patientName', uploadPatientName);
      formData.append('patientId', 'PAT-90412');
      formData.append('clinicId', 'TENANT-CLINIC-METRO');
      formData.append('clinicName', 'Metropolitan Health Systems');

      if (uploadFile) {
        formData.append('file', uploadFile);
      } else {
        // Create a default medical report blob if user hasn't selected a file yet
        const defaultReportContent = `CERTIS MEDICAL REPORT
Record ID: ${uploadRecordId}
Patient: ${uploadPatientName}
Clinic: Metropolitan Health Systems
Date: ${new Date().toISOString()}
Lab Result: Fasting Glucose 94 mg/dL [NORMAL], HbA1c 5.4% [NORMAL]
Physician Notes: Patient blood work within normal parameters. Certified by Dr. Marcus Sterling.`;
        const blob = new Blob([defaultReportContent], { type: 'application/pdf' });
        formData.append('file', blob, `${uploadRecordId}_report.pdf`);
      }

      const res = await fetch('/api/v1/records/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      setUploadResult(data);
      if (res.ok) {
        setUploadStatus('Medical report successfully hashed with SHA-256 and stored in Vault Database!');
        setVerifyRecordId(data.recordId || uploadRecordId);
      } else {
        setUploadStatus(`Error: ${data.error || 'Upload failed'}`);
      }
    } catch (err: any) {
      setUploadStatus(`Upload Error: ${err.message}`);
    }
  };

  // API Call: POST /api/v1/records/verify
  const handleApiVerify = async () => {
    setVerifyStatus('Re-calculating SHA-256 hash & auditing database ledger...');
    setVerifyResult(null);

    try {
      const formData = new FormData();
      formData.append('recordId', verifyRecordId || uploadRecordId);

      if (verifyFile) {
        formData.append('file', verifyFile);
      }

      const res = await fetch('/api/v1/records/verify', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      setVerifyResult(data);
      setVerifyStatus('');
    } catch (err: any) {
      setVerifyStatus(`Verification Error: ${err.message}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-700">
            <Lock className="h-4 w-4" />
            Anti-Tampering Cryptographic Vault
          </div>
          <h1 className="text-2xl font-bold text-slate-900">
            SHA-256 Health Report Vault & Live Verification API
          </h1>
          <p className="text-xs text-slate-600">
            Generates immutable SHA-256 hashes & HMAC signatures for medical PDFs, storing records in multi-tenant Firestore.
          </p>
        </div>

        {/* Sub-Tab Selector */}
        <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl border border-slate-200">
          <button
            onClick={() => setActiveSubTab('sandbox')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              activeSubTab === 'sandbox'
                ? 'bg-white text-slate-900 shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Interactive Hash Sandbox
          </button>
          <button
            onClick={() => setActiveSubTab('api-uploader')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
              activeSubTab === 'api-uploader'
                ? 'bg-sky-600 text-white shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <UploadCloud className="h-3.5 w-3.5" />
            Live PDF Upload & Verify API
          </button>
        </div>
      </div>

      {activeSubTab === 'sandbox' ? (
        /* --- SUBTAB 1: INTERACTIVE HASH SANDBOX --- */
        <div className="space-y-6">
          <div className="flex items-center justify-between bg-white border border-slate-200 rounded-xl p-3 shadow-xs">
            <span className="text-xs font-bold text-slate-700">Select Sample Medical Lab Record:</span>
            <div className="flex items-center gap-2">
              {SAMPLE_LAB_RECORDS.map((rec, idx) => (
                <button
                  key={rec.recordId}
                  onClick={() => setSelectedRecordIndex(idx)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                    selectedRecordIndex === idx
                      ? 'bg-sky-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {rec.patientName} ({rec.testType.split(' ')[0]})
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left Column: Editable Medical Record */}
            <div className="space-y-4 lg:col-span-6">
              <div className="flex items-center justify-between rounded-t-xl border border-slate-200 bg-slate-100 px-4 py-3">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                  <FileText className="h-4 w-4 text-sky-600" />
                  <span>Medical Record Payload</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleSimulateTamper}
                    className="flex items-center gap-1.5 rounded-lg bg-amber-100 border border-amber-300 px-3 py-1 text-xs font-bold text-amber-900 hover:bg-amber-200 transition-all cursor-pointer"
                  >
                    <AlertOctagon className="h-3.5 w-3.5 text-amber-700" />
                    Simulate Malicious Alteration
                  </button>
                  <button
                    onClick={handleResetRecord}
                    className="flex items-center gap-1 rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Reset
                  </button>
                </div>
              </div>

              <div className="rounded-b-xl border border-t-0 border-slate-200 bg-white p-5 space-y-5 text-xs shadow-xs">
                {/* Metadata Header */}
                <div className="grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-slate-700">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-semibold">Record ID</span>
                    <p className="font-mono font-bold text-sky-700">{currentRecord.recordId}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-semibold">Patient Name</span>
                    <p className="font-bold text-slate-900">{currentRecord.patientName}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-semibold">Clinic Tenant</span>
                    <p className="text-slate-800">{currentRecord.clinicName}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-semibold">Timestamp</span>
                    <p className="font-mono text-slate-600">{currentRecord.timestamp}</p>
                  </div>
                </div>

                {/* Diagnostic Results Table (Editable) */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
                    <span>Diagnostic Metric</span>
                    <span>Measured Value & Unit</span>
                  </div>

                  <div className="space-y-2">
                    {Object.entries(currentRecord.results).map(([metric, detail]) => (
                      <div
                        key={metric}
                        className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-3 shadow-xs"
                      >
                        <div>
                          <div className="font-semibold text-slate-900">{metric}</div>
                          <div className="text-[10px] text-slate-500">Ref: {detail.range}</div>
                        </div>

                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={detail.value}
                            onChange={(e) => handleResultValueChange(metric, e.target.value)}
                            className={`w-20 rounded border px-2.5 py-1 font-mono text-xs font-bold text-right transition-all ${
                              isTampered
                                ? 'border-red-400 bg-red-50 text-red-900 ring-2 ring-red-300'
                                : 'border-slate-300 bg-slate-50 text-slate-900 focus:border-sky-500'
                            }`}
                          />
                          <span className="w-12 text-[11px] text-slate-500 font-medium">{detail.unit}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Physician Notes Input */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-slate-600">Physician Clinical Review Notes</label>
                  <textarea
                    rows={2}
                    value={currentRecord.physicianNotes}
                    onChange={(e) => handleNotesChange(e.target.value)}
                    className={`w-full rounded-lg border p-2.5 font-sans text-xs transition-all ${
                      isTampered
                        ? 'border-red-400 bg-red-50 text-red-900'
                        : 'border-slate-300 bg-slate-50 text-slate-900 focus:border-sky-500'
                    }`}
                  />
                </div>
              </div>
            </div>

            {/* Right Column: Real-Time Zero-Trust Cryptographic Audit Ledger */}
            <div className="space-y-4 lg:col-span-6">
              {/* Status Alert Banner */}
              <div
                className={`rounded-xl border p-4 transition-all flex items-start gap-3 shadow-xs ${
                  isTampered
                    ? 'border-red-300 bg-red-50 text-red-900'
                    : 'border-emerald-300 bg-emerald-50 text-emerald-950'
                }`}
              >
                {isTampered ? (
                  <AlertOctagon className="h-6 w-6 text-red-600 shrink-0 mt-0.5" />
                ) : (
                  <ShieldCheck className="h-6 w-6 text-emerald-600 shrink-0 mt-0.5" />
                )}

                <div className="space-y-1 text-xs">
                  <div className="font-bold text-sm">
                    {isTampered
                      ? 'CRITICAL ALERT: Medical Record Data Tampering Detected!'
                      : 'VERIFIED: 100% Diagnostic Authenticity Confirmed'}
                  </div>
                  <p className="leading-relaxed">
                    {isTampered
                      ? `Zero-Trust Engine detected a cryptographic SHA-256 hash mismatch! ${tamperReason}. The recalculated hash diverges from the immutable ledger.`
                      : 'Live SHA-256 recalculation strictly matches the immutable hash entry in the multi-tenant ledger. HMAC signature is valid.'}
                  </p>
                </div>
              </div>

              {/* Cryptographic Hashes Card */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4 font-mono text-xs shadow-xs">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div className="flex items-center gap-2 font-bold text-slate-900">
                    <Cpu className="h-4 w-4 text-sky-600" />
                    <span>SHA-256 Ledger Audit</span>
                  </div>
                  <button
                    onClick={() => copyToClipboard(liveHash)}
                    className="flex items-center gap-1 rounded bg-slate-100 border border-slate-200 px-2 py-1 text-[11px] font-sans font-medium text-slate-700 hover:bg-slate-200 cursor-pointer"
                  >
                    <Copy className="h-3 w-3" />
                    {copiedHash ? 'Copied!' : 'Copy Hash'}
                  </button>
                </div>

                {/* Baseline Immutable Hash */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-wider font-sans text-slate-500">
                    <span>Immutable Ledger Baseline SHA-256</span>
                    <span className="text-emerald-700 font-bold">BLOCK #1,849,021</span>
                  </div>
                  <div className="break-all rounded bg-slate-900 p-2.5 text-emerald-400 font-mono text-[11px]">
                    {originalHash}
                  </div>
                </div>

                {/* Live Recalculated Hash */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-wider font-sans text-slate-500">
                    <span>Real-Time Calculated Hash</span>
                    <span className={isTampered ? 'text-red-700 font-bold' : 'text-sky-700 font-bold'}>
                      {isTampered ? 'HASH MISMATCH' : 'MATCHED'}
                    </span>
                  </div>
                  <div
                    className={`break-all rounded p-2.5 text-[11px] font-mono transition-all border ${
                      isTampered
                        ? 'bg-red-900 text-red-100 border-red-700 font-bold'
                        : 'bg-slate-900 text-sky-300 border-slate-800'
                    }`}
                  >
                    {liveHash}
                  </div>
                </div>

                {/* HMAC Digital Signature */}
                <div className="space-y-1">
                  <span className="text-[10px] uppercase tracking-wider font-sans text-slate-500">Tenant KMS HMAC Signature</span>
                  <div className="break-all rounded bg-slate-900 p-2 text-cyan-300 font-mono text-[11px]">
                    {liveHmac}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* --- SUBTAB 2: LIVE PDF UPLOAD & VERIFY API --- */
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Upload Medical PDF Section */}
          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4 shadow-xs">
              <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
                <UploadCloud className="h-5 w-5 text-sky-600" />
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">1. POST /api/v1/records/upload</h3>
                  <p className="text-xs text-slate-500">Hashes PDF document, stores record in Firestore, logs SHA-256 hash</p>
                </div>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Record Identifier</label>
                  <input
                    type="text"
                    value={uploadRecordId}
                    onChange={(e) => setUploadRecordId(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 p-2 font-mono font-bold text-slate-900"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Patient Name</label>
                  <input
                    type="text"
                    value={uploadPatientName}
                    onChange={(e) => setUploadPatientName(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 p-2 font-semibold text-slate-900"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Select Medical PDF / File</label>
                  <input
                    type="file"
                    accept=".pdf,.txt,.json,.doc,.docx"
                    onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 p-2 text-slate-700 file:mr-3 file:py-1 file:px-3 file:rounded-md file:border-0 file:bg-sky-600 file:text-white file:font-semibold file:cursor-pointer"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    * If no file is chosen, an automated clinical PDF report stream will be generated for testing.
                  </p>
                </div>

                <button
                  onClick={handleApiUpload}
                  className="w-full py-2.5 px-4 rounded-lg bg-sky-600 text-white font-bold hover:bg-sky-700 transition-all shadow-xs cursor-pointer flex items-center justify-center gap-2"
                >
                  <UploadCloud className="h-4 w-4" />
                  <span>Upload & Register Hash in Vault</span>
                </button>

                {uploadStatus && (
                  <p className="text-xs font-semibold text-sky-800 bg-sky-50 border border-sky-200 p-2.5 rounded-lg">
                    {uploadStatus}
                  </p>
                )}

                {uploadResult && (
                  <div className="space-y-1.5 pt-2">
                    <span className="text-[11px] font-bold text-slate-700">Server API Upload Response JSON:</span>
                    <pre className="p-3 bg-slate-900 text-emerald-400 rounded-lg text-[11px] font-mono overflow-x-auto max-h-48">
                      {JSON.stringify(uploadResult, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Verify PDF Section */}
          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4 shadow-xs">
              <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
                <FileCheck className="h-5 w-5 text-emerald-600" />
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">2. POST /api/v1/records/verify</h3>
                  <p className="text-xs text-slate-500">Recalculates SHA-256 hash, audits DB ledger, returns 100% Authentic vs Tampered</p>
                </div>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Record ID to Verify</label>
                  <input
                    type="text"
                    value={verifyRecordId || uploadRecordId}
                    onChange={(e) => setVerifyRecordId(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 p-2 font-mono font-bold text-slate-900"
                    placeholder="REC-2026-XXXXX"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Upload File to Verify (Optional)</label>
                  <input
                    type="file"
                    accept=".pdf,.txt,.json,.doc,.docx"
                    onChange={(e) => setVerifyFile(e.target.files?.[0] || null)}
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 p-2 text-slate-700 file:mr-3 file:py-1 file:px-3 file:rounded-md file:border-0 file:bg-emerald-600 file:text-white file:font-semibold file:cursor-pointer"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    * Uploading a modified/altered PDF file will trigger the Tampered / Invalid alert!
                  </p>
                </div>

                <button
                  onClick={handleApiVerify}
                  className="w-full py-2.5 px-4 rounded-lg bg-emerald-600 text-white font-bold hover:bg-emerald-700 transition-all shadow-xs cursor-pointer flex items-center justify-center gap-2"
                >
                  <FileCheck className="h-4 w-4" />
                  <span>Execute Cryptographic Audit & Verify</span>
                </button>

                {verifyStatus && (
                  <p className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 p-2.5 rounded-lg">
                    {verifyStatus}
                  </p>
                )}

                {verifyResult && (
                  <div className="space-y-2 pt-2">
                    <div
                      className={`p-3 rounded-lg border font-bold flex items-center gap-2 text-sm ${
                        verifyResult.isAuthentic
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                          : 'bg-red-50 border-red-300 text-red-900'
                      }`}
                    >
                      {verifyResult.isAuthentic ? (
                        <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0" />
                      ) : (
                        <ShieldAlert className="h-5 w-5 text-red-600 shrink-0" />
                      )}
                      <span>Result: {verifyResult.status}</span>
                    </div>

                    <span className="text-[11px] font-bold text-slate-700">Verification API Response JSON:</span>
                    <pre className="p-3 bg-slate-900 text-cyan-300 rounded-lg text-[11px] font-mono overflow-x-auto max-h-56">
                      {JSON.stringify(verifyResult, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
