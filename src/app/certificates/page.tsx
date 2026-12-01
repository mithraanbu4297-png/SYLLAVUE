'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Award, ShieldCheck, Printer, CheckCircle2, ArrowRight } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { LearnerSidebar } from '@/components/layout/LearnerSidebar';
import { CertificateTemplate } from '@/components/certificates/CertificateTemplate';

export default function CertificatesPage() {
  const [user, setUser] = useState<any>(null);
  const [certificates, setCertificates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => {
        if (d?.user) setUser(d.user);
      })
      .catch(() => {});

    fetch('/api/certificates')
      .then((r) => r.json())
      .then((d) => {
        if (d?.certificates) setCertificates(d.certificates);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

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
              <Award className="w-6 h-6 text-amber-500" />
              <h1 className="text-2xl sm:text-3xl font-black text-navy-900 tracking-tight font-display">
                My Official Certificates
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Verifiable credentials earned by passing SYLLAVUE comprehensive final examinations.
            </p>
          </div>

          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center">
              <div className="w-10 h-10 border-4 border-amber-400 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : certificates.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 border border-slate-200 shadow-sm text-center space-y-4 max-w-md mx-auto">
              <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
                <Award className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-navy-900">No Certificates Earned Yet</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Complete all required courses in your track and pass the final examination with at least 75% to generate
                your official credential.
              </p>
              <Link
                href="/assessments"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-navy-900 text-white font-bold text-xs hover:bg-navy-800 transition-colors"
              >
                <span>View Examination Portal</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="space-y-12">
              {certificates.map((cert) => (
                <div key={cert.certificateId} className="space-y-4">
                  <CertificateTemplate
                    certificateId={cert.certificateId}
                    learnerName={cert.learnerName}
                    certificateTitle={cert.certificateTitle}
                    mode={cert.mode}
                    score={cert.score}
                    grade={cert.grade}
                    issueDate={cert.issueDate}
                    verificationCode={cert.verificationCode}
                  />

                  {/* Public Verification Link */}
                  <div className="text-center pt-2">
                    <Link
                      href={`/verify-certificate/${cert.certificateId}`}
                      className="text-xs font-bold text-brand-blue hover:underline inline-flex items-center gap-1.5"
                    >
                      <ShieldCheck className="w-4 h-4" /> View Public Verification Page (Share with Employers) →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
