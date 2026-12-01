'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  User as UserIcon,
  Camera,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Flame,
  Sparkles,
  Award,
  Image as ImageIcon,
  Mic,
  Save,
  FileKey,
  KeyRound,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { LearnerSidebar } from '@/components/layout/LearnerSidebar';
import { uploadFile } from '@/lib/upload-client';

interface SubmissionState {
  writing: any[];
  speaking: any[];
  loading: boolean;
}

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null);
  const [name, setName] = useState('');
  const [savingName, setSavingName] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);
  const [subs, setSubs] = useState<SubmissionState>({ writing: [], speaking: [], loading: true });
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadSubmissions = () => {
    setSubs((s) => ({ ...s, loading: true }));
    fetch('/api/user/submissions?limit=10')
      .then((r) => r.json())
      .then((d) =>
        setSubs({
          writing: Array.isArray(d?.writing) ? d.writing : [],
          speaking: Array.isArray(d?.speaking) ? d.speaking : [],
          loading: false,
        })
      )
      .catch(() => setSubs({ writing: [], speaking: [], loading: false }));
  };

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => {
        if (d?.user) {
          setUser(d.user);
          setName(d.user.name || '');
        }
      })
      .catch(() => {});
    loadSubmissions();
  }, []);

  const handleAvatarChange = async (file: File) => {
    setMessage(null);
    setUploadingAvatar(true);
    try {
      const asset = await uploadFile(file, 'avatar', file.name || 'avatar.png');
      const res = await fetch('/api/user/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ avatarUrl: asset.url, avatarPublicId: asset.publicId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save avatar.');
      setUser((u: any) => ({ ...u, ...data.user }));
      setMessage({ type: 'ok', text: 'Profile photo updated.' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Upload failed.' });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleRemoveAvatar = async () => {
    setMessage(null);
    setUploadingAvatar(true);
    try {
      const res = await fetch('/api/user/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ avatarUrl: '' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not remove avatar.');
      setUser((u: any) => ({ ...u, avatar: '', avatarPublicId: '' }));
      setMessage({ type: 'ok', text: 'Profile photo removed.' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Could not remove avatar.' });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveName = async () => {
    setMessage(null);
    setSavingName(true);
    try {
      const res = await fetch('/api/user/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save profile.');
      setUser((u: any) => ({ ...u, ...data.user }));
      setMessage({ type: 'ok', text: 'Profile saved.' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Could not save profile.' });
    } finally {
      setSavingName(false);
    }
  };

  const handleChangePassword = async () => {
    setMessage(null);
    setSavingPassword(true);
    try {
      const res = await fetch('/api/user/password', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not change password.');
      setCurrentPassword('');
      setNewPassword('');
      setMessage({ type: 'ok', text: 'Password changed.' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Could not change password.' });
    } finally {
      setSavingPassword(false);
    }
  };

  const initials = (user?.name || 'S')
    .split(' ')
    .map((p: string) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      <div className="flex-1 flex">
        <div className="hidden md:block">
          <LearnerSidebar userMode={user?.selectedMode} knownLanguage={user?.knownLanguage} />
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-navy-900 tracking-tight font-display">
              My Profile
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Manage your avatar, display name, and review your saved writing and speaking practice.
            </p>
          </div>

          {message && (
            <div
              className={`p-3.5 rounded-2xl text-xs font-bold flex items-center gap-2 border ${
                message.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-700'
              }`}
            >
              {message.type === 'ok' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
              <span>{message.text}</span>
            </div>
          )}

          {/* Identity card */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row items-center gap-5">
              <div className="relative shrink-0">
                <div className="w-24 h-24 rounded-2xl overflow-hidden bg-gradient-to-tr from-navy-900 to-brand-purple flex items-center justify-center text-white text-2xl font-black">
                  {user?.avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={user.avatar} alt={user?.name || 'Avatar'} className="w-full h-full object-cover" />
                  ) : (
                    <span>{initials}</span>
                  )}
                </div>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingAvatar}
                  className="absolute -bottom-2 -right-2 p-2 rounded-xl bg-brand-blue text-white shadow-md hover:bg-blue-700 disabled:opacity-50"
                  title="Upload photo"
                >
                  {uploadingAvatar ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleAvatarChange(f);
                    e.target.value = '';
                  }}
                />
              </div>

              <div className="flex-1 w-full space-y-3">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                    Display Name
                  </label>
                  <div className="flex gap-2">
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-navy-900"
                    />
                    <button
                      onClick={handleSaveName}
                      disabled={savingName || !name.trim() || name === user?.name}
                      className="px-4 py-2.5 rounded-xl bg-navy-900 text-white text-xs font-bold hover:bg-navy-800 disabled:opacity-50 flex items-center gap-2"
                    >
                      {savingName ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                      Save
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">{user?.email}</p>
                </div>

                {user?.avatar && (
                  <button
                    onClick={handleRemoveAvatar}
                    disabled={uploadingAvatar}
                    className="text-[11px] font-bold text-red-600 hover:underline disabled:opacity-50"
                  >
                    Remove profile photo
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-100 text-center">
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <Flame className="w-4 h-4 text-amber-500 mx-auto mb-1" />
                <div className="text-lg font-black text-navy-900">{user?.currentStreak ?? 1}</div>
                <div className="text-[10px] font-bold uppercase text-slate-400">Day streak</div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <Sparkles className="w-4 h-4 text-brand-purple mx-auto mb-1" />
                <div className="text-lg font-black text-navy-900">{user?.xp ?? 0}</div>
                <div className="text-[10px] font-bold uppercase text-slate-400">XP</div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <UserIcon className="w-4 h-4 text-brand-blue mx-auto mb-1" />
                <div className="text-sm font-black text-navy-900 capitalize">{user?.selectedMode || '—'}</div>
                <div className="text-[10px] font-bold uppercase text-slate-400">Track</div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <Award className="w-4 h-4 text-emerald-600 mx-auto mb-1" />
                <div className="text-sm font-black text-navy-900">{(user?.badges || []).length}</div>
                <div className="text-[10px] font-bold uppercase text-slate-400">Badges</div>
              </div>
            </div>
          </div>

          {/* Password */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <FileKey className="w-5 h-5 text-slate-500" />
              <h2 className="text-sm font-bold text-navy-900">Change Password</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Current password"
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password (min 6 chars)"
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div className="flex justify-end">
              <button
                onClick={handleChangePassword}
                disabled={savingPassword || !currentPassword || newPassword.length < 6}
                className="px-5 py-2.5 rounded-xl bg-navy-900 text-white text-xs font-bold hover:bg-navy-800 disabled:opacity-50 flex items-center gap-2"
              >
                {savingPassword ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <KeyRound className="w-3.5 h-3.5" />}
                Update Password
              </button>
            </div>
          </div>

          {/* Submission history */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-brand-purple" />
                <h2 className="text-sm font-bold text-navy-900">Writing & Handwriting</h2>
              </div>
              {subs.loading ? (
                <p className="text-xs text-slate-400">Loading...</p>
              ) : subs.writing.length === 0 ? (
                <p className="text-xs text-slate-500">No writing saved yet.</p>
              ) : (
                <div className="space-y-2">
                  {subs.writing.map((w: any) => (
                    <div key={w._id || w.id} className="flex items-center gap-3 p-2.5 rounded-xl border border-slate-100 bg-slate-50/60">
                      {w.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={w.imageUrl} alt={w.promptTitle} className="w-12 h-12 rounded-lg object-cover border border-slate-200" />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-[9px] text-slate-400">
                          Text
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-bold text-navy-900 truncate">{w.promptTitle}</div>
                        <div className="text-[10px] text-slate-400">
                          {w.score}/100 • {w.createdAt ? new Date(w.createdAt).toLocaleDateString() : ''}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center gap-2">
                <Mic className="w-5 h-5 text-brand-blue" />
                <h2 className="text-sm font-bold text-navy-900">Speaking Practice</h2>
              </div>
              {subs.loading ? (
                <p className="text-xs text-slate-400">Loading...</p>
              ) : subs.speaking.length === 0 ? (
                <p className="text-xs text-slate-500">No speaking submissions yet.</p>
              ) : (
                <div className="space-y-2">
                  {subs.speaking.map((s: any) => (
                    <div key={s._id || s.id} className="p-2.5 rounded-xl border border-slate-100 bg-slate-50/60 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-navy-900 truncate">{s.prompt}</span>
                        <span className="text-[11px] font-black text-brand-blue shrink-0">{s.score}/100</span>
                      </div>
                      <p className="text-[11px] text-slate-500 line-clamp-1">{s.transcript}</p>
                      {s.audioUrl && <audio controls src={s.audioUrl} className="h-8 w-full" />}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
