'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  BookOpen,
  PenTool,
  Mic,
  Headphones,
  BookMarked,
  Bot,
  Volume2,
  Sparkles,
  RotateCcw,
  Trophy,
  CalendarDays,
  FileCheck2,
  Award,
  Globe,
  Settings,
  User,
} from 'lucide-react';

interface SidebarProps {
  userMode?: 'newbie' | 'student' | 'professional' | null;
  knownLanguage?: string;
  xp?: number;
  streak?: number;
}

export function LearnerSidebar({ userMode = 'newbie', knownLanguage = 'tamil', xp = 150, streak = 3 }: SidebarProps) {
  const pathname = usePathname();

  const navGroups = [
    {
      group: 'Overview',
      items: [
        { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
        { label: 'Courses (50 Tracks)', href: '/courses', icon: BookOpen },
        { label: 'Study Planner', href: '/study-planner', icon: CalendarDays },
      ],
    },
    {
      group: 'Special Writing & 4 Skills',
      items: [
        {
          label: userMode === 'newbie' ? 'Writing Notebook (Canvas)' : 'Writing Center',
          href: '/practice/writing-notebook',
          icon: PenTool,
          badge: 'Writing',
        },
        { label: 'Speaking Practice', href: '/practice/speaking', icon: Mic },
        { label: 'Listening Practice', href: '/practice/listening', icon: Headphones },
        { label: 'Reading Comprehension', href: '/practice/reading', icon: BookMarked },
      ],
    },
    {
      group: 'AI Learning Tools',
      items: [
        { label: 'AI English Assistant', href: '/ai-assistant', icon: Bot, badge: 'AI' },
        { label: 'AI Voice Conversation', href: '/ai-voice-conversation', icon: Volume2, badge: 'Voice' },
        { label: 'Daily Vocab Challenge', href: '/vocabulary', icon: Sparkles },
        { label: 'Smart Revision', href: '/revision', icon: RotateCcw },
        { label: 'Daily Challenges', href: '/challenges', icon: Trophy },
      ],
    },
    {
      group: 'Assessments & Degrees',
      items: [
        { label: 'Assessment Center', href: '/assessments', icon: FileCheck2 },
        { label: 'My Certificates', href: '/certificates', icon: Award },
        { label: 'My Profile', href: '/profile', icon: User },
        { label: 'Switch / Unlock Track', href: '/select-mode', icon: Globe },
      ],
    },
  ];

  return (
    <aside className="w-64 bg-white border-r border-slate-200 min-h-screen flex flex-col justify-between py-6 px-4">
      <div className="space-y-6">
        {/* User Mode Banner */}
        <div className="p-3.5 rounded-2xl bg-gradient-to-r from-navy-900 to-navy-800 text-white shadow-sm">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-brand-blue-light">Active Mode</span>
            <span className="flex items-center gap-1 text-[11px] font-bold text-amber-400">
              🔥 {streak} Days
            </span>
          </div>
          <div className="text-base font-black capitalize tracking-tight">
            {userMode || 'Newbie'} English
          </div>
          <div className="flex items-center justify-between text-xs text-slate-300 mt-2 pt-2 border-t border-navy-700/60">
            <span>XP Points: <strong className="text-white">{xp}</strong></span>
            <Link href="/select-mode" className="text-brand-blue-light hover:underline text-[11px] font-semibold">
              Change
            </Link>
          </div>
        </div>

        {/* Navigation Sections */}
        <div className="space-y-6 overflow-y-auto max-h-[calc(100vh-280px)] pr-1">
          {navGroups.map((grp, idx) => (
            <div key={idx} className="space-y-1">
              <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {grp.group}
              </div>
              {grp.items.map((item, itemIdx) => {
                const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
                const Icon = item.icon;
                return (
                  <Link
                    key={itemIdx}
                    href={item.href}
                    className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-blue-50 text-brand-blue font-bold shadow-sm'
                        : 'text-slate-600 hover:text-navy-900 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-brand-blue' : 'text-slate-400'}`} />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-purple-100 text-brand-purple">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Support Language footer pill */}
      <div className="pt-4 border-t border-slate-100">
        <Link
          href="/select-language"
          className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-600 transition-colors"
        >
          <span className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-brand-purple" />
            <span>Support Language</span>
          </span>
          <span className="font-bold text-navy-900 capitalize">{knownLanguage}</span>
        </Link>
      </div>
    </aside>
  );
}
