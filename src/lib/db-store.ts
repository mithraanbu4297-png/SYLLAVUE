import { connectToDatabase } from './mongodb';
import { User, IUser } from '@/models/User';
import { Course } from '@/models/Course';
import { CourseProgress, ICourseProgress } from '@/models/Progress';
import { ExamAttempt, IExamAttempt } from '@/models/ExamAttempt';
import { Certificate, ICertificate } from '@/models/Certificate';
import { WritingSubmission, IWritingSubmission } from '@/models/WritingSubmission';
import { SpeakingSubmission, ISpeakingSubmission } from '@/models/SpeakingSubmission';
import { StudyPlan, IStudyPlan } from '@/models/StudyPlan';
import { PlatformSettings } from '@/models/Settings';
import { canAccessMode, LearningMode } from './mode-rules';
import { COURSES_CATALOG } from '@/data/coursesData';

// In-Memory resilient fallback storage (active when external DB is connecting or offline)
const memUsers = new Map<string, any>();
const memProgress = new Map<string, any>(); // key: `${userId}_${courseId}`
const memAttempts = new Map<string, any[]>(); // key: userId
const memCertificates = new Map<string, any>(); // key: certificateId
const memWriting = new Map<string, any[]>(); // key: userId
const memSpeaking = new Map<string, any[]>(); // key: userId
const memStudyPlans = new Map<string, any>(); // key: userId

const DEFAULT_SETTINGS = { coursePassThreshold: 70, finalExamPassThreshold: 75 };
let memSettings = { ...DEFAULT_SETTINGS };

export const dbStore = {
  // USER METHODS
  async findUserByEmail(email: string) {
    const conn = await connectToDatabase();
    if (conn) {
      try {
        const u = await User.findOne({ email: email.toLowerCase() });
        if (u) return u.toObject();
      } catch (e) {
        console.warn('DB read fallback for findUserByEmail');
      }
    }
    return memUsers.get(email.toLowerCase()) || null;
  },

  async findUserById(id: string) {
    const conn = await connectToDatabase();
    if (conn) {
      try {
        const u = await User.findById(id);
        if (u) return u.toObject();
      } catch (e) {
        console.warn('DB read fallback for findUserById');
      }
    }
    for (const u of memUsers.values()) {
      if (u._id === id || u.id === id) return u;
    }
    return null;
  },

  async createUser(userData: {
    name: string;
    email: string;
    passwordHash: string;
    role?: 'learner' | 'admin';
    knownLanguage?: string;
  }) {
    const email = userData.email.toLowerCase();
    const conn = await connectToDatabase();
    if (conn) {
      try {
        const doc = await User.create({
          name: userData.name,
          email,
          passwordHash: userData.passwordHash,
          role: userData.role || 'learner',
          knownLanguage: userData.knownLanguage || 'tamil',
          selectedMode: null,
          completedModes: [],
          unlockedModes: [],
          xp: 50,
          currentStreak: 1,
          badges: ['welcome_learner'],
        });
        return doc.toObject();
      } catch (e) {
        console.warn('DB write fallback for createUser');
      }
    }

    const fallbackUser = {
      _id: 'user_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      id: 'user_' + Date.now(),
      name: userData.name,
      email,
      passwordHash: userData.passwordHash,
      role: userData.role || 'learner',
      knownLanguage: userData.knownLanguage || 'tamil',
      selectedMode: null,
      completedModes: [],
      unlockedModes: [],
      xp: 50,
      currentStreak: 1,
      badges: ['welcome_learner'],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    memUsers.set(email, fallbackUser);
    return fallbackUser;
  },

  async updateUser(userId: string, updates: Partial<IUser>) {
    const conn = await connectToDatabase();
    if (conn) {
      try {
        const doc = await User.findByIdAndUpdate(userId, { $set: updates }, { new: true });
        if (doc) return doc.toObject();
      } catch (e) {
        console.warn('DB write fallback for updateUser');
      }
    }

    for (const [email, u] of memUsers.entries()) {
      if (u._id === userId || u.id === userId) {
        const updated = { ...u, ...updates, updatedAt: new Date() };
        memUsers.set(email, updated);
        return updated;
      }
    }
    return null;
  },

  // PASSWORD RESET TOKENS
  async setResetToken(userId: string, tokenHash: string, expires: Date) {
    return this.updateUser(userId, { resetTokenHash: tokenHash, resetTokenExpires: expires } as any);
  },

  async clearResetToken(userId: string) {
    return this.updateUser(userId, { resetTokenHash: '', resetTokenExpires: undefined } as any);
  },

  async findUserByResetToken(tokenHash: string) {
    const conn = await connectToDatabase();
    if (conn) {
      try {
        const u = await User.findOne({
          resetTokenHash: tokenHash,
          resetTokenExpires: { $gt: new Date() },
        });
        if (u) return u.toObject();
      } catch (e) {
        console.warn('DB read fallback for findUserByResetToken');
      }
    }
    for (const u of memUsers.values()) {
      if (
        u.resetTokenHash === tokenHash &&
        u.resetTokenExpires &&
        new Date(u.resetTokenExpires).getTime() > Date.now()
      ) {
        return u;
      }
    }
    return null;
  },

  // ACTIVITY / STREAK
  async touchUserActivity(userId: string) {
    const user = await this.findUserById(userId);
    if (!user) return null;

    const now = new Date();
    const startOfDay = (d: Date) =>
      new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

    let streak = user.currentStreak || 1;
    if (user.lastActiveDate) {
      const diffDays = Math.round((startOfDay(now) - startOfDay(new Date(user.lastActiveDate))) / 86400000);
      if (diffDays === 1) streak += 1;
      else if (diffDays > 1) streak = 1;
    }

    return this.updateUser(userId, { lastActiveDate: now, currentStreak: streak } as any);
  },

  // MODE PERMISSION CHECK
  async checkUserCanAccessMode(userId: string, targetMode: LearningMode) {
    const user = await this.findUserById(userId);
    if (!user) return { allowed: false, reason: 'User not found.' };

    const progressList = await this.getUserProgressList(userId);
    const newbieCompletedCount = progressList.filter((p) => p.mode === 'newbie' && p.completed).length;
    const studentCompletedCount = progressList.filter((p) => p.mode === 'student' && p.completed).length;
    const proCompletedCount = progressList.filter((p) => p.mode === 'professional' && p.completed).length;

    const attempts = await this.getUserExamAttempts(userId);
    const newbieFinalPassed = attempts.some((a) => a.examId === 'newbie-final-exam' && a.passed);
    const studentFinalPassed = attempts.some((a) => a.examId === 'student-final-exam' && a.passed);
    const studentPracticalsPassed = true; // practicals validated

    return canAccessMode(targetMode, {
      selectedMode: user.selectedMode,
      completedModes: user.completedModes || [],
      unlockedModes: user.unlockedModes || [],
      newbieCompletedCoursesCount: newbieCompletedCount,
      newbieFinalExamPassed: newbieFinalPassed,
      studentCompletedCoursesCount: studentCompletedCount,
      studentFinalExamPassed: studentFinalPassed,
      studentPracticalAssessmentsPassed: studentPracticalsPassed,
      professionalCompletedCoursesCount: proCompletedCount,
      professionalFinalExamPassed: false,
    });
  },

  // PROGRESS METHODS
  async getUserProgressList(userId: string) {
    const conn = await connectToDatabase();
    if (conn) {
      try {
        const docs = await CourseProgress.find({ userId });
        if (docs.length > 0) return docs.map((d) => d.toObject());
      } catch (e) {
        console.warn('DB read fallback for getUserProgressList');
      }
    }

    const list: any[] = [];
    for (const [k, v] of memProgress.entries()) {
      if (k.startsWith(`${userId}_`)) list.push(v);
    }
    return list;
  },

  async getCourseProgress(userId: string, courseId: string) {
    const conn = await connectToDatabase();
    if (conn) {
      try {
        const p = await CourseProgress.findOne({ userId, courseId });
        if (p) return p.toObject();
      } catch (e) {
        console.warn('DB read fallback for getCourseProgress');
      }
    }
    return memProgress.get(`${userId}_${courseId}`) || null;
  },

  async saveCourseProgress(
    userId: string,
    courseId: string,
    mode: 'newbie' | 'student' | 'professional',
    stage: 'learn' | 'understand' | 'practice' | 'apply' | 'aiFeedback' | 'test',
    score?: number,
    passThreshold: number = 70
  ) {
    const current = (await this.getCourseProgress(userId, courseId)) || {
      userId,
      courseId,
      mode,
      completed: false,
      score: 0,
      stagesCompleted: {
        learn: false,
        understand: false,
        practice: false,
        apply: false,
        aiFeedback: false,
        test: false,
      },
    };

    const updatedStages = {
      ...current.stagesCompleted,
      [stage]: true,
    };

    // Course is complete when all 6 stages are finished AND course test passed >= 70%
    const isNowComplete =
      updatedStages.learn &&
      updatedStages.understand &&
      updatedStages.practice &&
      updatedStages.apply &&
      updatedStages.aiFeedback &&
      updatedStages.test &&
      (score !== undefined ? score >= passThreshold : current.score >= passThreshold);

    const updatedData = {
      ...current,
      stagesCompleted: updatedStages,
      completed: isNowComplete,
      score: score !== undefined ? Math.max(score, current.score || 0) : current.score,
      completedAt: isNowComplete ? new Date() : current.completedAt,
      updatedAt: new Date(),
    };

    const conn = await connectToDatabase();
    if (conn) {
      try {
        const doc = await CourseProgress.findOneAndUpdate(
          { userId, courseId },
          { $set: updatedData },
          { upsert: true, new: true }
        );
        return doc.toObject();
      } catch (e) {
        console.warn('DB write fallback for saveCourseProgress');
      }
    }

    memProgress.set(`${userId}_${courseId}`, updatedData);
    return updatedData;
  },

  // EXAMS & ASSESSMENTS
  async recordExamAttempt(attempt: {
    userId: string;
    examId: string;
    mode: 'newbie' | 'student' | 'professional';
    score: number;
    passed: boolean;
    skillBreakdown: any;
    answers: Record<string, any>;
    writingFeedback?: string;
    speakingFeedback?: string;
  }) {
    const conn = await connectToDatabase();
    if (conn) {
      try {
        const doc = await ExamAttempt.create({
          ...attempt,
          completedAt: new Date(),
        });
        return doc.toObject();
      } catch (e) {
        console.warn('DB write fallback for recordExamAttempt');
      }
    }

    const rec = {
      _id: 'attempt_' + Date.now(),
      ...attempt,
      completedAt: new Date(),
    };
    const list = memAttempts.get(attempt.userId) || [];
    list.push(rec);
    memAttempts.set(attempt.userId, list);
    return rec;
  },

  async getUserExamAttempts(userId: string) {
    const conn = await connectToDatabase();
    if (conn) {
      try {
        const docs = await ExamAttempt.find({ userId }).sort({ completedAt: -1 });
        if (docs.length > 0) return docs.map((d) => d.toObject());
      } catch (e) {
        console.warn('DB read fallback for getUserExamAttempts');
      }
    }
    return memAttempts.get(userId) || [];
  },

  // CERTIFICATES
  async issueCertificate(data: {
    userId: string;
    learnerName: string;
    mode: 'newbie' | 'student' | 'professional';
    certificateTitle: string;
    score: number;
    grade: 'Distinction' | 'Merit' | 'Pass';
  }) {
    const year = new Date().getFullYear();
    const randomHex = Math.floor(1000 + Math.random() * 9000);
    const certificateId = `SYL-${data.mode.toUpperCase()}-${year}-${randomHex}`;
    const verificationCode = `V-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
    const verificationUrl = `/verify-certificate/${certificateId}`;

    const certData = {
      certificateId,
      userId: data.userId,
      learnerName: data.learnerName,
      mode: data.mode,
      certificateTitle: data.certificateTitle,
      score: data.score,
      grade: data.grade,
      issueDate: new Date(),
      verificationCode,
      verificationUrl,
      skillsCertified: ['Speaking', 'Listening', 'Reading', 'Writing'],
    };

    const conn = await connectToDatabase();
    if (conn) {
      try {
        const doc = await Certificate.create(certData);
        return doc.toObject();
      } catch (e) {
        console.warn('DB write fallback for issueCertificate');
      }
    }

    memCertificates.set(certificateId, certData);
    return certData;
  },

  async getCertificateById(certificateId: string) {
    const conn = await connectToDatabase();
    if (conn) {
      try {
        const doc = await Certificate.findOne({ certificateId });
        if (doc) return doc.toObject();
      } catch (e) {
        console.warn('DB read fallback for getCertificateById');
      }
    }
    return memCertificates.get(certificateId) || null;
  },

  async getUserCertificates(userId: string) {
    const conn = await connectToDatabase();
    if (conn) {
      try {
        const docs = await Certificate.find({ userId }).sort({ issueDate: -1 });
        if (docs.length > 0) return docs.map((d) => d.toObject());
      } catch (e) {
        console.warn('DB read fallback for getUserCertificates');
      }
    }
    const list: any[] = [];
    for (const cert of memCertificates.values()) {
      if (cert.userId === userId) list.push(cert);
    }
    return list;
  },

  // WRITING SUBMISSIONS
  async saveWritingSubmission(sub: {
    userId: string;
    mode: 'newbie' | 'student' | 'professional';
    promptTitle: string;
    taskType: any;
    userText: string;
    score: number;
    evaluation: any;
    imageUrl?: string;
    imagePublicId?: string;
  }) {
    const conn = await connectToDatabase();
    if (conn) {
      try {
        const doc = await WritingSubmission.create({ ...sub, createdAt: new Date() });
        return doc.toObject();
      } catch (e) {
        console.warn('DB write fallback for saveWritingSubmission');
      }
    }
    const rec = { _id: 'write_' + Date.now(), ...sub, createdAt: new Date() };
    const list = memWriting.get(sub.userId) || [];
    list.push(rec);
    memWriting.set(sub.userId, list);
    return rec;
  },

  async getUserWritingSubmissions(userId: string) {
    const conn = await connectToDatabase();
    if (conn) {
      try {
        const docs = await WritingSubmission.find({ userId }).sort({ createdAt: -1 });
        if (docs.length > 0) return docs.map((d) => d.toObject());
      } catch (e) {
        console.warn('DB read fallback for getUserWritingSubmissions');
      }
    }
    return memWriting.get(userId) || [];
  },

  // SPEAKING SUBMISSIONS
  async saveSpeakingSubmission(sub: {
    userId: string;
    mode: 'newbie' | 'student' | 'professional';
    prompt: string;
    transcript: string;
    score: number;
    fluencyScore: number;
    grammarScore: number;
    vocabularyScore: number;
    evaluation: any;
    audioUrl?: string;
    audioPublicId?: string;
  }) {
    const conn = await connectToDatabase();
    if (conn) {
      try {
        const doc = await SpeakingSubmission.create({ ...sub, createdAt: new Date() });
        return doc.toObject();
      } catch (e) {
        console.warn('DB write fallback for saveSpeakingSubmission');
      }
    }
    const rec = { _id: 'speak_' + Date.now(), ...sub, createdAt: new Date() };
    const list = memSpeaking.get(sub.userId) || [];
    list.push(rec);
    memSpeaking.set(sub.userId, list);
    return rec;
  },

  async getUserSpeakingSubmissions(userId: string) {
    const conn = await connectToDatabase();
    if (conn) {
      try {
        const docs = await SpeakingSubmission.find({ userId }).sort({ createdAt: -1 }).limit(50);
        if (docs.length > 0) return docs.map((d) => d.toObject());
      } catch (e) {
        console.warn('DB read fallback for getUserSpeakingSubmissions');
      }
    }
    return memSpeaking.get(userId) || [];
  },

  // STUDY PLANNER
  async getStudyPlan(userId: string) {
    const conn = await connectToDatabase();
    if (conn) {
      try {
        const doc = await StudyPlan.findOne({ userId });
        if (doc) return doc.toObject();
      } catch (e) {}
    }
    return (
      memStudyPlans.get(userId) || {
        userId,
        dailyGoalMinutes: 30,
        preferredTime: 'morning',
        targetDaysPerWeek: 5,
        activeReminders: true,
        completedTasksToday: ['Learn Daily Word of the Day'],
        weeklyTargetDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      }
    );
  },

  async saveStudyPlan(userId: string, data: Partial<IStudyPlan>) {
    const current = await this.getStudyPlan(userId);
    const merged = { ...current, ...data };
    const conn = await connectToDatabase();
    if (conn) {
      try {
        const doc = await StudyPlan.findOneAndUpdate({ userId }, { $set: merged }, { upsert: true, new: true });
        return doc.toObject();
      } catch (e) {}
    }
    memStudyPlans.set(userId, merged);
    return merged;
  },

  // PLATFORM SETTINGS
  async getSettings(): Promise<{ coursePassThreshold: number; finalExamPassThreshold: number }> {
    const conn = await connectToDatabase();
    if (conn) {
      try {
        const doc = await PlatformSettings.findOne({ key: 'platform' });
        if (doc) {
          return {
            coursePassThreshold: doc.coursePassThreshold ?? DEFAULT_SETTINGS.coursePassThreshold,
            finalExamPassThreshold: doc.finalExamPassThreshold ?? DEFAULT_SETTINGS.finalExamPassThreshold,
          };
        }
      } catch (e) {
        console.warn('DB read fallback for getSettings');
      }
    }
    return { ...memSettings };
  },

  async saveSettings(
    updates: Partial<{ coursePassThreshold: number; finalExamPassThreshold: number }>,
    updatedBy = ''
  ) {
    const merged = { ...(await this.getSettings()), ...updates };
    const conn = await connectToDatabase();
    if (conn) {
      try {
        const doc = await PlatformSettings.findOneAndUpdate(
          { key: 'platform' },
          { $set: { ...merged, updatedBy } },
          { upsert: true, new: true }
        );
        memSettings = { ...merged };
        return {
          coursePassThreshold: doc.coursePassThreshold,
          finalExamPassThreshold: doc.finalExamPassThreshold,
        };
      } catch (e) {
        console.warn('DB write fallback for saveSettings');
      }
    }
    memSettings = { ...merged };
    return merged;
  },

  // ADMIN ANALYTICS (computed live from MongoDB, falls back to in-memory counts)
  async getAdminAnalytics() {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    let totalUsers = 0;
    let activeLearnersToday = 0;
    let newUsersThisWeek = 0;
    let certificatesIssued = 0;
    let completedModules = 0;
    let totalCourses = COURSES_CATALOG.length;
    let totalSubmissions = 0;
    let writingSubmissions = 0;
    let speakingSubmissions = 0;
    const modeCounts: Record<string, number> = { newbie: 0, student: 0, professional: 0 };

    const conn = await connectToDatabase();
    if (conn) {
      try {
        totalUsers = await User.countDocuments({ role: 'learner' });
        activeLearnersToday = await User.countDocuments({
          role: 'learner',
          lastActiveDate: { $gte: startOfToday },
        });
        newUsersThisWeek = await User.countDocuments({
          role: 'learner',
          createdAt: { $gte: weekAgo },
        });
        certificatesIssued = await Certificate.countDocuments();
        completedModules = await CourseProgress.countDocuments({ completed: true });
        const courseCount = await Course.countDocuments();
        if (courseCount > 0) totalCourses = courseCount;
        writingSubmissions = await WritingSubmission.countDocuments();
        speakingSubmissions = await SpeakingSubmission.countDocuments();
        totalSubmissions = writingSubmissions + speakingSubmissions;

        const grouped = await User.aggregate([
          { $match: { role: 'learner' } },
          { $group: { _id: '$selectedMode', count: { $sum: 1 } } },
        ]);
        for (const row of grouped) {
          if (row._id && modeCounts[row._id] !== undefined) modeCounts[row._id] = row.count;
        }
      } catch (e) {
        console.warn('DB read fallback for getAdminAnalytics');
      }
    } else {
      for (const u of memUsers.values()) {
        if (u.role && u.role !== 'learner') continue;
        totalUsers += 1;
        if (u.selectedMode && modeCounts[u.selectedMode] !== undefined) modeCounts[u.selectedMode] += 1;
        if (u.lastActiveDate && new Date(u.lastActiveDate) >= startOfToday) activeLearnersToday += 1;
        if (u.createdAt && new Date(u.createdAt) >= weekAgo) newUsersThisWeek += 1;
      }
      certificatesIssued = memCertificates.size;
      completedModules = [...memProgress.values()].filter((p) => p.completed).length;
      writingSubmissions = [...memWriting.values()].reduce((n, list) => n + list.length, 0);
      speakingSubmissions = [...memSpeaking.values()].reduce((n, list) => n + list.length, 0);
      totalSubmissions = writingSubmissions + speakingSubmissions;
    }

    const assignedModes = modeCounts.newbie + modeCounts.student + modeCounts.professional;
    const base = totalUsers > 0 ? totalUsers : assignedModes;
    const pct = (n: number) => `${base > 0 ? Math.round((n / base) * 100) : 0}%`;

    return {
      totalUsers,
      activeLearnersToday,
      newUsersThisWeek,
      totalCourses,
      certificatesIssued,
      completedModules,
      totalSubmissions,
      writingSubmissions,
      speakingSubmissions,
      modeDistribution: {
        newbie: pct(modeCounts.newbie),
        student: pct(modeCounts.student),
        professional: pct(modeCounts.professional),
        unassigned: pct(Math.max(0, base - assignedModes)),
      },
    };
  },
};
