'use client';

import React from 'react';
import { Sparkles, Award, ShieldCheck, CheckCircle2, Download, Printer } from 'lucide-react';

interface CertificateProps {
  certificateId: string;
  learnerName: string;
  certificateTitle: string;
  mode: 'newbie' | 'student' | 'professional';
  score: number;
  grade: string;
  issueDate: string | Date;
  verificationCode: string;
}

export function CertificateTemplate({
  certificateId,
  learnerName,
  certificateTitle,
  mode,
  score,
  grade,
  issueDate,
  verificationCode,
}: CertificateProps) {
  const formattedDate = new Date(issueDate).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-4">
      {/* Action Toolbar */}
      <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200 shadow-sm print:hidden">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-amber-500" />
          <span className="text-sm font-bold text-navy-900">Certificate ID: {certificateId}</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-900 text-white text-xs font-bold hover:bg-navy-800 transition-colors shadow-sm"
          >
            <Printer className="w-4 h-4" /> Print / Save as PDF
          </button>
        </div>
      </div>

      {/* High-Resolution Printable Certificate Frame */}
      <div className="relative bg-gradient-to-br from-amber-50/40 via-white to-amber-50/20 border-8 border-double border-amber-600/40 rounded-3xl p-8 sm:p-14 shadow-2xl overflow-hidden max-w-4xl mx-auto text-center font-sans">
        {/* Corner Ornaments */}
        <div className="absolute top-4 left-4 w-12 h-12 border-t-2 border-l-2 border-amber-600/60" />
        <div className="absolute top-4 right-4 w-12 h-12 border-t-2 border-r-2 border-amber-600/60" />
        <div className="absolute bottom-4 left-4 w-12 h-12 border-b-2 border-l-2 border-amber-600/60" />
        <div className="absolute bottom-4 right-4 w-12 h-12 border-b-2 border-r-2 border-amber-600/60" />

        {/* Header Branding */}
        <div className="flex flex-col items-center justify-center space-y-1 mb-8">
          <div className="w-16 h-16 rounded-2xl bg-navy-900 text-white flex items-center justify-center shadow-lg border-2 border-amber-400">
            <Sparkles className="w-9 h-9 text-amber-400" />
          </div>
          <span className="text-3xl font-black tracking-tight text-navy-900 font-display mt-3">
            SYLLA<span className="text-brand-blue">VUE</span>
          </span>
          <span className="text-xs font-bold text-brand-purple tracking-widest uppercase">
            Learn. Speak. Express.
          </span>
        </div>

        {/* Certificate Pre-title */}
        <p className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">
          Certificate of English Communication Mastery
        </p>

        {/* Main Certificate Title */}
        <h1 className="text-2xl sm:text-4xl font-black text-navy-900 tracking-tight mb-6 font-display">
          {certificateTitle}
        </h1>

        <p className="text-sm text-slate-600 font-medium italic mb-2">
          This is proudly presented and officially conferred upon
        </p>

        {/* Learner Name */}
        <div className="inline-block border-b-2 border-amber-500/80 px-8 py-2 mb-6">
          <h2 className="text-3xl sm:text-5xl font-black text-brand-blue tracking-tight font-display">
            {learnerName}
          </h2>
        </div>

        <p className="max-w-xl mx-auto text-xs sm:text-sm text-slate-600 leading-relaxed mb-8">
          for successfully completing all prescribed courses, practical assessments, and passing the rigorous Final
          Examination with <strong className="text-navy-900 font-bold">{grade} ({score}%)</strong> in the{' '}
          <strong className="text-navy-900 font-bold uppercase">{mode}</strong> English track. Demonstrating certified
          proficiency across all four foundational skills: Speaking, Listening, Reading, and Writing.
        </p>

        {/* Official Gold Seal & Signatures */}
        <div className="grid grid-cols-3 items-center pt-8 border-t border-amber-200/80 mt-6 gap-4">
          {/* Issue Date & ID */}
          <div className="text-left text-xs space-y-1">
            <div className="text-slate-400 font-medium">Issue Date:</div>
            <div className="font-bold text-navy-900">{formattedDate}</div>
            <div className="text-[10px] text-slate-400">Certificate ID: {certificateId}</div>
          </div>

          {/* Official Gold Seal */}
          <div className="flex flex-col items-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-amber-400 via-amber-300 to-yellow-500 border-4 border-amber-600 text-navy-950 flex flex-col items-center justify-center shadow-lg">
              <ShieldCheck className="w-8 h-8 text-navy-900" />
              <span className="text-[8px] font-black uppercase tracking-wider text-navy-900 mt-0.5">OFFICIAL SEAL</span>
            </div>
          </div>

          {/* Verification Code */}
          <div className="text-right text-xs space-y-1">
            <div className="text-slate-400 font-medium">Verification Code:</div>
            <div className="font-mono font-bold text-brand-purple">{verificationCode}</div>
            <div className="text-[10px] text-slate-400">syllavue.com/verify</div>
          </div>
        </div>
      </div>
    </div>
  );
}
