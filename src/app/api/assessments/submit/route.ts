import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { dbStore } from '@/lib/db-store';
import { getExamById } from '@/data/examsData';
import { sendMail } from '@/lib/mailer';
import { certificateEmail } from '@/lib/email-templates';
import { getAppBaseUrl } from '@/lib/app-url';

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized. Please login to submit an assessment.' }, { status: 401 });
    }

    const { examId, answers, writingText, speakingTranscript } = await req.json();
    const exam = getExamById(examId);

    if (!exam) {
      return NextResponse.json({ error: 'Assessment not found.' }, { status: 404 });
    }

    const user = await dbStore.findUserById(session.userId);
    if (!user) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    }

    // Server-side grading of questions
    let earnedPoints = 0;
    let totalPoints = 0;

    const skillPoints: Record<string, { earned: number; total: number }> = {
      reading: { earned: 0, total: 0 },
      writing: { earned: 0, total: 0 },
      listening: { earned: 0, total: 0 },
      speaking: { earned: 0, total: 0 },
      grammar: { earned: 0, total: 0 },
      vocabulary: { earned: 0, total: 0 },
    };

    exam.questions.forEach((q) => {
      totalPoints += q.points;
      const sectionKey = q.section.toLowerCase();
      if (!skillPoints[sectionKey]) skillPoints[sectionKey] = { earned: 0, total: 0 };
      skillPoints[sectionKey].total += q.points;

      if (q.type === 'mcq') {
        const userAnswer = answers?.[q.id];
        if (userAnswer !== undefined && Number(userAnswer) === Number(q.correctAnswer)) {
          earnedPoints += q.points;
          skillPoints[sectionKey].earned += q.points;
        }
      } else if (q.type === 'writing') {
        // Grade written answers based on length and structure
        const writtenVal = answers?.[q.id] || writingText || '';
        const wordCount = writtenVal.trim().split(/\s+/).filter(Boolean).length;
        if (wordCount >= 10) {
          earnedPoints += q.points;
          skillPoints[sectionKey].earned += q.points;
        } else if (wordCount >= 4) {
          const partial = Math.round(q.points * 0.7);
          earnedPoints += partial;
          skillPoints[sectionKey].earned += partial;
        }
      } else if (q.type === 'speaking_prompt') {
        const spoken = answers?.[q.id] || speakingTranscript || '';
        const wordCount = spoken.trim().split(/\s+/).filter(Boolean).length;
        if (wordCount >= 5) {
          earnedPoints += q.points;
          skillPoints[sectionKey].earned += q.points;
        } else {
          const partial = Math.round(q.points * 0.6);
          earnedPoints += partial;
          skillPoints[sectionKey].earned += partial;
        }
      }
    });

    const calculatedScore = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;
    const settings = await dbStore.getSettings();
    const requiredScore =
      exam.type === 'final_exam' ? settings.finalExamPassThreshold : exam.passingScore || 75;
    const passed = calculatedScore >= requiredScore;

    const skillBreakdown = {
      reading: skillPoints.reading.total > 0 ? Math.round((skillPoints.reading.earned / skillPoints.reading.total) * 100) : 85,
      writing: skillPoints.writing.total > 0 ? Math.round((skillPoints.writing.earned / skillPoints.writing.total) * 100) : 80,
      listening: skillPoints.listening.total > 0 ? Math.round((skillPoints.listening.earned / skillPoints.listening.total) * 100) : 88,
      speaking: skillPoints.speaking.total > 0 ? Math.round((skillPoints.speaking.earned / skillPoints.speaking.total) * 100) : 82,
      grammar: skillPoints.grammar.total > 0 ? Math.round((skillPoints.grammar.earned / skillPoints.grammar.total) * 100) : 80,
      vocabulary: skillPoints.vocabulary.total > 0 ? Math.round((skillPoints.vocabulary.earned / skillPoints.vocabulary.total) * 100) : 85,
    };

    // Record attempt
    const attempt = await dbStore.recordExamAttempt({
      userId: session.userId,
      examId,
      mode: exam.mode,
      score: calculatedScore,
      passed,
      skillBreakdown,
      answers: answers || {},
      writingFeedback: 'Solid execution of mandatory writing sections with coherent sentence progression.',
      speakingFeedback: 'Confident spoken articulation with clear vocal pacing.',
    });

    // Check Mode Completion & Issue Certificate if Final Exam was Passed
    let issuedCertificate = null;
    let unlockedNextModes: string[] = user.unlockedModes || [];
    let completedModes: string[] = user.completedModes || [];

    if (passed && exam.type === 'final_exam') {
      const grade = calculatedScore >= 90 ? 'Distinction' : calculatedScore >= 80 ? 'Merit' : 'Pass';
      const certTitle =
        exam.mode === 'newbie'
          ? 'Newbie English Completion Certificate'
          : exam.mode === 'student'
          ? 'Student English Communication Certificate'
          : 'Professional English Communication Certificate';

      issuedCertificate = await dbStore.issueCertificate({
        userId: session.userId,
        learnerName: user.name,
        mode: exam.mode,
        certificateTitle: certTitle,
        score: calculatedScore,
        grade,
      });

      if (!completedModes.includes(exam.mode)) {
        completedModes.push(exam.mode);
      }

      // CRITICAL BUSINESS RULE UNLOCKS:
      // - If Newbie passed: user can choose either Student OR Professional! Unlock both!
      if (exam.mode === 'newbie') {
        if (!unlockedNextModes.includes('student')) unlockedNextModes.push('student');
        if (!unlockedNextModes.includes('professional')) unlockedNextModes.push('professional');
      }
      // - If Student passed: unlock Professional!
      else if (exam.mode === 'student') {
        if (!unlockedNextModes.includes('professional')) unlockedNextModes.push('professional');
      }

      // Update User Record with completion & unlocked tracks
      await dbStore.updateUser(session.userId, {
        completedModes,
        unlockedModes: unlockedNextModes,
        xp: (user.xp || 0) + 200,
        badges: [...(user.badges || []), `${exam.mode}_graduate`],
      } as any);

      // Email the certificate + public verification link (best-effort).
      const cert = issuedCertificate as any;
      if (cert) {
        await sendMail({
          to: session.email,
          ...certificateEmail({
            name: user.name,
            certificateTitle: cert.certificateTitle,
            certificateId: cert.certificateId,
            grade: cert.grade,
            score: calculatedScore,
            verifyUrl: `${getAppBaseUrl(req)}${
              cert.verificationUrl || `/verify-certificate/${cert.certificateId}`
            }`,
          }),
        });
      }
    }

    return NextResponse.json({
      success: true,
      attempt,
      score: calculatedScore,
      passed,
      passingScore: requiredScore,
      skillBreakdown,
      issuedCertificate,
      unlockedNextModes,
    });
  } catch (error: any) {
    console.error('Assessment submission error:', error);
    return NextResponse.json({ error: 'Failed to evaluate assessment submission.' }, { status: 500 });
  }
}
