import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { dbStore } from '@/lib/db-store';
import { COURSES_CATALOG } from '@/data/coursesData';

export async function GET() {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const user = await dbStore.findUserById(session.userId);
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  const userProgress = await dbStore.getUserProgressList(session.userId);
  const userMode = user.selectedMode || 'newbie';

  const modeCourses = COURSES_CATALOG.filter((c) => c.mode === userMode);
  const totalCoursesInMode = modeCourses.length;

  const completedInMode = userProgress.filter((p) => p.mode === userMode && p.completed).length;
  const completionPercentage = totalCoursesInMode > 0 ? Math.round((completedInMode / totalCoursesInMode) * 100) : 0;

  const examAttempts = await dbStore.getUserExamAttempts(session.userId);
  const certificates = await dbStore.getUserCertificates(session.userId);

  // Weak skill detection based on past quizzes and exams
  let weakSkills: string[] = [];
  if (examAttempts.length > 0) {
    const latestAttempt = examAttempts[0];
    const breakdown = latestAttempt.skillBreakdown || {};
    Object.entries(breakdown).forEach(([skill, score]: [string, any]) => {
      if (typeof score === 'number' && score < 70) {
        weakSkills.push(skill.charAt(0).toUpperCase() + skill.slice(1));
      }
    });
  }
  if (weakSkills.length === 0) {
    weakSkills = ['Pronunciation Intonation', 'Complex Sentence Formation'];
  }

  return NextResponse.json({
    user: {
      name: user.name,
      email: user.email,
      knownLanguage: user.knownLanguage || 'tamil',
      selectedMode: userMode,
      completedModes: user.completedModes || [],
      unlockedModes: user.unlockedModes || [userMode],
      xp: user.xp || 150,
      currentStreak: user.currentStreak || 3,
      badges: user.badges || ['welcome_learner', 'first_sentence'],
    },
    progress: {
      totalCourses: totalCoursesInMode,
      completedCoursesCount: completedInMode,
      pendingCoursesCount: Math.max(0, totalCoursesInMode - completedInMode),
      completionPercentage,
    },
    weakSkills,
    certificatesCount: certificates.length,
    recentExams: examAttempts.slice(0, 5),
  });
}
