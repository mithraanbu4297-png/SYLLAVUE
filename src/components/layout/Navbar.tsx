'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import {
  Sparkles,
  BookOpen,
  User,
  LogOut,
  ChevronDown,
  Globe,
  Award,
  Flame,
  LayoutDashboard,
  Shield,
  Menu,
  X,
} from 'lucide-react';
import { SUPPORTED_LANGUAGES, getLanguageById } from '@/lib/languages';

export function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data?.user) setUser(data.user);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [pathname]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    router.push('/');
    router.refresh();
  };

  const handleLanguageChange = async (langId: string) => {
    setLangDropdownOpen(false);
    if (user) {
      await fetch('/api/user/language', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ languageId: langId }),
      });
      setUser({ ...user, knownLanguage: langId });
    }
  };

  const currentLang = getLanguageById(user?.knownLanguage || 'tamil');

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & Tagline */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-navy-900 via-brand-blue to-brand-purple flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
              <Sparkles className="w-6 h-6 text-yellow-300" />
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-black tracking-tight text-navy-900 font-display">
                SYLLA<span className="text-brand-blue">VUE</span>
              </span>
              <span className="text-[11px] font-semibold text-brand-purple tracking-widest uppercase -mt-1">
                Learn. Speak. Express.
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden lg:flex items-center gap-8 text-sm font-medium text-slate-600">
            <Link href="/" className="hover:text-brand-blue transition-colors">
              Home
            </Link>
            <Link href="/#about" className="hover:text-brand-blue transition-colors">
              About
            </Link>
            <Link href="/#learning-modes" className="hover:text-brand-blue transition-colors">
              Learning Modes
            </Link>
            <Link href="/#features" className="hover:text-brand-blue transition-colors">
              Features
            </Link>
            <Link href="/#how-it-works" className="hover:text-brand-blue transition-colors">
              How It Works
            </Link>
            <Link href="/#certificates" className="hover:text-brand-blue transition-colors">
              Certificates
            </Link>
          </div>

          {/* User Controls & CTA */}
          <div className="hidden md:flex items-center gap-4">
            {/* Support Language Indicator */}
            <div className="relative">
              <button
                onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors"
                title="Change Support Language"
              >
                <span>{currentLang.flag}</span>
                <span>{currentLang.nativeName}</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {langDropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-xl py-2 z-50 max-h-72 overflow-y-auto">
                  <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Known Support Language
                  </div>
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <button
                      key={lang.id}
                      onClick={() => handleLanguageChange(lang.id)}
                      className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-blue-50 transition-colors ${
                        user?.knownLanguage === lang.id ? 'font-bold text-brand-blue bg-blue-50/50' : 'text-slate-700'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span>{lang.flag}</span>
                        <span>{lang.name}</span>
                      </span>
                      <span className="text-slate-400 text-[11px]">{lang.nativeName}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {loading ? (
              <div className="w-20 h-9 bg-slate-100 rounded-lg animate-pulse" />
            ) : user ? (
              <div className="flex items-center gap-3">
                {/* Mode Pill */}
                {user.selectedMode && (
                  <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-purple-100 text-brand-purple border border-purple-200">
                    {user.selectedMode} Track
                  </span>
                )}

                {/* Dashboard button */}
                <Link
                  href="/dashboard"
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800 transition-all shadow-sm"
                >
                  <LayoutDashboard className="w-4 h-4 text-brand-blue" />
                  Dashboard
                </Link>

                {user.role === 'admin' && (
                  <Link
                    href="/admin"
                    className="p-2 rounded-xl bg-amber-50 text-amber-700 hover:bg-amber-100 transition-colors"
                    title="Admin Console"
                  >
                    <Shield className="w-5 h-5" />
                  </Link>
                )}

                {/* Profile */}
                <Link
                  href="/profile"
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 p-1 pr-3 transition-colors"
                  title="My Profile"
                >
                  {user.avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={user.avatar} alt={user.name || 'Profile'} className="w-8 h-8 rounded-lg object-cover" />
                  ) : (
                    <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-500">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                  <span className="text-xs font-bold text-slate-700 max-w-[90px] truncate">
                    {(user.name || 'Profile').split(' ')[0]}
                  </span>
                </Link>

                {/* Logout */}
                <button
                  onClick={handleLogout}
                  className="p-2 text-slate-400 hover:text-red-600 transition-colors rounded-lg hover:bg-red-50"
                  title="Sign Out"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  href="/login"
                  className="px-4 py-2 text-sm font-semibold text-slate-700 hover:text-brand-blue transition-colors"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-blue to-brand-purple text-white text-sm font-bold shadow-md hover:shadow-lg hover:opacity-95 transition-all"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-600 hover:text-navy-900 hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-3">
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-base font-medium text-slate-700"
          >
            Home
          </Link>
          <Link
            href="/#about"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-base font-medium text-slate-700"
          >
            About
          </Link>
          <Link
            href="/#learning-modes"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-base font-medium text-slate-700"
          >
            Learning Modes
          </Link>
          <Link
            href="/#features"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-base font-medium text-slate-700"
          >
            Features
          </Link>
          <Link
            href="/#certificates"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-base font-medium text-slate-700"
          >
            Certificates
          </Link>

          <div className="pt-4 border-t border-slate-100 flex flex-col gap-2">
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl bg-navy-900 text-white font-semibold"
                >
                  Go to Dashboard
                </Link>
                <Link
                  href="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl border border-slate-300 font-semibold text-slate-700"
                >
                  My Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full text-center py-2 text-red-600 text-sm font-semibold"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl border border-slate-300 font-semibold text-slate-700"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl bg-brand-blue text-white font-bold"
                >
                  Get Started Free
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
