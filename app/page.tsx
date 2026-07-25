'use client';

import React, { useState } from 'react';
import { AuthProvider } from '@/lib/auth-context';
import { Navbar } from '@/components/Navbar';
import { ArchitectureFlow } from '@/components/ArchitectureFlow';
import { CryptographicVaultSimulator } from '@/components/CryptographicVaultSimulator';
import { DatabaseSchemaViewer } from '@/components/DatabaseSchemaViewer';
import { VoiceSchedulerSimulator } from '@/components/VoiceSchedulerSimulator';
import { TechStackGuide } from '@/components/TechStackGuide';
import { ShieldCheck } from 'lucide-react';

function CertisContent() {
  const [activeTab, setActiveTab] = useState<string>('voice');
  const [selectedTenant, setSelectedTenant] = useState<string>('TENANT-CLINIC-METRO');

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-['Plus_Jakarta_Sans',sans-serif]">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedTenant={selectedTenant}
        setSelectedTenant={setSelectedTenant}
      />

      {/* Main Container */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 space-y-8">
        {activeTab === 'voice' && <VoiceSchedulerSimulator />}
        {activeTab === 'simulator' && <CryptographicVaultSimulator />}
        {activeTab === 'architecture' && <ArchitectureFlow />}
        {activeTab === 'schema' && <DatabaseSchemaViewer />}
        {activeTab === 'techstack' && <TechStackGuide />}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-600 mt-auto">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-sky-600" />
            <span className="font-bold text-slate-900">Apex Healthcare</span>
            <span>— Zero-Trust Healthcare Ecosystem & Anti-Tampering Vault</span>
          </div>
          <div className="flex items-center gap-4 text-slate-500 font-medium">
            <span>HIPAA Compliant</span>
            <span>•</span>
            <span>GDPR Ready</span>
            <span>•</span>
            <span>SHA-256 Vault</span>
            <span>•</span>
            <span>Vercel Deployable</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function CertisApp() {
  return (
    <AuthProvider>
      <CertisContent />
    </AuthProvider>
  );
}
