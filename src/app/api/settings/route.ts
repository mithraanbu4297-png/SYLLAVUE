import { NextResponse } from 'next/server';
import { dbStore } from '@/lib/db-store';

/**
 * Public grading thresholds so client previews match the server's pass/fail
 * rules configured by an admin. No learner data is exposed.
 */
export async function GET() {
  const settings = await dbStore.getSettings();
  return NextResponse.json({
    coursePassThreshold: settings.coursePassThreshold,
    finalExamPassThreshold: settings.finalExamPassThreshold,
  });
}
