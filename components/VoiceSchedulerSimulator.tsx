'use client';

import React, { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { PhoneCall, PhoneOff, Mic, Calendar, UserCheck, Activity, CheckCircle2, AlertCircle, Clock, Volume2, MessageSquare, Sparkles, RefreshCw, Link as LinkIcon, Send, Code2, ShieldAlert, KeyRound, Check } from 'lucide-react';

export function VoiceSchedulerSimulator() {
  const { profile, hasPermission } = useAuth();
  const [activePatient, setActivePatient] = useState<'eleanor' | 'marcus'>('eleanor');
  const [callState, setCallState] = useState<'idle' | 'calling' | 'connected' | 'completed'>('idle');
  const [transcriptLogs, setTranscriptLogs] = useState<{ speaker: 'AI' | 'PATIENT'; text: string; time: string }[]>([]);
  const [adherenceStatus, setAdherenceStatus] = useState<'PENDING' | 'COMPLIANT' | 'NON_COMPLIANT' | 'RESCHEDULED'>('PENDING');
  const [isGeneratingAiScript, setIsGeneratingAiScript] = useState<boolean>(false);
  const [customAiScript, setCustomAiScript] = useState<string>('');

  // Vapi API Live Trigger State
  const [isTriggeringVapiApi, setIsTriggeringVapiApi] = useState<boolean>(false);
  const [vapiApiResult, setVapiApiResult] = useState<any>(null);
  const [activeSubTab, setActiveSubTab] = useState<'interactive' | 'vapi-api' | 'webhook-tester'>('interactive');

  // Webhook Test State
  const [webhookTestType, setWebhookTestType] = useState<'confirmed' | 'reschedule' | 'side_effect'>('confirmed');
  const [isSendingWebhook, setIsSendingWebhook] = useState<boolean>(false);
  const [webhookResult, setWebhookResult] = useState<any>(null);

  const patients = {
    eleanor: {
      name: 'Eleanor Vance',
      phone: '+1 (555) 019-8821',
      clinic: 'Metropolitan Health Systems',
      test: 'Comprehensive Lipid Profile',
      flagged: 'Elevated LDL (110 mg/dL)',
      notes: 'Confirm daily Atorvastatin 10mg adherence and schedule routine 30-day follow-up.',
    },
    marcus: {
      name: 'Marcus Sterling',
      phone: '+1 (555) 019-4402',
      clinic: 'St. Jude Heart Institute',
      test: 'Cardiac Biomarker Troponin Panel',
      flagged: 'Troponin Normal (0.01 ng/mL)',
      notes: 'Conduct 48-hour post-chest pain check. Ensure patient has no recurring angina symptoms.',
    },
  };

  const currentPatient = patients[activePatient];

  const handleStartCall = () => {
    setCallState('calling');
    setTranscriptLogs([]);
    setAdherenceStatus('PENDING');

    setTimeout(() => {
      setCallState('connected');
      const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      setTranscriptLogs([
        {
          speaker: 'AI',
          text: `Hello, this is Nurse Sarah from ${currentPatient.clinic} calling for ${currentPatient.name}. Am I speaking with ${currentPatient.name}?`,
          time: timeNow,
        },
      ]);
    }, 1500);
  };

  const handlePatientResponse = (responseType: 'compliant' | 'non_compliant' | 'reschedule') => {
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    if (responseType === 'compliant') {
      setTranscriptLogs((prev) => [
        ...prev,
        { speaker: 'PATIENT', text: `Yes, this is ${currentPatient.name}. I've been taking my medication every morning as prescribed.`, time: timeNow },
        { speaker: 'AI', text: `Wonderful! Your latest lab results show great progress. We've logged your adherence in your Certis Cryptographic Vault. Have a great day!`, time: timeNow },
      ]);
      setAdherenceStatus('COMPLIANT');
      setTimeout(() => setCallState('completed'), 2000);
    } else if (responseType === 'non_compliant') {
      setTranscriptLogs((prev) => [
        ...prev,
        { speaker: 'PATIENT', text: `Actually, I stopped taking it two days ago because I felt slight muscle soreness.`, time: timeNow },
        { speaker: 'AI', text: `Thank you for telling me. I have flagged this side effect for Dr. Evans. An urgent callback task has been created in your clinic portal.`, time: timeNow },
      ]);
      setAdherenceStatus('NON_COMPLIANT');
      setTimeout(() => setCallState('completed'), 2000);
    } else if (responseType === 'reschedule') {
      setTranscriptLogs((prev) => [
        ...prev,
        { speaker: 'PATIENT', text: `I need to move my follow-up appointment to next Tuesday if possible.`, time: timeNow },
        { speaker: 'AI', text: `Certainly! I am executing our automated calendar function. I've reserved Tuesday, July 28th at 10:00 AM for you. Confirmation sent via SMS.`, time: timeNow },
      ]);
      setAdherenceStatus('RESCHEDULED');
      setTimeout(() => setCallState('completed'), 2000);
    }
  };

  const handleEndCall = () => {
    setCallState('completed');
  };

  // Trigger Vapi REST API Call
  const handleTriggerVapiApiCall = async () => {
    setIsTriggeringVapiApi(true);
    setVapiApiResult(null);
    try {
      const res = await fetch('/api/v1/voice/call', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientName: currentPatient.name,
          phoneNumber: currentPatient.phone,
          appointmentDate: '2026-07-28T10:00:00Z',
          reason: currentPatient.notes,
          vapiApiKeyOverride: '155ffb65-b332-4c7a-9bf4-80adfd012130',
          agentIdOverride: '02ec3cea-9179-4566-88b0-da931bd31af8',
        }),
      });
      const data = await res.json();
      setVapiApiResult(data);
    } catch (err: any) {
      setVapiApiResult({ error: err.message || 'Failed to connect to Vapi API' });
    } finally {
      setIsTriggeringVapiApi(false);
    }
  };

  // Test Webhook Auto-Database Sync
  const handleTestWebhook = async () => {
    setIsSendingWebhook(true);
    setWebhookResult(null);

    let testTranscript = 'Yes, this is Eleanor Vance. I have been taking my medication as prescribed every day.';
    if (webhookTestType === 'reschedule') {
      testTranscript = 'I need to reschedule my appointment to next Friday at 10 AM.';
    } else if (webhookTestType === 'side_effect') {
      testTranscript = 'I stopped taking the medication because I experienced muscle soreness and headache.';
    }

    try {
      const res = await fetch('/api/v1/vapi-webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: {
            type: 'end-of-call-report',
            call: {
              id: `CALL-VAPI-${Math.floor(100000 + Math.random() * 900000)}`,
              customer: { name: currentPatient.name, number: currentPatient.phone },
            },
            transcript: testTranscript,
            analysis: {
              summary: `Vapi AI Outreach completed for ${currentPatient.name}. Vocal response parsed: "${testTranscript}".`,
            },
          },
        }),
      });
      const data = await res.json();
      setWebhookResult(data);
    } catch (err: any) {
      setWebhookResult({ error: err.message || 'Failed to execute webhook test' });
    } finally {
      setIsSendingWebhook(false);
    }
  };

  const handleGenerateScriptWithGemini = async () => {
    setIsGeneratingAiScript(true);
    try {
      const res = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'generate_voice_script',
          payload: {
            patientName: currentPatient.name,
            reason: `${currentPatient.test} follow-up (${currentPatient.flagged})`,
            notes: currentPatient.notes,
          },
        }),
      });
      const data = await res.json();
      setCustomAiScript(data.script || 'Generated clinical voice script ready.');
    } catch (err) {
      setCustomAiScript('Generated default Vapi/Retell AI speech script.');
    } finally {
      setIsGeneratingAiScript(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-700">
            <PhoneCall className="h-4 w-4" />
            Vapi AI Voice Engine & Webhook Handler
          </div>
          <h1 className="text-2xl font-bold text-slate-900">
            Phase 3: AI Voice Scheduling & Webhook Engine
          </h1>
          <p className="text-xs text-slate-600">
            Connected to Vapi Agent <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-slate-900 font-bold">02ec3cea-9179-4566-88b0-da931bd31af8</code> with Vapi Key <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-slate-900 font-bold">155ffb...2130</code>.
          </p>
        </div>

        {/* Staff RBAC Context Badge */}
        <div className="flex items-center gap-3">
          <div className="text-right text-xs">
            <span className="text-slate-500 font-medium">Logged in Staff Context:</span>
            <div className="font-bold text-slate-900 flex items-center justify-end gap-1.5">
              <span>{profile.displayName}</span>
              <span className={`rounded border px-2 py-0.5 text-[10px] font-bold ${profile.badgeColor}`}>
                {profile.role}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Sub-Tab Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveSubTab('interactive')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
            activeSubTab === 'interactive'
              ? 'bg-sky-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <PhoneCall className="h-4 w-4" />
          <span>Interactive Telephony Call Console</span>
        </button>

        <button
          onClick={() => setActiveSubTab('vapi-api')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
            activeSubTab === 'vapi-api'
              ? 'bg-sky-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Send className="h-4 w-4" />
          <span>Vapi REST API JSON Trigger Payload</span>
        </button>

        <button
          onClick={() => setActiveSubTab('webhook-tester')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
            activeSubTab === 'webhook-tester'
              ? 'bg-sky-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Code2 className="h-4 w-4" />
          <span>Vapi Webhook Auto-Database Sync Tester</span>
        </button>
      </div>

      {/* TAB 1: INTERACTIVE TELEPHONY CONSOLE */}
      {activeSubTab === 'interactive' && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Column: Interactive Phone Console */}
          <div className="space-y-4 lg:col-span-7">
            {/* Target Patient Selector */}
            <div className="flex items-center justify-between rounded-xl bg-slate-100 p-2 border border-slate-200 text-xs">
              <span className="font-bold text-slate-700 px-2">Select Patient Outreach Target:</span>
              <div className="flex gap-1">
                <button
                  onClick={() => { setActivePatient('eleanor'); setCallState('idle'); }}
                  className={`rounded-lg px-3 py-1.5 font-bold transition-all cursor-pointer ${
                    activePatient === 'eleanor' ? 'bg-sky-600 text-white shadow-xs' : 'bg-white text-slate-700'
                  }`}
                >
                  Eleanor Vance (Lipid Panel)
                </button>
                <button
                  onClick={() => { setActivePatient('marcus'); setCallState('idle'); }}
                  className={`rounded-lg px-3 py-1.5 font-bold transition-all cursor-pointer ${
                    activePatient === 'marcus' ? 'bg-sky-600 text-white shadow-xs' : 'bg-white text-slate-700'
                  }`}
                >
                  Marcus Sterling (Troponin)
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-6 shadow-xs">
              {/* Call Status Header */}
              <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Outreach Target</span>
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <UserCheck className="h-5 w-5 text-sky-600" />
                    <span>{currentPatient.name}</span>
                  </h3>
                  <p className="text-xs text-slate-500 font-mono">{currentPatient.phone} • {currentPatient.clinic}</p>
                </div>

                {/* Call Control Button */}
                {callState === 'idle' && (
                  <button
                    onClick={handleStartCall}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700 transition-all cursor-pointer"
                  >
                    <PhoneCall className="h-4 w-4" />
                    Initiate AI Voice Outreach
                  </button>
                )}

                {callState === 'calling' && (
                  <div className="flex items-center gap-2 rounded-xl bg-amber-50 border border-amber-300 px-4 py-2 text-xs font-bold text-amber-900 animate-pulse">
                    <RefreshCw className="h-4 w-4 animate-spin text-amber-700" />
                    Dialing Vapi Gateway...
                  </div>
                )}

                {callState === 'connected' && (
                  <button
                    onClick={handleEndCall}
                    className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 transition-all cursor-pointer"
                  >
                    <PhoneOff className="h-4 w-4" />
                    Terminate Call
                  </button>
                )}

                {callState === 'completed' && (
                  <button
                    onClick={handleStartCall}
                    className="inline-flex items-center gap-2 rounded-xl bg-slate-100 border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-200 cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Restart Telephony Call
                  </button>
                )}
              </div>

              {/* Audio Waveform Graphic */}
              <div className="rounded-xl bg-slate-900 p-4 border border-slate-800 flex items-center justify-between text-white">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-full ${callState === 'connected' ? 'bg-emerald-500 text-slate-950 animate-bounce' : 'bg-slate-800 text-slate-400'}`}>
                    <Mic className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-200">
                      {callState === 'connected' ? 'Vapi Deepgram Medical STT Transcribing...' : 'Telephony Audio Stream'}
                    </span>
                    <p className="text-[10px] text-slate-400">Sample Rate: 24,000Hz • Sub-500ms Duplex Latency</p>
                  </div>
                </div>

                {callState === 'connected' && (
                  <div className="flex items-end gap-1 h-6">
                    <span className="w-1 bg-sky-400 h-full animate-pulse"></span>
                    <span className="w-1 bg-emerald-400 h-3 animate-pulse delay-75"></span>
                    <span className="w-1 bg-teal-400 h-5 animate-pulse delay-150"></span>
                    <span className="w-1 bg-sky-300 h-2 animate-pulse"></span>
                  </div>
                )}
              </div>

              {/* Live Interactive Call Transcript */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                  <span className="flex items-center gap-1.5">
                    <MessageSquare className="h-4 w-4 text-sky-600" />
                    Live Call Transcript Stream
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">HIPAA Encrypted Channel</span>
                </div>

                <div className="min-h-[220px] max-h-[300px] overflow-y-auto rounded-xl bg-slate-900 p-4 border border-slate-800 space-y-3 text-xs font-sans">
                  {transcriptLogs.length === 0 ? (
                    <div className="flex h-44 flex-col items-center justify-center text-slate-500 space-y-2">
                      <PhoneCall className="h-8 w-8 text-slate-700" />
                      <p>Click &quot;Initiate AI Voice Outreach&quot; to test the proactive telephony call.</p>
                    </div>
                  ) : (
                    transcriptLogs.map((log, idx) => (
                      <div
                        key={idx}
                        className={`flex flex-col gap-1 rounded-lg p-3 ${
                          log.speaker === 'AI'
                            ? 'bg-sky-950 border border-sky-800 text-sky-200 ml-0 mr-6'
                            : 'bg-slate-800 border border-slate-700 text-slate-200 ml-6 mr-0'
                        }`}
                      >
                        <div className="flex items-center justify-between font-bold text-[11px]">
                          <span>{log.speaker === 'AI' ? 'Nurse Sarah (Certis AI Agent)' : currentPatient.name}</span>
                          <span className="font-mono text-[10px] opacity-60">{log.time}</span>
                        </div>
                        <p className="leading-relaxed">{log.text}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Interactive Response Branching Selector */}
              {callState === 'connected' && (
                <div className="rounded-xl border border-sky-200 bg-sky-50 p-4 space-y-2">
                  <span className="text-xs font-bold text-sky-900">Simulate Patient Speech Response:</span>
                  <div className="grid gap-2 sm:grid-cols-3">
                    <button
                      onClick={() => handlePatientResponse('compliant')}
                      className="rounded-lg bg-emerald-600 p-2.5 text-xs font-bold text-white hover:bg-emerald-700 text-left cursor-pointer shadow-xs"
                    >
                      1. &quot;Taking med daily as prescribed&quot;
                    </button>
                    <button
                      onClick={() => handlePatientResponse('non_compliant')}
                      className="rounded-lg bg-amber-600 p-2.5 text-xs font-bold text-white hover:bg-amber-700 text-left cursor-pointer shadow-xs"
                    >
                      2. &quot;Stopped med due to side effects&quot;
                    </button>
                    <button
                      onClick={() => handlePatientResponse('reschedule')}
                      className="rounded-lg bg-sky-600 p-2.5 text-xs font-bold text-white hover:bg-sky-700 text-left cursor-pointer shadow-xs"
                    >
                      3. &quot;Need to reschedule follow-up&quot;
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Adherence Log & Gemini Script Synth */}
          <div className="space-y-6 lg:col-span-5">
            {/* Adherence State Result Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-xs">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Activity className="h-4 w-4 text-sky-600" />
                <span>Real-Time Adherence & Firestore Sync</span>
              </h3>

              <div className="rounded-xl bg-slate-50 p-4 border border-slate-200 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600 font-medium">Adherence Status:</span>
                  <span
                    className={`rounded-full px-3 py-1 font-bold ${
                      adherenceStatus === 'COMPLIANT'
                        ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                        : adherenceStatus === 'NON_COMPLIANT'
                        ? 'bg-red-100 text-red-900 border border-red-300'
                        : adherenceStatus === 'RESCHEDULED'
                        ? 'bg-sky-100 text-sky-900 border border-sky-300'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {adherenceStatus}
                  </span>
                </div>

                <div className="border-t border-slate-200 pt-2 space-y-1 text-[11px] text-slate-700">
                  <p><span className="text-slate-500 font-semibold">Flagged Result:</span> {currentPatient.flagged}</p>
                  <p><span className="text-slate-500 font-semibold">Clinical Protocol:</span> {currentPatient.notes}</p>
                </div>

                {adherenceStatus === 'RESCHEDULED' && (
                  <div className="rounded-lg bg-sky-100 border border-sky-300 p-3 space-y-1 text-sky-950">
                    <div className="flex items-center gap-2 font-bold">
                      <Calendar className="h-4 w-4 text-sky-700" />
                      <span>Rescheduled Appointment Confirmed</span>
                    </div>
                    <p>New Slot: Tuesday, July 28, 2026 at 10:00 AM</p>
                    <p className="text-[10px] text-emerald-800 font-semibold font-mono">Updated voice_appointments table in Firestore.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Gemini AI Voice Script Generator Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-slate-900 text-xs">
                  <Sparkles className="h-4 w-4 text-sky-600" />
                  <span>Gemini Voice Prompt Synthesizer</span>
                </div>
                <button
                  onClick={handleGenerateScriptWithGemini}
                  disabled={isGeneratingAiScript}
                  className="rounded-lg bg-sky-600 px-3 py-1 text-xs font-bold text-white hover:bg-sky-700 disabled:opacity-50 cursor-pointer shadow-xs"
                >
                  {isGeneratingAiScript ? 'Generating...' : 'Generate Script'}
                </button>
              </div>

              <div className="rounded-xl bg-slate-900 p-3 border border-slate-800 text-xs font-mono text-slate-200 max-h-48 overflow-y-auto leading-relaxed">
                {customAiScript || 'Click "Generate Script" to synthesize a customized clinical speech script for Vapi AI.'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: VAPI REST API TRIGGER PAYLOAD */}
      {activeSubTab === 'vapi-api' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-6 shadow-xs">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Outbound Voice Call JSON Payload Structure (Vapi API)
              </h3>
              <p className="text-xs text-slate-600">
                Use this exact payload to initiate outbound appointment reminder calls via <code className="font-mono bg-slate-100 px-1 py-0.5 rounded text-sky-800">POST https://api.vapi.ai/call</code>.
              </p>
            </div>

            <button
              onClick={handleTriggerVapiApiCall}
              disabled={isTriggeringVapiApi}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-sky-600/20 hover:bg-sky-700 transition-all cursor-pointer disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              {isTriggeringVapiApi ? 'Connecting to Vapi API...' : 'Execute Outbound Call Trigger API'}
            </button>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Request Payload JSON Box */}
            <div className="rounded-xl bg-slate-900 p-4 border border-slate-800 space-y-2 text-xs font-mono text-white">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2 text-slate-400">
                <span>POST /api/v1/voice/call payload</span>
                <span className="text-sky-400">Vapi REST API 2026</span>
              </div>
              <pre className="text-sky-200 overflow-x-auto text-[11px] leading-relaxed p-2 bg-slate-950 rounded-lg">
{JSON.stringify(
  {
    assistantId: '02ec3cea-9179-4566-88b0-da931bd31af8',
    customer: {
      number: currentPatient.phone,
      name: currentPatient.name,
    },
    assistantOverrides: {
      variableValues: {
        patientName: currentPatient.name,
        appointmentDate: '2026-07-28T10:00:00Z',
        reason: currentPatient.notes,
        clinicName: currentPatient.clinic,
      },
      firstMessage: `Hello, this is Nurse Sarah calling for ${currentPatient.name} regarding your upcoming appointment. Am I speaking with ${currentPatient.name}?`,
    },
  },
  null,
  2
)}
              </pre>
            </div>

            {/* Live API Response Output */}
            <div className="rounded-xl bg-slate-900 p-4 border border-slate-800 space-y-2 text-xs font-mono text-white">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2 text-slate-400">
                <span>Vapi API Response Output</span>
                <span className="text-emerald-400">STATUS: {vapiApiResult ? vapiApiResult.status || '200_OK' : 'READY_TO_TRIGGER'}</span>
              </div>
              <pre className="text-emerald-300 overflow-x-auto text-[11px] leading-relaxed p-2 bg-slate-950 rounded-lg max-h-[300px]">
{vapiApiResult
  ? JSON.stringify(vapiApiResult, null, 2)
  : '// Click "Execute Outbound Call Trigger API" above to send the live request using Vapi API Key: 155ffb65-b332-4c7a-9bf4-80adfd012130'}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: WEBHOOK AUTO-DATABASE SYNC TESTER */}
      {activeSubTab === 'webhook-tester' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-6 shadow-xs">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Vapi Webhook Endpoint: Automatic Database Sync Tester
              </h3>
              <p className="text-xs text-slate-600">
                Test how <code className="font-mono bg-slate-100 px-1 py-0.5 rounded text-sky-800">/api/v1/vapi-webhook</code> parses patient vocal responses and automatically updates Firestore and PostgreSQL tables.
              </p>
            </div>

            <button
              onClick={handleTestWebhook}
              disabled={isSendingWebhook}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700 transition-all cursor-pointer disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              {isSendingWebhook ? 'Processing Webhook...' : 'Simulate Incoming Vapi Webhook Event'}
            </button>
          </div>

          {/* Webhook Vocal Response Selector */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-700">Select Patient Vocal Response to Test:</span>
            <div className="grid gap-3 sm:grid-cols-3">
              <button
                onClick={() => setWebhookTestType('confirmed')}
                className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                  webhookTestType === 'confirmed'
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-950 font-bold ring-2 ring-emerald-300'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                <div className="text-xs font-bold">1. Confirmed Adherence</div>
                <p className="text-[11px] text-slate-600 mt-1">&quot;Yes, I have been taking my medication as prescribed.&quot;</p>
              </button>

              <button
                onClick={() => setWebhookTestType('reschedule')}
                className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                  webhookTestType === 'reschedule'
                    ? 'border-sky-600 bg-sky-50 text-sky-950 font-bold ring-2 ring-sky-300'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                <div className="text-xs font-bold">2. Reschedule Request</div>
                <p className="text-[11px] text-slate-600 mt-1">&quot;Please reschedule my appointment to next Friday.&quot;</p>
              </button>

              <button
                onClick={() => setWebhookTestType('side_effect')}
                className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                  webhookTestType === 'side_effect'
                    ? 'border-red-600 bg-red-50 text-red-950 font-bold ring-2 ring-red-300'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                <div className="text-xs font-bold">3. Side Effect / Non-Compliant</div>
                <p className="text-[11px] text-slate-600 mt-1">&quot;I stopped taking it because I had muscle soreness.&quot;</p>
              </button>
            </div>
          </div>

          {/* Webhook Response JSON Output Box */}
          <div className="rounded-xl bg-slate-900 p-4 border border-slate-800 space-y-2 text-xs font-mono text-white">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 text-slate-400">
              <span>Webhook Processing Audit Receipt</span>
              <span className="text-emerald-400">DB Tables: vapi_calls, patient_adherence, clinic_tasks</span>
            </div>
            <pre className="text-emerald-300 overflow-x-auto text-[11px] leading-relaxed p-2 bg-slate-950 rounded-lg max-h-[300px]">
{webhookResult
  ? JSON.stringify(webhookResult, null, 2)
  : '// Click "Simulate Incoming Vapi Webhook Event" above to send the test payload to /api/v1/vapi-webhook'}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
