'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Search, Award, CheckCircle2, AlertCircle } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';

export default function VerifyCertificateRootPage() {
  const router = useRouter();
  const [certId, setCertId] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (certId.trim()) {
      router.push(`/verify-certificate/${certId.trim()}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      <main className="max-w-2xl mx-auto w-full px-4 py-20 flex-1 flex flex-col justify-center text-center space-y-6">
        <div className="inline-flex w-16 h-16 rounded-3xl bg-amber-50 text-amber-600 items-center justify-center mx-auto shadow-sm border border-amber-200">
          <ShieldCheck className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-black text-navy-900 tracking-tight font-display">
            Official Certificate Verification
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
            Verify the authenticity of any SYLLAVUE English Communication Certificate issued by our certification board.
          </p>
        </div>

        {/* Search input form */}
        <form onSubmit={handleSearch} className="relative max-w-md mx-auto w-full pt-4">
          <input
            type="text"
            required
            value={certId}
            onChange={(e) => setCertId(e.target.value)}
            placeholder="e.g. SYL-NEWBIE-2026-9843"
            className="w-full px-5 py-4 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blue/30 text-sm pr-14 shadow-sm uppercase font-mono"
          />
          <button
            type="submit"
            className="absolute right-3 top-7 p-2 rounded-xl bg-navy-900 text-white hover:bg-navy-800 transition-colors"
          >
            <Search className="w-4 h-4" />
          </button>
        </form>

        <div className="text-xs text-slate-400">
          All certificates are cryptographically checked against our live MongoDB database.
        </div>
      </main>
    </div>
  );
}
