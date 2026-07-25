'use client';

import React, { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { AuthModal } from '@/components/AuthModal';
import { ShieldCheck, Activity, PhoneCall, Database, Code2, Lock, Building2, User, KeyRound } from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedTenant: string;
  setSelectedTenant: (tenant: string) => void;
}

export function Navbar({ activeTab, setActiveTab, selectedTenant, setSelectedTenant }: NavbarProps) {
  const { profile } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md shadow-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-600 text-white shadow-md shadow-sky-600/20">
              <ShieldCheck className="h-6 w-6 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold tracking-tight text-slate-900">Apex Healthcare</span>
                <span className="hidden text-xs font-semibold tracking-wider text-sky-700 uppercase sm:inline-block">
                  Proactive Ecosystem
                </span>
              </div>
              <p className="text-xs text-slate-500">Anti-Tampering Cryptographic Vault & AI Voice Outreach</p>
            </div>
          </div>

          {/* Staff Context & Google Auth Button */}
          <div className="flex items-center gap-3">
            {/* Active Staff Role Pill */}
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 hover:border-sky-300 transition-all cursor-pointer shadow-xs"
            >
              <User className="h-4 w-4 text-sky-600" />
              <div className="text-left leading-tight">
                <div className="font-bold flex items-center gap-1.5">
                  <span>{profile.displayName}</span>
                  <span className={`rounded px-1.5 py-0.2 text-[9px] font-bold uppercase border ${profile.badgeColor}`}>
                    {profile.role}
                  </span>
                </div>
                <div className="text-[10px] text-slate-500 truncate max-w-[160px]">{profile.tenantName}</div>
              </div>
            </button>

            {/* Tenant Switcher */}
            <div className="hidden md:flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700">
              <Building2 className="h-4 w-4 text-sky-600" />
              <select
                value={selectedTenant}
                onChange={(e) => setSelectedTenant(e.target.value)}
                className="bg-transparent font-semibold text-slate-900 focus:outline-none cursor-pointer"
              >
                <option value="TENANT-CLINIC-METRO">Metropolitan Health (ID: 0812)</option>
                <option value="TENANT-STJUDE-CARDIO">St. Jude Heart Institute (ID: 4402)</option>
              </select>
            </div>

            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800 transition-all cursor-pointer shadow-xs"
            >
              <KeyRound className="h-3.5 w-3.5 text-sky-400" />
              <span>Google Auth & RBAC</span>
            </button>
          </div>
        </div>

        {/* Clean Category Navigation Tabs */}
        <div className="border-t border-slate-200/80 bg-slate-50/60 px-4 sm:px-6">
          <div className="mx-auto flex max-w-7xl space-x-1 overflow-x-auto py-2 no-scrollbar">
            <button
              onClick={() => setActiveTab('voice')}
              className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'voice'
                  ? 'bg-sky-600 text-white shadow-xs font-bold'
                  : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
              }`}
            >
              <PhoneCall className="h-4 w-4" />
              AI Voice Engine & Webhooks
            </button>

            <button
              onClick={() => setActiveTab('simulator')}
              className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'simulator'
                  ? 'bg-sky-600 text-white shadow-xs font-bold'
                  : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
              }`}
            >
              <Lock className="h-4 w-4" />
              Anti-Tampering Cryptographic Vault
            </button>

            <button
              onClick={() => setActiveTab('architecture')}
              className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'architecture'
                  ? 'bg-sky-600 text-white shadow-xs font-bold'
                  : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
              }`}
            >
              <Activity className="h-4 w-4" />
              System Architecture
            </button>

            <button
              onClick={() => setActiveTab('schema')}
              className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'schema'
                  ? 'bg-sky-600 text-white shadow-xs font-bold'
                  : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
              }`}
            >
              <Database className="h-4 w-4" />
              Database Schema & RLS
            </button>

            <button
              onClick={() => setActiveTab('techstack')}
              className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'techstack'
                  ? 'bg-sky-600 text-white shadow-xs font-bold'
                  : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
              }`}
            >
              <Code2 className="h-4 w-4" />
              Production Deployment
            </button>
          </div>
        </div>
      </header>

      {/* Auth Modal */}
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </>
  );
}
