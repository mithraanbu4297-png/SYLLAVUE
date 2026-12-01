'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { RotateCcw, AlertTriangle, ArrowRight, CheckCircle2, BookOpen } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { LearnerSidebar } from '@/components/layout/LearnerSidebar';

export default function SmartRevisionPage() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => {
        if (d?.user) setUser(d.user);
      })
      .catch(() => {});
  }, []);

  const revisionTopics = [
    {
      skill: 'Grammar',
      title: 'Subject-Verb Agreement with Third Person Singular',
      issue: 'Repeated mix-up between "he go" and "he goes"',
      rule: 'In simple present tense, add "-s" or "-es" to the base verb when the subject is He, She, or It.',
      exampleGood: 'He goes to the office every morning at 9 AM.',
      exampleBad: 'He go to the office...',
    },
    {
      skill: 'Writing',
      title: 'Capitalization of the Personal Pronoun "I"',
      issue: 'Writing lowercase "i" inside sentences',
      rule: 'In the English language, the personal pronoun "I" must always be written in uppercase regardless of sentence position.',
      exampleGood: 'Yesterday, my friend and I discussed the project.',
      exampleBad: '...my friend and i discussed...',
    },
    {
      skill: 'Speaking',
      title: 'Ending Sound Articulation (Consonant Clusters)',
      issue: 'Dropping "-ed" past tense endings during speech',
      rule: 'Pronounce past tense verbs clearly (e.g., worked /t/, played /d/, decided /ɪd/).',
      exampleGood: 'I finished the task yesterday.',
      exampleBad: 'I finish the task yesterday (referring to past).',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      <div className="flex-1 flex">
        <div className="hidden md:block">
          <LearnerSidebar userMode={user?.selectedMode} knownLanguage={user?.knownLanguage} />
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
          <div>
            <div className="flex items-center gap-2">
              <RotateCcw className="w-6 h-6 text-red-500" />
              <h1 className="text-2xl sm:text-3xl font-black text-navy-900 tracking-tight font-display">
                Smart Revision System
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Automated diagnostics pinpointing your weak skills, repeated errors, and recommended refresher drills.
            </p>
          </div>

          <div className="space-y-4">
            {revisionTopics.map((item, idx) => (
              <div key={idx} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-500" />
                    <span className="text-xs font-bold uppercase tracking-wider text-navy-900">
                      {item.skill}: {item.title}
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-red-600 bg-red-50 px-2.5 py-0.5 rounded-full border border-red-200">
                    Needs Practice
                  </span>
                </div>

                <p className="text-xs text-slate-600">
                  <strong>Diagnostic Observation:</strong> {item.issue}
                </p>

                <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 space-y-2 text-xs">
                  <span className="font-bold text-brand-blue uppercase text-[10px] block">Grammar Rule:</span>
                  <div className="text-slate-800 leading-relaxed">{item.rule}</div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-red-50/50 border border-red-100 text-red-800">
                    <span className="font-bold block mb-0.5">❌ Incorrect:</span>
                    <span>"{item.exampleBad}"</span>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-100 text-emerald-800">
                    <span className="font-bold block mb-0.5">✓ Correct:</span>
                    <span>"{item.exampleGood}"</span>
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <Link
                    href="/practice/writing-notebook"
                    className="px-4 py-2 rounded-xl bg-navy-900 text-white font-bold text-xs hover:bg-navy-800 transition-colors flex items-center gap-1.5"
                  >
                    <span>Practice Drill in Notebook</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
