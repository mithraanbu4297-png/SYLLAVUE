import { NextRequest, NextResponse } from 'next/server';
import { COURSES_CATALOG } from '@/data/coursesData';
import { getLessonContent } from '@/data/lessonsData';
import { getSessionUser } from '@/lib/auth';
import { dbStore } from '@/lib/db-store';

export async function GET(req: NextRequest, { params }: { params: { courseId: string } }) {
  const { courseId } = params;
  const course = COURSES_CATALOG.find((c) => c.courseId === courseId);

  if (!course) {
    return NextResponse.json({ error: 'Course not found' }, { status: 404 });
  }

  const session = await getSessionUser();
  let progress = null;
  if (session) {
    progress = await dbStore.getCourseProgress(session.userId, courseId);
  }

  // Generate 3 structured lessons per course
  const lessons = Array.from({ length: course.lessonsCount || 3 }).map((_, idx) => {
    const lessonId = `${courseId}-l0${idx + 1}`;
    const lessonData = getLessonContent(courseId, lessonId);
    return {
      lessonId,
      orderIndex: idx + 1,
      title: lessonData.title,
      description: lessonData.description,
    };
  });

  return NextResponse.json({
    course,
    progress,
    lessons,
  });
}
