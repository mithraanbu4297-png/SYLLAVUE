export type LearningMode = 'newbie' | 'student' | 'professional';

export interface ModeRuleCheck {
  allowed: boolean;
  reason?: string;
  nextStep?: string;
}

export interface UserModeState {
  selectedMode: LearningMode | null;
  completedModes: LearningMode[];
  unlockedModes: LearningMode[];
  newbieCompletedCoursesCount: number;
  newbieFinalExamPassed: boolean;
  studentCompletedCoursesCount: number;
  studentFinalExamPassed: boolean;
  studentPracticalAssessmentsPassed: boolean;
  professionalCompletedCoursesCount: number;
  professionalFinalExamPassed: boolean;
}

/**
 * Validates if a user can access a specific learning mode based on strict SYLLAVUE business rules:
 * 1. English Newbie:
 *    - Initially accessible if chosen. Student and Professional locked.
 *    - Must complete all 15 Newbie courses + pass Newbie final examination + get certificate.
 *    - After successful completion, learner can choose either Student OR Professional.
 * 2. Student:
 *    - If chosen directly, only Student is accessible. Newbie and Professional locked.
 *    - Must complete all 15 Student courses + practical assessments + tough Student final exam + get certificate.
 *    - Only after successful completion, unlock Professional mode.
 * 3. Professional:
 *    - If chosen directly, only Professional is accessible. Newbie and Student locked.
 *    - Directly starts Professional without previous mode requirement.
 */
export function canAccessMode(targetMode: LearningMode, userState: UserModeState): ModeRuleCheck {
  // If user selected this mode originally, check mode-specific lockouts
  if (userState.selectedMode === targetMode) {
    return { allowed: true };
  }

  // If this mode is explicitly in unlockedModes
  if (userState.unlockedModes.includes(targetMode)) {
    return { allowed: true };
  }

  // Check Newbie Unlock Rules
  if (targetMode === 'newbie') {
    // If user originally selected Student or Professional, Newbie is locked
    if (userState.selectedMode === 'student' || userState.selectedMode === 'professional') {
      return {
        allowed: false,
        reason: `You are enrolled in the ${userState.selectedMode.toUpperCase()} track. Newbie mode is locked for this track.`,
      };
    }
  }

  // Check Student Unlock Rules
  if (targetMode === 'student') {
    if (userState.selectedMode === 'newbie') {
      const isNewbieFinished =
        userState.completedModes.includes('newbie') ||
        (userState.newbieCompletedCoursesCount >= 15 && userState.newbieFinalExamPassed);
      if (!isNewbieFinished) {
        return {
          allowed: false,
          reason: 'You must complete all 15 Newbie courses and pass the Newbie Final Examination to unlock Student mode.',
          nextStep: 'Complete Newbie Courses and pass the final exam.',
        };
      }
      return { allowed: true };
    }

    if (userState.selectedMode === 'professional') {
      return {
        allowed: false,
        reason: 'You have enrolled in the Professional track. Student track is locked.',
      };
    }
  }

  // Check Professional Unlock Rules
  if (targetMode === 'professional') {
    if (userState.selectedMode === 'newbie') {
      const isNewbieFinished =
        userState.completedModes.includes('newbie') ||
        (userState.newbieCompletedCoursesCount >= 15 && userState.newbieFinalExamPassed);
      if (!isNewbieFinished) {
        return {
          allowed: false,
          reason: 'You must complete all 15 Newbie courses and pass the Newbie Final Examination before unlocking Professional mode.',
          nextStep: 'Complete Newbie Courses and pass the final exam.',
        };
      }
      return { allowed: true };
    }

    if (userState.selectedMode === 'student') {
      const isStudentFinished =
        userState.completedModes.includes('student') ||
        (userState.studentCompletedCoursesCount >= 15 &&
          userState.studentFinalExamPassed &&
          userState.studentPracticalAssessmentsPassed);
      if (!isStudentFinished) {
        return {
          allowed: false,
          reason: 'You must complete all 15 Student courses, all practical assessments, and pass the Student Final Examination to unlock Professional mode.',
          nextStep: 'Finish all Student courses and pass the Student Final Exam.',
        };
      }
      return { allowed: true };
    }
  }

  return { allowed: false, reason: 'This learning mode is currently locked.' };
}
