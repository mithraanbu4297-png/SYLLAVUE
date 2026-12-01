'use client';

import React from 'react';
import Link from 'next/link';
import {
  Sparkles,
  ArrowRight,
  BookOpen,
  Mic,
  Headphones,
  BookMarked,
  PenTool,
  CheckCircle2,
  Award,
  Zap,
  Globe,
  Users,
  ShieldCheck,
  Star,
  Play,
  RotateCcw,
  Check,
  Bot,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export default function HomePage() {
  const learningModes = [
    {
      title: 'English Newbie',
      badge: 'Zero to Conversational',
      color: 'from-blue-600 to-cyan-500',
      lightBg: 'bg-blue-50/70',
      borderColor: 'border-blue-200',
      tagline: 'Start from zero with visual alphabet, phonics, and native-language support.',
      coursesCount: 15,
      difficulty: 'Absolute Beginner',
      targetAudience: 'People who do not know English at all or struggle with basics.',
      highlights: [
        'Alphabet recognition, phonics, and handwriting canvas',
        'Special Newbie Writing System with stroke tracing',
        'Support in your mother tongue (Tamil, Hindi, Telugu, etc.)',
        'Polite everyday expressions and confidence builders',
      ],
      examRequirement: 'Pass Newbie Final Exam (75%) to choose Student or Professional',
    },
    {
      title: 'Student Track',
      badge: 'Campus Placement & Academics',
      color: 'from-purple-600 to-indigo-600',
      lightBg: 'bg-purple-50/70',
      borderColor: 'border-purple-200',
      tagline: 'Excel in seminars, group discussions, and campus placement interviews.',
      coursesCount: 15,
      difficulty: 'Intermediate',
      targetAudience: 'School and college students seeking top academic and career placement.',
      highlights: [
        'Complete 12 tenses and active/passive voice mastery',
        'Group Discussion (GD) initiation and diplomatic debates',
        'Technical resume action-verbs and STAR interview formula',
        'Pronunciation training, word stress, and public presentations',
      ],
      examRequirement: 'Pass Student Final Exam to unlock Professional mode',
    },
    {
      title: 'Professional Track',
      badge: 'Corporate Executive Fluency',
      color: 'from-navy-900 to-slate-800',
      lightBg: 'bg-slate-100/70',
      borderColor: 'border-slate-300',
      tagline: 'High-stakes negotiations, boardroom presentations, and leadership influence.',
      coursesCount: 20,
      difficulty: 'Advanced / Corporate',
      targetAudience: 'Working professionals, managers, and career-growth aspirants.',
      highlights: [
        'Executive diplomatic emails, conflict resolution, and MoM',
        'C-suite business vocabulary, financial idioms, and BATNA',
        'Cross-cultural listening and handling international calls',
        'Town hall leadership communication and crisis memos',
      ],
      examRequirement: 'Direct entry available; unlocks Professional Certification',
    },
  ];

  const sixStages = [
    { num: '01', title: 'LEARN', desc: 'Engaging audio-visual lessons, key rules, and native-language explanations.' },
    { num: '02', title: 'UNDERSTAND', desc: 'Real-world workplace and daily scenarios with interactive flashchecks.' },
    { num: '03', title: 'PRACTICE', desc: 'Interactive MCQs, fill-in-the-blanks, matching, and sentence formation drills.' },
    { num: '04', title: 'APPLY', desc: 'Real-world speaking and writing prompts evaluated against realistic criteria.' },
    { num: '05', title: 'AI FEEDBACK', desc: 'Instant feedback on spelling, grammar, intonation, and improved phrasing.' },
    { num: '06', title: 'COURSE TEST', desc: 'Course assessment with 70% passing threshold to guarantee genuine skill mastery.' },
  ];

  const testimonials = [
    {
      name: 'Karthik Ramanathan',
      role: 'Software Engineer, Chennai',
      quote:
        'I started as an English Newbie with Tamil support. The handwriting tracing canvas and phonics gave me real confidence. Now I crack client meetings effortlessly!',
      rating: 5,
    },
    {
      name: 'Ananya Deshmukh',
      role: 'Final Year Engineering Student, Pune',
      quote:
        'The Student Track GD and Mock Interview practice helped me secure a campus placement with a top MNC! The AI feedback pointed out mistakes nobody told me before.',
      rating: 5,
    },
    {
      name: 'Rajeev Singhania',
      role: 'Operations Director, Bengaluru',
      quote:
        'The Professional track’s email diplomacy and boardroom presentation lessons are world-class. It’s practical executive English, not theoretical textbook rules.',
      rating: 5,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 gradient-hero border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Headlines & CTA */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-brand-blue text-xs font-bold tracking-wide shadow-xs">
                <Sparkles className="w-4 h-4 text-brand-purple" />
                <span>AI-Powered English Communication & Certification Platform</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-navy-900 tracking-tight leading-[1.1] font-display">
                Your Journey to <span className="text-brand-blue">Confident English</span> Starts Here.
              </h1>

              <p className="text-lg sm:text-xl text-slate-600 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                Learn English from the basics, improve your communication, and become confident in every conversation.
                Designed with dedicated tracks for <strong>English Newbies</strong>, <strong>Students</strong>, and{' '}
                <strong>Working Professionals</strong>.
              </p>

              {/* 4 Core Skills Badges */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 pt-2">
                {[
                  { label: 'Speaking', icon: Mic },
                  { label: 'Listening', icon: Headphones },
                  { label: 'Reading', icon: BookMarked },
                  { label: 'Writing', icon: PenTool },
                ].map((s, idx) => {
                  const Icon = s.icon;
                  return (
                    <span
                      key={idx}
                      className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white border border-slate-200 text-xs font-bold text-navy-900 shadow-xs"
                    >
                      <Icon className="w-3.5 h-3.5 text-brand-purple" />
                      {s.label}
                    </span>
                  );
                })}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4">
                <Link
                  href="/register"
                  className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-brand-blue to-brand-purple hover:opacity-95 text-white font-bold text-base shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 group"
                >
                  <span>Get Started Free</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>

                <Link
                  href="/courses"
                  className="w-full sm:w-auto px-7 py-4 rounded-2xl bg-white hover:bg-slate-50 text-navy-900 font-bold text-base border border-slate-300 shadow-sm transition-all flex items-center justify-center gap-2"
                >
                  <BookOpen className="w-5 h-5 text-brand-blue" />
                  <span>Explore 50 Courses</span>
                </Link>
              </div>

              {/* Trust Indicators */}
              <div className="flex items-center justify-center lg:justify-start gap-6 text-xs text-slate-500 pt-4">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Real Certification
                </span>
                <span className="flex items-center gap-1.5">
                  <Globe className="w-4 h-4 text-brand-blue" /> 11+ Known Languages
                </span>
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-purple-600" /> Zero to Fluent
                </span>
              </div>
            </div>

            {/* Right Column: Interactive Illustration Card */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-200">
                {/* Floating Badge */}
                <div className="absolute -top-4 -right-4 px-4 py-2 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-500 text-navy-950 font-black text-xs shadow-lg flex items-center gap-1.5">
                  <Award className="w-4 h-4" /> 50 Full Courses
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-brand-blue font-bold">
                        A
                      </div>
                      <div>
                        <div className="text-sm font-bold text-navy-900">Live AI Evaluation</div>
                        <div className="text-[11px] text-slate-400">Continuous 4-Skill Feedback</div>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                      94% Score
                    </span>
                  </div>

                  {/* AI Writing Correction Preview */}
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                    <span className="font-bold text-slate-500 uppercase text-[10px]">Writing Correction:</span>
                    <div className="text-slate-500 line-through">"i am work in chennai and i speek good english."</div>
                    <div className="text-emerald-700 font-bold flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> "I work in Chennai and speak fluent English."
                    </div>
                  </div>

                  {/* 6 Stages Progress bar */}
                  <div className="space-y-2 pt-2">
                    <div className="flex justify-between text-xs font-semibold text-slate-600">
                      <span>Course Progress: Lesson 1</span>
                      <span className="text-brand-purple font-bold">5 / 6 Stages</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden flex">
                      <div className="w-[83%] bg-gradient-to-r from-brand-blue to-brand-purple rounded-full" />
                    </div>
                  </div>

                  {/* Mode Card Selector preview */}
                  <div className="grid grid-cols-3 gap-2 pt-2 text-center text-[11px] font-bold">
                    <div className="p-2.5 rounded-xl bg-blue-50 text-brand-blue border border-blue-200">
                      Newbie (15)
                    </div>
                    <div className="p-2.5 rounded-xl bg-purple-50 text-brand-purple border border-purple-200">
                      Student (15)
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-100 text-navy-900 border border-slate-200">
                      Pro (20)
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 LEARNING MODES SECTION */}
      <section id="learning-modes" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-purple bg-purple-50 px-3 py-1 rounded-full border border-purple-200">
              Personalized Learning Paths
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-navy-900 tracking-tight font-display">
              Three Distinct Modes. One Confident Outcome.
            </h2>
            <p className="text-slate-600 text-base leading-relaxed">
              Every learner begins with unique goals. SYLLAVUE tailors vocabulary, speaking scenarios, grammar, and
              examinations to your exact stage of life.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {learningModes.map((mode, idx) => (
              <div
                key={idx}
                className={`flex flex-col justify-between rounded-3xl border-2 ${mode.borderColor} p-8 ${mode.lightBg} shadow-card hover:shadow-card-hover transition-all relative overflow-hidden`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-3 py-1 rounded-full text-xs font-black tracking-wide uppercase bg-white text-navy-900 border border-slate-200 shadow-xs">
                      {mode.badge}
                    </span>
                    <span className="text-xs font-black text-slate-500">
                      {mode.coursesCount} Courses
                    </span>
                  </div>

                  <h3 className="text-2xl font-black text-navy-900 tracking-tight font-display mb-2">
                    {mode.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-6 font-medium">
                    {mode.tagline}
                  </p>

                  <div className="space-y-3 mb-6">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Key Highlights:</div>
                    {mode.highlights.map((h, hIdx) => (
                      <div key={hIdx} className="flex items-start gap-2.5 text-xs text-slate-700">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-200/80 space-y-4">
                  <div className="p-3 rounded-xl bg-white/80 border border-slate-200 text-[11px] text-slate-600">
                    <strong className="text-navy-900 block font-bold mb-0.5">Progression Rule:</strong>
                    {mode.examRequirement}
                  </div>

                  <Link
                    href={`/register?mode=${idx === 0 ? 'newbie' : idx === 1 ? 'student' : 'professional'}`}
                    className="w-full py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all"
                  >
                    <span>Start {mode.title}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6-STAGE LEARNING PROCESS SECTION */}
      <section id="how-it-works" className="py-20 bg-slate-50 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-blue bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
              The 6-Stage Pedagogy
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-navy-900 tracking-tight font-display">
              How Every SYLLAVUE Course is Mastered
            </h2>
            <p className="text-slate-600 text-base leading-relaxed">
              No learner completes a course by just skipping videos. Our proven six-stage framework ensures you genuinely
              understand, speak, and write.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-6">
            {sixStages.map((stage, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between hover:-translate-y-1 transition-all"
              >
                <div>
                  <span className="text-3xl font-black text-brand-blue/30 font-display block mb-2">
                    {stage.num}
                  </span>
                  <h4 className="text-base font-black text-navy-900 tracking-tight mb-2">
                    {stage.title}
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {stage.desc}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1 text-[10px] font-bold text-brand-purple">
                  <span>Step {idx + 1} of 6</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SPECIAL FEATURES SECTION */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-purple-600 bg-purple-50 px-3 py-1 rounded-full border border-purple-200">
              Special AI Features
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-navy-900 tracking-tight font-display">
              Engineered for Fluent Human Expression
            </h2>
            <p className="text-slate-600 text-base leading-relaxed">
              Cutting-edge speech synthesis, handwriting canvas stroke analysis, and mode-aware natural language feedback.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-7 rounded-3xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-100 text-brand-blue flex items-center justify-center font-bold">
                <Bot className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-navy-900">AI English Learning Assistant</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Ask any doubt in English or your native language. Get clear explanations, sentence breakdowns, and polite
                everyday alternatives.
              </p>
            </div>

            <div className="p-7 rounded-3xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-purple-100 text-brand-purple flex items-center justify-center font-bold">
                <Mic className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-navy-900">AI Voice Conversation Practice</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Roleplay real situations: job interviews, store shopping, hotel check-ins, or executive meetings. Speak into
                your mic and receive spoken AI responses with tips.
              </p>
            </div>

            <div className="p-7 rounded-3xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center font-bold">
                <PenTool className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-navy-900">Special Newbie Writing System</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Letter tracing on our 4-line digital canvas, missing letter exercises, picture-to-word drills, and daily
                writing notebook with AI feedback.
              </p>
            </div>

            <div className="p-7 rounded-3xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-navy-900">Daily Vocabulary Challenge</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Word of the day with audio pronunciation, translations in 11+ languages, example sentences, and daily
                interactive quiz retention drills.
              </p>
            </div>

            <div className="p-7 rounded-3xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center font-bold">
                <RotateCcw className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-navy-900">Smart Revision System</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Automatically detects your weak grammar topics, repeated misspellings, or low-scoring skills and provides
                personalized revision modules.
              </p>
            </div>

            <div className="p-7 rounded-3xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-cyan-100 text-cyan-600 flex items-center justify-center font-bold">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-navy-900">Verifiable Certification</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Official certificates with unique IDs and public verification QR links upon passing final examinations in
                Newbie, Student, and Professional modes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* OFFICIAL CERTIFICATION SHOWCASE */}
      <section id="certificates" className="py-20 bg-navy-900 text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-navy-800 text-amber-400 text-xs font-bold border border-navy-700">
                <Award className="w-4 h-4" /> Official SYLLAVUE Certification
              </div>

              <h2 className="text-3xl sm:text-5xl font-black tracking-tight font-display">
                Certified Proof of Your English Communication Skills.
              </h2>

              <p className="text-slate-300 leading-relaxed text-base">
                Our certifications are recognized proof of real ability. Earned only after completing all courses and passing
                the 4-skill comprehensive final examination with at least 75%.
              </p>

              <div className="space-y-3 pt-2">
                {[
                  '1. Newbie English Completion Certificate',
                  '2. Student English Communication Certificate',
                  '3. Professional English Communication Certificate',
                ].map((c, i) => (
                  <div key={i} className="flex items-center gap-3 text-sm font-semibold text-slate-200">
                    <CheckCircle2 className="w-5 h-5 text-amber-400" />
                    <span>{c}</span>
                  </div>
                ))}
              </div>

              <div className="pt-4 flex items-center gap-4">
                <Link
                  href="/verify-certificate"
                  className="px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-500 text-navy-950 font-bold text-sm shadow-md transition-colors"
                >
                  Verify a Certificate
                </Link>
                <Link
                  href="/register"
                  className="px-6 py-3 rounded-xl bg-navy-800 hover:bg-navy-700 text-white font-bold text-sm border border-navy-700 transition-colors"
                >
                  Enroll to Get Certified
                </Link>
              </div>
            </div>

            {/* Certificate Visual Mockup */}
            <div className="lg:col-span-6">
              <div className="bg-gradient-to-br from-amber-50 via-white to-amber-50/50 text-navy-950 rounded-3xl p-8 border-4 border-amber-400 shadow-2xl relative">
                <div className="flex items-center justify-between border-b border-amber-200/80 pb-4 mb-4">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-6 h-6 text-brand-blue" />
                    <span className="font-black text-lg text-navy-900">SYLLAVUE</span>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-100 px-2.5 py-1 rounded-full">
                    Official Credential
                  </span>
                </div>
                <div className="text-center space-y-2 py-4">
                  <div className="text-xs uppercase tracking-widest text-slate-500">Conferred Upon</div>
                  <div className="text-2xl font-black text-navy-900 font-display">Learner Name</div>
                  <div className="text-xs text-slate-600 max-w-xs mx-auto">
                    for passing the comprehensive English examination covering Speaking, Listening, Reading, and Writing.
                  </div>
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-amber-200/80 text-[10px] text-slate-500 font-mono">
                  <span>ID: SYL-NEWBIE-2026-9843</span>
                  <span className="text-emerald-700 font-bold">VERIFIED AUTHENTIC</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS SECTION */}
      <section className="py-20 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-blue bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
              Learner Transformations
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-navy-900 tracking-tight font-display">
              Real Stories of Confidence & Career Growth
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((t, idx) => (
              <div
                key={idx}
                className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm flex flex-col justify-between space-y-6"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-1 text-amber-400">
                    {Array.from({ length: t.rating }).map((_, rIdx) => (
                      <Star key={rIdx} className="w-4 h-4 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed italic">
                    "{t.quote}"
                  </p>
                </div>
                <div className="pt-4 border-t border-slate-100">
                  <div className="font-bold text-navy-900 text-sm">{t.name}</div>
                  <div className="text-xs text-slate-500">{t.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8 bg-gradient-to-r from-navy-900 via-brand-blue to-brand-purple rounded-3xl p-12 text-white shadow-xl">
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight font-display">
            Start Your English Journey Today.
          </h2>
          <p className="text-base sm:text-lg text-slate-200 max-w-2xl mx-auto leading-relaxed">
            Join thousands of learners progressing from zero English knowledge to confident everyday and professional
            communication.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Link
              href="/register"
              className="px-8 py-4 rounded-2xl bg-white text-navy-900 font-black text-base shadow-lg hover:bg-slate-100 transition-colors"
            >
              Create Free Account
            </Link>
            <Link
              href="/select-language"
              className="px-8 py-4 rounded-2xl bg-navy-800/80 hover:bg-navy-800 text-white font-bold text-base border border-white/20 transition-colors"
            >
              Choose Known Language
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
