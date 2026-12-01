'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Sparkles,
  Lock,
  Unlock,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  BookOpen,
  Award,
  ShieldAlert,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';

export default function SelectModePage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selecting, setSelecting] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => {
        if (d?.user) setUser(d.user);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSelectMode = async (modeKey: 'newbie' | 'student' | 'professional') => {
    setErrorNotice(null);
    setSelecting(modeKey);

    try {
      const res = await fetch('/api/user/mode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: modeKey }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'This learning mode is locked.');
      }

      router.push('/dashboard');
    } catch (err: any) {
      setErrorNotice(err.message);
    } finally {
      setSelecting(null);
    }
  };

  const modes = [
    {
      id: 'newbie' as const,
      title: 'English Newbie',
      badge: 'Zero Knowledge to Confident Basics',
      difficulty: 'Beginner',
      coursesCount: 15,
      targetAudience: 'Absolute beginners with zero prior English understanding.',
      outcomes: [
        'Alphabet, phonics, and handwriting tracing',
        'Basic vocabulary with picture & mother tongue translations',
        'Simple everyday sentences: "I am", "I have", "I like"',
        'Basic spoken self-introduction without fear',
      ],
      ruleNote: 'Initially chosen: Student & Pro are locked until all 15 courses + Newbie Final Exam (75%) are passed.',
    },
    {
      id: 'student' as const,
      title: 'Student Track',
      badge: 'School, College & Campus Placements',
      difficulty: 'Intermediate',
      coursesCount: 15,
      targetAudience: 'High school and college students targeting exams and campus placements.',
      outcomes: [
        'All 12 tenses, active/passive voice, modals, and prepositions',
        'Group Discussions (GD) initiation, polite debate, and summary',
        'Technical resume preparation and STAR interview simulation',
        'Academic presentations and seminar defense skills',
      ],
      ruleNote: 'Initially chosen: Newbie & Pro are locked until all 15 courses + tough Student Final Exam are passed.',
    },
    {
      id: 'professional' as const,
      title: 'Professional Track',
      badge: 'Workplace & Executive Mastery',
      difficulty: 'Advanced / Corporate',
      coursesCount: 20,
      targetAudience: 'Working professionals, managers, and career-advancement seekers.',
      outcomes: [
        'Diplomatic executive emails, conflict de-escalation, and MoM',
        'Boardroom presentation cadence and high-stakes negotiations',
        'BATNA bargaining, objection handling, and closing language',
        'Executive charisma, crisis communication, and town halls',
      ],
      ruleNote: 'Direct entry available. Complete all 20 courses + Final Exam to earn the Professional Certificate.',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 py-12 flex-1 flex flex-col justify-center">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 border border-purple-200 text-brand-purple text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" /> Step 2 of 2: Select Learning Mode
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-navy-900 tracking-tight font-display">
            Select Your Learning Path
          </h1>
          <p className="text-slate-600 text-sm">
            SYLLAVUE maintains strict progression gates to guarantee authentic language mastery. Choose your starting
            track carefully.
          </p>
        </div>

        {errorNotice && (
          <div className="max-w-xl mx-auto w-full mb-8 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-sm text-amber-950 mb-0.5">Mode Access Restriction</div>
              <div>{errorNotice}</div>
            </div>
          </div>
        )}

        {/* 3 Mode Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {modes.map((m) => {
            const isCurrentlySelected = user?.selectedMode === m.id;
            const isCompleted = user?.completedModes?.includes(m.id);

            return (
              <div
                key={m.id}
                className={`bg-white rounded-3xl border-2 p-8 shadow-card flex flex-col justify-between transition-all relative ${
                  isCurrentlySelected
                    ? 'border-brand-blue ring-4 ring-brand-blue/10'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-3 py-1 rounded-full bg-slate-100 text-navy-900 text-[10px] font-black uppercase tracking-wider">
                      {m.difficulty}
                    </span>
                    <span className="text-xs font-bold text-brand-purple">
                      {m.coursesCount} Courses
                    </span>
                  </div>

                  <h3 className="text-2xl font-black text-navy-900 tracking-tight font-display mb-1">
                    {m.title}
                  </h3>
                  <div className="text-xs font-bold text-brand-blue mb-4">{m.badge}</div>

                  <p className="text-xs text-slate-500 leading-relaxed mb-6">
                    {m.targetAudience}
                  </p>

                  <div className="space-y-2.5 mb-6">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Core Learning Outcomes:
                    </div>
                    {m.outcomes.map((out, oIdx) => (
                      <div key={oIdx} className="flex items-start gap-2 text-xs text-slate-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{out}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-100 space-y-4">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 leading-normal">
                    <strong className="text-navy-900 block font-bold mb-0.5">Access Rule:</strong>
                    {m.ruleNote}
                  </div>

                  <button
                    onClick={() => handleSelectMode(m.id)}
                    disabled={selecting === m.id}
                    className={`w-full py-3.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all ${
                      isCurrentlySelected
                        ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                        : 'bg-navy-900 text-white hover:bg-navy-800'
                    }`}
                  >
                    {isCurrentlySelected ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Current Active Mode</span>
                      </>
                    ) : selecting === m.id ? (
                      <span>Enrolling...</span>
                    ) : (
                      <>
                        <span>Select {m.title}</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
