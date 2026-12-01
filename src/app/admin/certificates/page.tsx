'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Award, ShieldCheck, Search } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { AdminSidebar } from '@/components/layout/AdminSidebar';

export default function AdminCertificatesPage() {
  const [searchTerm, setSearchTerm] = useState('');

  const sampleCertificates = [
    {
      certificateId: 'SYL-NEWBIE-2026-9843',
      learnerName: 'Arun Kumar',
      mode: 'newbie',
      score: 88,
      grade: 'Merit',
      issueDate: '2026-11-18',
    },
    {
      certificateId: 'SYL-STUDENT-2026-4421',
      learnerName: 'Sneha Patel',
      mode: 'student',
      score: 94,
      grade: 'Distinction',
      issueDate: '2026-11-19',
    },
    {
      certificateId: 'SYL-PRO-2026-7812',
      learnerName: 'Vikram Malhotra',
      mode: 'professional',
      score: 91,
      grade: 'Distinction',
      issueDate: '2026-11-20',
    },
  ];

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
              Issued Certificates Registry
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Audit and inspect all issued graduation credentials and cryptographic verification links.
            </p>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-400 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Certificate ID</th>
                  <th className="py-3 px-4">Learner Name</th>
                  <th className="py-3 px-4">Track</th>
                  <th className="py-3 px-4">Score</th>
                  <th className="py-3 px-4">Grade</th>
                  <th className="py-3 px-4">Issue Date</th>
                  <th className="py-3 px-4">Public Link</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sampleCertificates.map((cert) => (
                  <tr key={cert.certificateId} className="hover:bg-slate-50/50">
                    <td className="py-3.5 px-4 font-mono font-bold text-brand-purple">{cert.certificateId}</td>
                    <td className="py-3.5 px-4 font-bold text-navy-900">{cert.learnerName}</td>
                    <td className="py-3.5 px-4 capitalize font-semibold">{cert.mode}</td>
                    <td className="py-3.5 px-4 font-bold text-emerald-600">{cert.score}%</td>
                    <td className="py-3.5 px-4 font-semibold">{cert.grade}</td>
                    <td className="py-3.5 px-4 text-slate-500">{cert.issueDate}</td>
                    <td className="py-3.5 px-4">
                      <Link
                        href={`/verify-certificate/${cert.certificateId}`}
                        className="text-brand-blue font-bold hover:underline"
                      >
                        Verify →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </div>
  );
}
