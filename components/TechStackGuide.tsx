'use client';

import React, { useState } from 'react';
import { TECH_STACK_DATA } from '@/lib/tech-stack-data';
import { Code2, Cpu, Smartphone, PhoneCall, Copy, Check, ShieldCheck, CheckCircle2, Rocket, ExternalLink } from 'lucide-react';

export function TechStackGuide() {
  const [selectedCategory, setSelectedCategory] = useState<string>('crypto-backend');
  const [copiedIndex, setCopiedIndex] = useState<string | null>(null);

  const activeCategory = TECH_STACK_DATA.find((c) => c.id === selectedCategory) || TECH_STACK_DATA[0];

  const handleCopyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedIndex(id);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-700">
            <Code2 className="h-4 w-4" />
            Phase 1 Technical Stack & Code Blueprints
          </div>
          <h1 className="text-2xl font-bold text-slate-900">
            SDK Recommendations & Vercel Deployment Blueprint
          </h1>
          <p className="text-xs text-slate-600">
            Modular, production-ready code templates for Node.js, Python, React Native, and Vapi / Retell AI voice telephony.
          </p>
        </div>
      </div>

      {/* Vercel Deployment Instructions Header Box */}
      <div className="rounded-2xl border border-sky-200 bg-sky-50 p-5 space-y-3 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-sky-950 text-sm">
            <Rocket className="h-5 w-5 text-sky-600" />
            <span>Vercel Deployment Checklist & Environment Variables</span>
          </div>
          <span className="rounded-full bg-sky-600 text-white px-3 py-1 text-xs font-bold">100% COMPATIBLE</span>
        </div>
        <p className="text-xs text-slate-700 leading-relaxed">
          This full-stack Next.js application is engineered specifically for seamless 1-click deployment on Vercel. Follow these environment variable configurations in your Vercel Project Settings:
        </p>
        <div className="grid gap-2 sm:grid-cols-2 font-mono text-[11px]">
          <div className="p-2.5 rounded-lg bg-white border border-sky-200 text-slate-800">
            <div className="font-bold text-sky-900">Client-Side (Public in Browser):</div>
            <div className="mt-1 text-slate-600 space-y-1">
              <div><code>NEXT_PUBLIC_FIREBASE_API_KEY</code></div>
              <div><code>NEXT_PUBLIC_FIREBASE_PROJECT_ID</code></div>
              <div><code>NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET</code></div>
            </div>
          </div>
          <div className="p-2.5 rounded-lg bg-white border border-sky-200 text-slate-800">
            <div className="font-bold text-sky-900">Server-Side (Private Secrets):</div>
            <div className="mt-1 text-slate-600 space-y-1">
              <div><code>FIREBASE_PRIVATE_KEY</code></div>
              <div><code>FIREBASE_CLIENT_EMAIL</code></div>
              <div><code>VAPI_API_KEY</code></div>
            </div>
          </div>
        </div>
      </div>

      {/* Category Selection Tabs */}
      <div className="grid gap-3 sm:grid-cols-3">
        {TECH_STACK_DATA.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`rounded-2xl border p-5 text-left transition-all cursor-pointer shadow-xs ${
              selectedCategory === cat.id
                ? 'border-sky-600 bg-sky-50 ring-2 ring-sky-400/30 font-semibold'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between pb-2">
              <span className="text-xs font-bold text-sky-800 uppercase tracking-wider">
                {cat.id === 'crypto-backend' && '1. Backend Cryptography'}
                {cat.id === 'mobile-react-native' && '2. Mobile Portal'}
                {cat.id === 'voice-ai-integration' && '3. Vapi / Retell Voice'}
              </span>
            </div>
            <h3 className="text-sm font-bold text-slate-900">{cat.title}</h3>
            <p className="mt-1 text-xs text-slate-600 line-clamp-2">{cat.subtitle}</p>
          </button>
        ))}
      </div>

      {/* Recommended SDKs Grid */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Recommended Production Libraries & SDKs
        </h3>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {activeCategory.recommendations.map((rec, i) => (
            <div key={i} className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 text-xs font-mono">{rec.name}</span>
                <span className="rounded bg-sky-100 px-2 py-0.5 text-[10px] text-sky-900 font-mono font-bold">
                  {rec.version}
                </span>
              </div>
              <div className="text-[11px] font-bold text-sky-800">{rec.role}</div>
              <p className="text-xs text-slate-600 leading-relaxed">{rec.why}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Concrete Code Examples */}
      <div className="space-y-6">
        {activeCategory.codeExamples.map((example, idx) => (
          <div key={idx} className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
            {/* Code Header */}
            <div className="flex items-center justify-between bg-slate-100 px-5 py-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <span className="rounded bg-sky-600 px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                  {example.language}
                </span>
                <span className="font-mono text-xs font-bold text-slate-900">{example.filename}</span>
              </div>

              <button
                onClick={() => handleCopyCode(example.code, `${activeCategory.id}-${idx}`)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-50 transition-all cursor-pointer shadow-xs"
              >
                {copiedIndex === `${activeCategory.id}-${idx}` ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span className="text-emerald-700">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-slate-600" />
                    <span>Copy Code</span>
                  </>
                )}
              </button>
            </div>

            {/* Code Body */}
            <div className="p-5 font-mono text-xs overflow-x-auto text-slate-100 leading-relaxed bg-slate-900">
              <pre>{example.code}</pre>
            </div>

            {/* Explanation Footer */}
            <div className="bg-slate-50 p-4 border-t border-slate-200 text-xs text-slate-700 flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <p>{example.explanation}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
