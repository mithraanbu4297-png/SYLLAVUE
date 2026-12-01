'use client';

import React, { useState, useEffect } from 'react';
import { Settings, CheckCircle2, Shield, Bot, Database, RefreshCw, Server, AlertCircle, Cloud } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { AdminSidebar } from '@/components/layout/AdminSidebar';

export default function AdminSettingsPage() {
  const [coursePassThreshold, setCoursePassThreshold] = useState(70);
  const [finalExamPassThreshold, setFinalExamPassThreshold] = useState(75);
  const [geminiKeyInput, setGeminiKeyInput] = useState('');
  const [saved, setSaved] = useState(false);

  // MongoDB Seeding State
  const [seeding, setSeeding] = useState(false);
  const [seedResult, setSeedResult] = useState<any>(null);
  const [seedError, setSeedError] = useState<string | null>(null);

  // Cloudinary status
  const [cloudinary, setCloudinary] = useState<any>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/admin/cloudinary')
      .then((r) => r.json())
      .then((d) => setCloudinary(d?.cloudinary || null))
      .catch(() => {});

    fetch('/api/admin/settings')
      .then((r) => r.json())
      .then((d) => {
        if (d?.settings) {
          setCoursePassThreshold(d.settings.coursePassThreshold);
          setFinalExamPassThreshold(d.settings.finalExamPassThreshold);
        }
      })
      .catch(() => {});
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ coursePassThreshold, finalExamPassThreshold }),
      });
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch {
      // keep values in the form so the admin can retry
    } finally {
      setSaving(false);
    }
  };

  const handleSeedDatabase = async () => {
    setSeeding(true);
    setSeedResult(null);
    setSeedError(null);

    try {
      const res = await fetch('/api/admin/seed', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Database seeding failed');
      }
      setSeedResult(data);
    } catch (err: any) {
      setSeedError(err.message);
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      <div className="flex-1 flex">
        <div className="hidden md:block">
          <AdminSidebar />
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-navy-900 tracking-tight font-display">
              Platform & Database Settings
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Configure the MongoDB database, system parameters, AI integration, and passing thresholds.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            {saved && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> Platform configuration saved successfully!
              </div>
            )}

            {/* MongoDB Database Operations Section */}
            <div className="space-y-4 pb-6 border-b border-slate-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Database className="w-5 h-5 text-emerald-600" />
                  <h3 className="text-base font-bold text-navy-900">MongoDB Database</h3>
                </div>
                <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-bold border border-slate-200">
                  <span className="w-2 h-2 rounded-full bg-slate-400" />
                  Configured via env
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-slate-500 font-semibold">Connection String:</span>
                  <span className="font-mono font-bold text-navy-900 text-right">
                    MONGODB_URI (.env.local)
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                <span className="text-xs text-slate-500">
                  Seed or sync all 50 courses, official exams, and vocabulary collections into the database configured in MONGODB_URI.
                </span>
                <button
                  onClick={handleSeedDatabase}
                  disabled={seeding}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-all flex items-center gap-2 shrink-0 disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${seeding ? 'animate-spin' : ''}`} />
                  <span>{seeding ? 'Seeding database...' : 'Seed / Sync MongoDB'}</span>
                </button>
              </div>

              {seedResult && (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs space-y-2 animate-fadeIn">
                  <div className="flex items-center gap-2 font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>{seedResult.message}</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-center font-semibold">
                    <div className="bg-white/80 p-2 rounded-lg border border-emerald-200">
                      Users: {seedResult.stats?.users}
                    </div>
                    <div className="bg-white/80 p-2 rounded-lg border border-emerald-200">
                      Courses: {seedResult.stats?.courses}
                    </div>
                    <div className="bg-white/80 p-2 rounded-lg border border-emerald-200">
                      Vocabulary: {seedResult.stats?.vocabulary}
                    </div>
                    <div className="bg-white/80 p-2 rounded-lg border border-emerald-200">
                      Exams: {seedResult.stats?.exams}
                    </div>
                  </div>
                </div>
              )}

              {seedError && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{seedError}</span>
                </div>
              )}
            </div>

            {/* AI Service Configuration */}
            <div className="space-y-3 pb-6 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Bot className="w-5 h-5 text-brand-purple" />
                <h3 className="text-base font-bold text-navy-900">Google Gemini AI Engine</h3>
              </div>
              <p className="text-xs text-slate-500">
                Powers AI Assistant, Writing Evaluation, Speech Pronunciation, and Conversation Roleplay.
              </p>

              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                  Gemini API Key (Environment or Override):
                </label>
                <input
                  type="password"
                  value={geminiKeyInput}
                  onChange={(e) => setGeminiKeyInput(e.target.value)}
                  placeholder="AIzaSy... (Reads from GEMINI_API_KEY env variable)"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-mono"
                />
                <span className="text-[10px] text-slate-400 block mt-1">
                  ✓ Fallback natural language heuristics engine is active if no key is supplied.
                </span>
              </div>
            </div>

            {/* Cloudinary Media Configuration */}
            <div className="space-y-3 pb-6 border-b border-slate-100">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Cloud className="w-5 h-5 text-brand-blue" />
                  <h3 className="text-base font-bold text-navy-900">Cloudinary Media & Uploads</h3>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold border ${
                    cloudinary?.configured
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}
                >
                  {cloudinary?.configured ? 'Connected' : 'Not configured'}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Stores learner avatars, handwriting canvas snapshots, and speaking practice audio.
              </p>

              {cloudinary?.configured ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-[11px] font-semibold">
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                    <div className="text-slate-400">Cloud</div>
                    <div className="font-mono text-navy-900 truncate">{cloudinary.cloudName}</div>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                    <div className="text-slate-400">Avatars</div>
                    <div className="text-navy-900">{cloudinary.kinds?.avatar?.maxMB} MB</div>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                    <div className="text-slate-400">Handwriting</div>
                    <div className="text-navy-900">{cloudinary.kinds?.handwriting?.maxMB} MB</div>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                    <div className="text-slate-400">Speaking audio</div>
                    <div className="text-navy-900">{cloudinary.kinds?.['speaking-audio']?.maxMB} MB</div>
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
                  Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in .env.local, then restart the server.
                </div>
              )}
            </div>

            {/* Assessment Passing Criteria */}
            <div className="space-y-4 pb-6 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-brand-blue" />
                <h3 className="text-base font-bold text-navy-900">Assessment Passing Thresholds</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <label className="text-xs font-bold text-navy-900 block">Course Test Passing Threshold:</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={coursePassThreshold}
                      onChange={(e) => setCoursePassThreshold(Number(e.target.value))}
                      className="w-20 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold"
                    />
                    <span className="text-xs text-slate-500 font-bold">%</span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <label className="text-xs font-bold text-navy-900 block">Final Mode Exam Threshold:</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={finalExamPassThreshold}
                      onChange={(e) => setFinalExamPassThreshold(Number(e.target.value))}
                      className="w-20 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold"
                    />
                    <span className="text-xs text-slate-500 font-bold">% (Certification Gate)</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-6 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-xs shadow-sm transition-colors disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Configuration'}
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
