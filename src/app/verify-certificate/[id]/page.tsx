'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ShieldCheck, AlertCircle, Award, CheckCircle2, ArrowLeft, Printer } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';

export default function PublicVerifyCertificatePage({ params }: { params: { id: string } }) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/certificates/verify/${params.id}`)
      .then((r) => {
        if (!r.ok) throw new Error('Certificate ID not found in database.');
        return r.json();
      })
      .then((d) => {
        if (d?.verified) setData(d.certificate);
        else setError('Invalid or unverified certificate ID.');
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [params.id]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      <main className="max-w-3xl mx-auto w-full px-4 py-12 flex-1 space-y-6">
        <Link
          href="/verify-certificate"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-navy-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Verify Another Certificate
        </Link>

        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs text-slate-400 mt-3 font-semibold">Validating certificate ID...</span>
          </div>
        ) : error ? (
          <div className="bg-white rounded-3xl p-10 border border-slate-200 shadow-sm text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
              <AlertCircle className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-black text-navy-900 font-display">Certificate Verification Failed</h2>
            <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
              We could not locate a verified certificate matching the record ID: <strong>{params.id}</strong>.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-8 sm:p-10 border border-emerald-200 shadow-xl space-y-6 animate-fadeIn">
            {/* Authenticity Seal Banner */}
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-sm font-bold text-emerald-950">AUTHENTIC & VERIFIED</div>
                  <div className="text-[11px] text-emerald-700">Issued by SYLLAVUE Certification Authority</div>
                </div>
              </div>
              <span className="font-mono text-xs font-bold text-emerald-800 bg-white px-3 py-1 rounded-lg border border-emerald-200">
                {data.certificateId}
              </span>
            </div>

            {/* Recipient Details */}
            <div className="text-center space-y-2 py-4 border-b border-slate-100">
              <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
                Official Credential Conferred Upon
              </span>
              <h1 className="text-3xl sm:text-4xl font-black text-navy-900 tracking-tight font-display">
                {data.learnerName}
              </h1>
              <div className="text-sm font-bold text-brand-blue">{data.certificateTitle}</div>
            </div>

            {/* Meta Details Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] font-bold uppercase text-slate-400">Mode</span>
                <div className="text-sm font-black text-navy-900 capitalize">{data.mode}</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] font-bold uppercase text-slate-400">Score</span>
                <div className="text-sm font-black text-emerald-600">{data.score}%</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] font-bold uppercase text-slate-400">Grade</span>
                <div className="text-sm font-black text-navy-900">{data.grade}</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] font-bold uppercase text-slate-400">Issue Date</span>
                <div className="text-xs font-bold text-navy-900 mt-0.5">
                  {new Date(data.issueDate).toLocaleDateString()}
                </div>
              </div>
            </div>

            {/* Skills Certified */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="text-xs font-bold text-navy-900 block">Skills Certified:</span>
              <div className="flex flex-wrap gap-2">
                {data.skillsCertified?.map((s: string, idx: number) => (
                  <span
                    key={idx}
                    className="flex items-center gap-1 px-3 py-1 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{s}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="text-center pt-2">
              <button
                onClick={() => window.print()}
                className="px-6 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-xs inline-flex items-center gap-2 shadow-sm"
              >
                <Printer className="w-4 h-4" /> Print Verification Proof
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
