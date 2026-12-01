'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { FileCheck, Award, Lock, CheckCircle2, Clock, ArrowRight, AlertCircle, Shield } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { LearnerSidebar } from '@/components/layout/LearnerSidebar';
import { EXAMS_CATALOG } from '@/data/examsData';

export default function AssessmentsPage() {
  const [user, setUser] = useState<any>(null);
  const [attempts, setAttempts] = useState<any[]>([]);
  const [progressList, setProgressList] = useState<any[]>([]);
  const [thresholds, setThresholds] = useState<{ coursePassThreshold: number; finalExamPassThreshold: number } | null>(
    null
  );

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => {
        if (d?.user) setUser(d.user);
      })
      .catch(() => {});

    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => {
        if (typeof d?.coursePassThreshold === 'number') setThresholds(d);
      })
      .catch(() => {});

    fetch('/api/user/stats')
      .then((r) => r.json())
      .then((d) => {
        if (d?.recentExams) setAttempts(d.recentExams);
      })
      .catch(() => {});
  }, []);

  const exams = Object.values(EXAMS_CATALOG);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      <div className="flex-1 flex">
        <div className="hidden md:block">
          <LearnerSidebar userMode={user?.selectedMode} knownLanguage={user?.knownLanguage} />
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-8">
          <div>
            <div className="flex items-center gap-2">
              <FileCheck className="w-6 h-6 text-brand-blue" />
              <h1 className="text-2xl sm:text-3xl font-black text-navy-900 tracking-tight font-display">
                Examination & Certification Portal
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Official examinations evaluating all four communication skills: Reading, Writing, Listening, and Speaking.
            </p>
          </div>

          {/* Mode Final Examinations */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-navy-900 uppercase tracking-wider text-xs">
              Official Mode Final Examinations (Certification Gates)
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {exams.map((ex) => {
                const isUserMode = user?.selectedMode === ex.mode;
                const isPassed = attempts.some((a) => a.examId === ex.examId && a.passed);

                return (
                  <div
                    key={ex.examId}
                    className={`bg-white rounded-3xl border-2 p-6 flex flex-col justify-between shadow-card ${
                      isPassed
                        ? 'border-emerald-300 bg-emerald-50/20'
                        : isUserMode
                        ? 'border-brand-blue ring-2 ring-brand-blue/10'
                        : 'border-slate-200 opacity-80'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="px-2.5 py-1 rounded-full bg-slate-100 text-navy-900 text-[10px] font-black uppercase tracking-wider">
                          {ex.mode} Track
                        </span>
                        {isPassed ? (
                          <span className="flex items-center gap-1 text-emerald-600 font-bold text-xs">
                            <CheckCircle2 className="w-4 h-4" /> Passed
                          </span>
                        ) : (
                          <span className="text-xs font-semibold text-slate-400">
                            Passing:{' '}
                            {ex.type === 'final_exam' && thresholds
                              ? thresholds.finalExamPassThreshold
                              : ex.passingScore}
                            %
                          </span>
                        )}
                      </div>

                      <h3 className="text-lg font-black text-navy-900 tracking-tight font-display mb-2">
                        {ex.title}
                      </h3>

                      <p className="text-xs text-slate-500 leading-relaxed mb-4">
                        {ex.description}
                      </p>

                      <div className="space-y-1.5 text-xs text-slate-600 mb-6">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>Duration: {ex.durationMinutes} Minutes</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <FileCheck className="w-3.5 h-3.5 text-slate-400" />
                          <span>Sections: Speaking, Listening, Reading, Writing</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100">
                      <Link
                        href={`/assessments/exam/${ex.examId}`}
                        className={`w-full py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                          isPassed
                            ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                            : 'bg-navy-900 text-white hover:bg-navy-800 shadow-sm'
                        }`}
                      >
                        <Award className="w-4 h-4" />
                        <span>{isPassed ? 'Retake for Higher Score' : 'Start Final Examination'}</span>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Exam Attempts History */}
          {attempts.length > 0 && (
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-navy-900">Your Exam History</h3>
              <div className="space-y-2">
                {attempts.map((att, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-bold text-navy-900">{att.examId}</div>
                      <div className="text-slate-400 text-[11px]">
                        Completed on {new Date(att.completedAt).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-sm text-navy-900">{att.score}%</span>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          att.passed ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {att.passed ? 'PASSED' : 'FAILED'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
