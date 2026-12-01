'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  PenTool,
  RotateCcw,
  Sparkles,
  Bot,
  CheckCircle2,
  Volume2,
  Clock,
  History,
  BookOpen,
  Upload,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { LearnerSidebar } from '@/components/layout/LearnerSidebar';
import { CanvasTracing, CanvasTracingHandle } from '@/components/writing/CanvasTracing';
import { dataUrlToBlob, uploadFile } from '@/lib/upload-client';

export default function WritingNotebookPage() {
  const [activeTab, setActiveTab] = useState<'notebook' | 'tracing' | 'spelling' | 'history'>('notebook');
  const [user, setUser] = useState<any>(null);
  const canvasRef = useRef<CanvasTracingHandle | null>(null);

  // Tracing letter
  const [tracingTarget, setTracingTarget] = useState('Aa');
  const [savingTracing, setSavingTracing] = useState(false);
  const [tracingMessage, setTracingMessage] = useState<string | null>(null);

  // Notebook state
  const [notebookPrompt, setNotebookPrompt] = useState('Write about your daily morning routine in 3 to 5 sentences.');
  const [userText, setUserText] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [evaluation, setEvaluation] = useState<any>(null);

  // Spelling / Missing letters state
  const [spellingAnswers, setSpellingAnswers] = useState<Record<string, string>>({});
  const [spellingScore, setSpellingScore] = useState<number | null>(null);

  // Writing history loaded from MongoDB
  const [history, setHistory] = useState<any[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const loadHistory = () => {
    setHistoryLoading(true);
    fetch('/api/user/submissions?type=writing&limit=30')
      .then((r) => r.json())
      .then((d) => setHistory(Array.isArray(d?.writing) ? d.writing : []))
      .catch(() => {})
      .finally(() => setHistoryLoading(false));
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleSaveTracing = async () => {
    const dataUrl = canvasRef.current?.toDataURL();
    if (!dataUrl) {
      setTracingMessage('Nothing to save yet — trace the letter first.');
      return;
    }

    setSavingTracing(true);
    setTracingMessage(null);
    try {
      const asset = await uploadFile(dataUrlToBlob(dataUrl), 'handwriting', 'tracing.png');
      const res = await fetch('/api/writing/tracing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target: tracingTarget,
          imageUrl: asset.url,
          imagePublicId: asset.publicId,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save your handwriting.');
      setTracingMessage('Handwriting saved to your gallery!');
      loadHistory();
    } catch (err: any) {
      setTracingMessage(err.message || 'Upload failed.');
    } finally {
      setSavingTracing(false);
    }
  };

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => {
        if (d?.user) {
          setUser(d.user);
          if (d.user.selectedMode === 'newbie') {
            setActiveTab('tracing');
            setNotebookPrompt('Write 3 sentences: (1) My name is..., (2) I live in..., (3) I like...');
          }
        }
      })
      .catch(() => {});
  }, []);

  const handleAnalyze = async () => {
    if (!userText.trim()) {
      alert('Please write something in your notebook before submitting for AI review.');
      return;
    }

    setAnalyzing(true);
    try {
      const res = await fetch('/api/ai/writing-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: userText,
          promptTitle: notebookPrompt,
          taskType: 'notebook',
          mode: user?.selectedMode || 'newbie',
        }),
      });
      const data = await res.json();
      if (data?.evaluation) {
        setEvaluation(data.evaluation);
        loadHistory();
      }
    } catch (e) {
      console.warn(e);
    } finally {
      setAnalyzing(false);
    }
  };

  const checkSpellingDrill = () => {
    let score = 0;
    const drills = [
      { id: 'd1', answer: 'apple' },
      { id: 'd2', answer: 'friend' },
      { id: 'd3', answer: 'beautiful' },
    ];
    drills.forEach((d) => {
      if (spellingAnswers[d.id]?.trim().toLowerCase() === d.answer) score += 33;
    });
    setSpellingScore(Math.min(100, score + 1));
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      <div className="flex-1 flex">
        <div className="hidden md:block">
          <LearnerSidebar userMode={user?.selectedMode} knownLanguage={user?.knownLanguage} />
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <PenTool className="w-6 h-6 text-brand-purple" />
                <h1 className="text-2xl sm:text-3xl font-black text-navy-900 tracking-tight font-display">
                  {user?.selectedMode === 'newbie' ? 'Special Newbie Writing System' : 'Writing Notebook & AI Lab'}
                </h1>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Develop fine-motor handwriting, stroke formation, spelling, and sentence syntax with AI feedback.
              </p>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center gap-1.5 p-1 bg-white border border-slate-200 rounded-2xl shadow-xs">
              <button
                onClick={() => setActiveTab('tracing')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'tracing' ? 'bg-navy-900 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Canvas Tracing
              </button>
              <button
                onClick={() => setActiveTab('notebook')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'notebook' ? 'bg-navy-900 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Daily Notebook
              </button>
              <button
                onClick={() => setActiveTab('spelling')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'spelling' ? 'bg-navy-900 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Spelling & Blanks
              </button>
              <button
                onClick={() => {
                  setActiveTab('history');
                  loadHistory();
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'history' ? 'bg-navy-900 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                History
              </button>
            </div>
          </div>

          {/* ================= TAB 1: CANVAS TRACING ================= */}
          {activeTab === 'tracing' && (
            <div className="space-y-6">
              <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-navy-900">Digital 4-Line Handwriting Canvas</h3>
                    <p className="text-xs text-slate-500">
                      Practice stroke order and proper letter sizing. Follow the red and blue guidelines.
                    </p>
                  </div>

                  {/* Letter Selection Pills */}
                  <div className="flex flex-wrap gap-1.5">
                    {['Aa', 'Bb', 'Cc', 'Dd', 'Cat', 'Dog', 'Sun'].map((item) => (
                      <button
                        key={item}
                        onClick={() => setTracingTarget(item)}
                        className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                          tracingTarget === item
                            ? 'bg-brand-blue text-white shadow-xs'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>

                <CanvasTracing
                  ref={canvasRef}
                  letterOrWord={tracingTarget}
                  onComplete={() => {
                    // Confetti trigger
                  }}
                />

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-xs text-slate-500">
                    Save a snapshot of your strokes to Cloudinary and review it later in History.
                  </p>
                  <button
                    onClick={handleSaveTracing}
                    disabled={savingTracing}
                    className="px-5 py-2.5 rounded-xl bg-brand-blue hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 disabled:opacity-50"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{savingTracing ? 'Saving to Cloudinary...' : 'Save Handwriting'}</span>
                  </button>
                </div>

                {tracingMessage && (
                  <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 text-brand-blue text-xs font-semibold">
                    {tracingMessage}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================= TAB 2: DAILY NOTEBOOK ================= */}
          {activeTab === 'notebook' && (
            <div className="space-y-6">
              <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
                <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-100 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-brand-blue">
                    Today's Writing Prompt:
                  </span>
                  <div className="text-sm font-bold text-navy-900">{notebookPrompt}</div>
                </div>

                {/* Notebook Textarea with 4-Line style */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                    <span>Your Writing Journal:</span>
                    <span className="text-slate-400 font-normal">
                      Words: {userText.trim().split(/\s+/).filter(Boolean).length}
                    </span>
                  </div>
                  <textarea
                    rows={6}
                    value={userText}
                    onChange={(e) => setUserText(e.target.value)}
                    placeholder="Write your answer here in English... (Don't worry about making mistakes - AI is here to help you learn!)"
                    className="w-full p-4 rounded-2xl border border-slate-200 handwriting-notebook focus:outline-none focus:ring-2 focus:ring-brand-blue/30 text-sm leading-[30px]"
                  />
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    onClick={() => setUserText('')}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-500 hover:bg-slate-50"
                  >
                    Clear Text
                  </button>
                  <button
                    onClick={handleAnalyze}
                    disabled={analyzing}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-brand-blue to-brand-purple hover:opacity-95 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2"
                  >
                    <Bot className="w-4 h-4" />
                    <span>{analyzing ? 'Analyzing with AI...' : 'Analyze Writing & Get Score'}</span>
                  </button>
                </div>
              </div>

              {/* AI Feedback Display */}
              {evaluation && (
                <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-6 animate-fadeIn">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <span className="text-xs font-bold uppercase tracking-wider text-brand-purple flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-amber-500" /> AI Evaluation Results
                    </span>
                    <span className="text-2xl font-black text-brand-blue font-display">
                      {evaluation.score} / 100
                    </span>
                  </div>

                  {/* Improved Version */}
                  <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                      Polished English Version:
                    </span>
                    <div className="text-sm font-bold text-emerald-950 leading-relaxed">
                      "{evaluation.improvedVersion}"
                    </div>
                  </div>

                  {/* Corrections Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Spelling errors */}
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                      <span className="text-xs font-bold text-navy-900 block">
                        Spelling Corrections ({evaluation.spellingErrors.length})
                      </span>
                      {evaluation.spellingErrors.length === 0 ? (
                        <div className="text-xs text-emerald-600 font-semibold">✓ No spelling errors!</div>
                      ) : (
                        evaluation.spellingErrors.map((sp: any, i: number) => (
                          <div key={i} className="text-xs space-y-0.5">
                            <span className="line-through text-red-500 font-bold">{sp.original}</span> →{' '}
                            <strong className="text-emerald-700">{sp.corrected}</strong>
                            <p className="text-[11px] text-slate-500">{sp.explanation}</p>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Grammar errors */}
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                      <span className="text-xs font-bold text-navy-900 block">
                        Grammar Observations ({evaluation.grammarErrors.length})
                      </span>
                      {evaluation.grammarErrors.length === 0 ? (
                        <div className="text-xs text-emerald-600 font-semibold">✓ Accurate grammar rules!</div>
                      ) : (
                        evaluation.grammarErrors.map((gr: any, i: number) => (
                          <div key={i} className="text-xs space-y-0.5">
                            <span className="text-red-600 font-bold">{gr.mistake}</span> →{' '}
                            <strong className="text-emerald-700">{gr.correction}</strong>
                            <p className="text-[11px] text-slate-500">{gr.explanation}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-blue-50/50 border border-blue-100 text-xs text-slate-700 leading-relaxed">
                    💡 <strong>Tutor's Note:</strong> {evaluation.overallFeedback}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= TAB 3: SPELLING & BLANKS ================= */}
          {activeTab === 'spelling' && (
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-6">
              <div>
                <h3 className="text-lg font-bold text-navy-900">Spelling & Missing Letters Drills</h3>
                <p className="text-xs text-slate-500">
                  Type the correct English spelling for the clues below.
                </p>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="text-xs font-bold text-navy-900">1. A sweet red fruit that keeps the doctor away:</div>
                  <input
                    type="text"
                    placeholder="a _ _ _ e"
                    value={spellingAnswers.d1 || ''}
                    onChange={(e) => setSpellingAnswers({ ...spellingAnswers, d1: e.target.value })}
                    className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs w-full max-w-xs uppercase font-mono tracking-widest"
                  />
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="text-xs font-bold text-navy-900">2. A person you enjoy spending time with:</div>
                  <input
                    type="text"
                    placeholder="f _ _ _ _ d"
                    value={spellingAnswers.d2 || ''}
                    onChange={(e) => setSpellingAnswers({ ...spellingAnswers, d2: e.target.value })}
                    className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs w-full max-w-xs uppercase font-mono tracking-widest"
                  />
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="text-xs font-bold text-navy-900">3. Pleasing the senses or mind aesthetically:</div>
                  <input
                    type="text"
                    placeholder="b _ _ _ _ _ _ _ l"
                    value={spellingAnswers.d3 || ''}
                    onChange={(e) => setSpellingAnswers({ ...spellingAnswers, d3: e.target.value })}
                    className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs w-full max-w-xs uppercase font-mono tracking-widest"
                  />
                </div>
              </div>

              {spellingScore !== null && (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                  Score: {spellingScore}% - Keep practicing your vocabulary!
                </div>
              )}

              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <button
                  onClick={checkSpellingDrill}
                  className="px-6 py-2.5 rounded-xl bg-navy-900 text-white font-bold text-xs hover:bg-navy-800"
                >
                  Check Answers
                </button>
              </div>
            </div>
          )}
          {/* ================= TAB 4: HISTORY ================= */}
          {activeTab === 'history' && (
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <History className="w-5 h-5 text-brand-purple" />
                  <h3 className="text-lg font-bold text-navy-900">Saved Writing & Handwriting</h3>
                </div>
                <button
                  onClick={loadHistory}
                  className="text-xs font-bold text-brand-blue hover:underline"
                >
                  {historyLoading ? 'Loading...' : 'Refresh'}
                </button>
              </div>

              {history.length === 0 && !historyLoading ? (
                <p className="text-xs text-slate-500">
                  Nothing saved yet. Submit a notebook entry or save a handwriting snapshot to see it here.
                </p>
              ) : (
                <div className="space-y-3">
                  {history.map((h: any) => (
                    <div
                      key={h._id || h.id}
                      className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 flex flex-col sm:flex-row gap-4"
                    >
                      {h.imageUrl ? (
                        <a href={h.imageUrl} target="_blank" rel="noreferrer" className="shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={h.imageUrl}
                            alt={h.promptTitle}
                            className="w-full sm:w-32 h-24 object-cover rounded-xl border border-slate-200 bg-white"
                          />
                        </a>
                      ) : (
                        <div className="w-full sm:w-32 h-24 rounded-xl border border-dashed border-slate-300 flex items-center justify-center text-[11px] text-slate-400 shrink-0">
                          Text only
                        </div>
                      )}
                      <div className="flex-1 space-y-1 min-w-0">
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs font-bold text-navy-900 truncate">{h.promptTitle}</span>
                          <span className="text-xs font-black text-brand-blue shrink-0">{h.score}/100</span>
                        </div>
                        <p className="text-xs text-slate-600 line-clamp-2 break-words">{h.userText}</p>
                        <span className="text-[10px] text-slate-400">
                          {h.taskType} • {h.createdAt ? new Date(h.createdAt).toLocaleString() : ''}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </main>
      </div>
    </div>
  );
}
