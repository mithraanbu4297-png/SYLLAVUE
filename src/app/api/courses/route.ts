import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { dbStore } from '@/lib/db-store';
import { COURSES_CATALOG } from '@/data/coursesData';

export async function GET(req: NextRequest) {
  const session = await getSessionUser();
  const searchParams = req.nextUrl.searchParams;
  const requestedMode = searchParams.get('mode');

  let activeMode = requestedMode;
  let userProgressMap: Record<string, any> = {};

  if (session) {
    const user = await dbStore.findUserById(session.userId);
    if (!activeMode) {
      activeMode = user?.selectedMode || 'newbie';
    }
    const progressList = await dbStore.getUserProgressList(session.userId);
    progressList.forEach((p) => {
      userProgressMap[p.courseId] = p;
    });
  } else if (!activeMode) {
    activeMode = 'newbie';
  }

  const filteredCourses = COURSES_CATALOG.filter((c) => (activeMode ? c.mode === activeMode : true)).map((c, index) => {
    const prog = userProgressMap[c.courseId];
    // Sequential progression: Course 1 is always unlocked. Next course unlocks when previous is completed.
    const isFirstCourse = index === 0;
    const prevCourse = index > 0 ? COURSES_CATALOG.filter((x) => x.mode === activeMode)[index - 1] : null;
    const isPrevComplete = prevCourse ? !!userProgressMap[prevCourse.courseId]?.completed : true;
    const isLocked = !isFirstCourse && !isPrevComplete;

    return {
      ...c,
      isCompleted: !!prog?.completed,
      score: prog?.score || 0,
      stagesCompleted: prog?.stagesCompleted || {
        learn: false,
        understand: false,
        practice: false,
        apply: false,
        aiFeedback: false,
        test: false,
      },
      isLocked,
    };
  });

  return NextResponse.json({
    mode: activeMode,
    total: filteredCourses.length,
    courses: filteredCourses,
  });
}
