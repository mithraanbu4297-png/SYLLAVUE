'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  BookOpen,
  Users,
  FileCheck,
  Award,
  Settings,
  ArrowLeft,
  Shield,
  Layers,
} from 'lucide-react';

export function AdminSidebar() {
  const pathname = usePathname();

  const links = [
    { label: 'Admin Overview', href: '/admin', icon: LayoutDashboard },
    { label: 'Manage Courses (50)', href: '/admin/courses', icon: BookOpen },
    { label: 'Learner Records', href: '/admin/learners', icon: Users },
    { label: 'Assessments & Exams', href: '/admin/assessments', icon: FileCheck },
    { label: 'Issued Certificates', href: '/admin/certificates', icon: Award },
    { label: 'Platform Settings', href: '/admin/settings', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-navy-900 text-slate-300 min-h-screen flex flex-col justify-between py-6 px-4">
      <div className="space-y-6">
        <div className="px-3 flex items-center gap-2 text-white">
          <Shield className="w-6 h-6 text-brand-blue" />
          <span className="font-black tracking-tight text-lg font-display">SYLLAVUE ADMIN</span>
        </div>

        <nav className="space-y-1">
          {links.map((link, idx) => {
            const isActive = pathname === link.href;
            const Icon = link.icon;
            return (
              <Link
                key={idx}
                href={link.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-brand-blue text-white shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-navy-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 border-t border-navy-800">
        <Link
          href="/dashboard"
          className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Learner View
        </Link>
      </div>
    </aside>
  );
}
