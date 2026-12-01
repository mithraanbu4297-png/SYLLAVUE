'use client';

import React from 'react';
import Link from 'next/link';
import { FileCheck, Award, Clock } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { AdminSidebar } from '@/components/layout/AdminSidebar';
import { EXAMS_CATALOG } from '@/data/examsData';

export default function AdminAssessmentsPage() {
  const exams = Object.values(EXAMS_CATALOG);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      <div className="flex-1 flex">
        <div className="hidden md:block">
          <AdminSidebar />
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-navy-900 tracking-tight font-display">
              Assessments & Exam Configuration
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Configure exam parameters, passing thresholds (default 75%), duration, and questions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {exams.map((ex) => (
              <div key={ex.examId} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-purple-50 text-brand-purple px-2.5 py-0.5 rounded-full">
                    {ex.mode} Track
                  </span>
                  <span className="text-xs font-bold text-navy-900">Pass: {ex.passingScore}%</span>
                </div>

                <h3 className="text-base font-bold text-navy-900">{ex.title}</h3>
                <p className="text-xs text-slate-500">{ex.description}</p>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
                  <div>Questions: <strong>{ex.questions.length}</strong></div>
                  <div>Duration: <strong>{ex.durationMinutes} Minutes</strong></div>
                  <div>Mandatory Writing: <strong>Yes</strong></div>
                </div>

                <Link
                  href={`/assessments/exam/${ex.examId}`}
                  className="block text-center py-2.5 rounded-xl bg-navy-900 text-white font-bold text-xs hover:bg-navy-800 transition-colors"
                >
                  Inspect Exam Engine
                </Link>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
