'use client';

import React, { useState } from 'react';
import { POSTGRES_SCHEMA_TABLES, MASTER_FULL_SQL_SCRIPT, SchemaTable } from '@/lib/schema-data';
import { Database, ShieldAlert, Key, Copy, Check, Lock, Table, Code2, Sparkles, Building, ChevronRight } from 'lucide-react';

export function DatabaseSchemaViewer() {
  const [selectedTableId, setSelectedTableId] = useState<string>('tenants');
  const [copiedScript, setCopiedScript] = useState<boolean>(false);
  const [activeTabMode, setActiveTabMode] = useState<'ddl' | 'rls' | 'erd'>('ddl');
  const [simulatedTenant, setSimulatedTenant] = useState<'tenant_a' | 'tenant_b'>('tenant_a');

  const activeTable = POSTGRES_SCHEMA_TABLES.find((t) => t.id === selectedTableId) || POSTGRES_SCHEMA_TABLES[0];

  const copyFullMasterSql = () => {
    navigator.clipboard.writeText(MASTER_FULL_SQL_SCRIPT);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-700">
            <Database className="h-4 w-4" />
            Zero-Trust PostgreSQL & Firestore Blueprint
          </div>
          <h1 className="text-2xl font-bold text-slate-900">
            Multi-Tenant Healthcare Database Schema & RLS
          </h1>
          <p className="text-xs text-slate-600">
            Strict tenant isolation schema with Row-Level Security (RLS) policies preventing cross-clinic data leaks.
          </p>
        </div>

        {/* Copy Master SQL Script Button */}
        <button
          onClick={copyFullMasterSql}
          className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-sky-600/20 transition-all hover:bg-sky-700 cursor-pointer"
        >
          {copiedScript ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copiedScript ? 'Full SQL Schema Copied!' : 'Copy Master SQL DDL Script'}
        </button>
      </div>

      {/* Table Selector Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {POSTGRES_SCHEMA_TABLES.map((table) => (
          <button
            key={table.id}
            onClick={() => setSelectedTableId(table.id)}
            className={`flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              selectedTableId === table.id
                ? 'border-sky-600 bg-sky-50 text-sky-900 shadow-xs'
                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
            }`}
          >
            <Table className="h-4 w-4" />
            <span>{table.name}</span>
            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500 font-mono">
              {table.columnsCount} cols
            </span>
          </button>
        ))}
      </div>

      {/* Main Content Area */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Table Details & Columns Breakdown */}
        <div className="space-y-6 lg:col-span-5">
          {/* Table Overview */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Table className="h-5 w-5 text-sky-600" />
                <span>public.{activeTable.name}</span>
              </h3>
              <span className="rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                RLS ENABLED
              </span>
            </div>

            <p className="text-xs text-slate-700 leading-relaxed">
              {activeTable.description}
            </p>
          </div>

          {/* Table Columns Schema List */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-xs">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Column Definitions & Constraints
            </h4>

            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
              {activeTable.columns.map((col, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-1 font-mono text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{col.name}</span>
                    <span className="rounded bg-sky-100 px-2 py-0.5 text-[10px] text-sky-900 font-bold">
                      {col.type}
                    </span>
                  </div>
                  <div className="text-[10px] text-emerald-700 font-semibold">{col.constraints}</div>
                  <p className="font-sans text-[11px] text-slate-600">{col.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: SQL Code Viewer (DDL vs RLS vs ERD) */}
        <div className="space-y-4 lg:col-span-7">
          {/* Code Mode Tabs */}
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-1.5 shadow-xs">
            <div className="flex items-center gap-1">
              <button
                onClick={() => setActiveTabMode('ddl')}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                  activeTabMode === 'ddl'
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                PostgreSQL SQL DDL
              </button>
              <button
                onClick={() => setActiveTabMode('rls')}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                  activeTabMode === 'rls'
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Row-Level Security Policies
              </button>
              <button
                onClick={() => setActiveTabMode('erd')}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                  activeTabMode === 'erd'
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Multi-Tenant RLS Sandbox
              </button>
            </div>
          </div>

          {/* DDL SQL Viewer */}
          {activeTabMode === 'ddl' && (
            <div className="rounded-2xl border border-slate-200 bg-slate-900 p-5 space-y-3 font-mono text-xs text-white">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2 text-slate-400">
                <span>SQL Schema Script: {activeTable.name}.sql</span>
                <span className="text-[11px] text-sky-400">ANSI SQL 2026 / PostgreSQL 16+</span>
              </div>
              <pre className="overflow-x-auto text-sky-200 leading-relaxed font-mono text-[11px] p-2 bg-slate-950 rounded-xl">
                {activeTable.sql}
              </pre>
            </div>
          )}

          {/* RLS Policies Viewer */}
          {activeTabMode === 'rls' && (
            <div className="rounded-2xl border border-slate-200 bg-slate-900 p-5 space-y-3 font-mono text-xs text-white">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2 text-slate-400">
                <span>PostgreSQL RLS Security Policies: {activeTable.name}</span>
                <span className="text-[11px] text-emerald-400">Zero-Trust Partitioning</span>
              </div>
              <pre className="overflow-x-auto text-cyan-200 leading-relaxed font-mono text-[11px] p-2 bg-slate-950 rounded-xl">
                {activeTable.rlsPoliciesSql}
              </pre>
            </div>
          )}

          {/* Multi-Tenant RLS Sandbox Interactive Demo */}
          {activeTabMode === 'erd' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 font-sans text-xs shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div className="flex items-center gap-2 font-bold text-slate-900">
                  <Building className="h-4 w-4 text-sky-600" />
                  <span>RLS Tenant Isolation Simulator</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSimulatedTenant('tenant_a')}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                      simulatedTenant === 'tenant_a'
                        ? 'bg-sky-600 text-white font-bold'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    Context: Metropolitan Health (Tenant A)
                  </button>
                  <button
                    onClick={() => setSimulatedTenant('tenant_b')}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                      simulatedTenant === 'tenant_b'
                        ? 'bg-sky-600 text-white font-bold'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    Context: St. Jude Heart (Tenant B)
                  </button>
                </div>
              </div>

              <div className="rounded-xl bg-slate-900 p-4 border border-slate-800 font-mono space-y-2 text-white">
                <div className="text-slate-400">&#47;&#47; Executed Query with PostgreSQL RLS Session Variable</div>
                <div className="text-sky-300">
                  SET LOCAL app.current_tenant_id = &apos;{simulatedTenant === 'tenant_a' ? '0812-METRO' : '4402-STJUDE'}&apos;;
                </div>
                <div className="text-slate-200">
                  SELECT * FROM medical_records WHERE is_tamper_flagged = FALSE;
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 p-4 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between font-bold text-slate-900 border-b border-slate-200 pb-2">
                  <span>Filtered Query Output</span>
                  <span className="text-emerald-700 font-mono">
                    {simulatedTenant === 'tenant_a' ? 'Returned 1 Record (Tenant A)' : 'Returned 1 Record (Tenant B)'}
                  </span>
                </div>

                {simulatedTenant === 'tenant_a' ? (
                  <div className="p-3 rounded-lg bg-white border border-sky-300 space-y-1 shadow-xs">
                    <div className="font-bold text-sky-900">Record REC-2026-88192 (Eleanor Vance)</div>
                    <p className="text-slate-600">Clinic: Metropolitan Health Systems | Test: Lipid Panel</p>
                    <p className="text-[10px] text-emerald-700 font-mono font-semibold">Zero-Trust Guarantee: St. Jude records automatically filtered out by PostgreSQL engine.</p>
                  </div>
                ) : (
                  <div className="p-3 rounded-lg bg-white border border-sky-300 space-y-1 shadow-xs">
                    <div className="font-bold text-sky-900">Record REC-2026-90114 (Marcus Sterling)</div>
                    <p className="text-slate-600">Clinic: St. Jude Heart Institute | Test: Troponin Biomarker</p>
                    <p className="text-[10px] text-emerald-700 font-mono font-semibold">Zero-Trust Guarantee: Metropolitan Health records completely invisible.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
