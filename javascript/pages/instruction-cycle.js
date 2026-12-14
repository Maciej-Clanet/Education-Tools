import { initLessonPage } from "../core/lesson-shell.js"
import { initLessonWalkthroughs } from "../core/lesson-walkthrough.js"

const lessonConfig = {
  lessonId: "instruction-cycle",
  defaultContext: "btec-level-3-unit-2",
  contexts: {
    "btec-level-3-unit-2": {
      label: "BTEC Level 3 Computing Unit 2",
      backHref: "../units/btec-level-3-unit-2.html#section-b",
      backLabel: "Back to Unit 2 content",
      previous: {
        title: "Emulation",
        description: "Previous in B1 Approaches to computer architecture.",
        status: "Live",
        href: "../topics/emulation-in-computer-systems.html",
      },
      next: {
        title: "CPU performance, instruction sets, and cache",
        description: "Next in B2 The concepts of microarchitecture.",
        status: "Live",
        href: "../topics/cpu-performance-instruction-sets-and-cache.html",
      },
    },
  },
  quiz: {
    storageKey: "lesson-instruction-cycle-quiz-v2",
    version: 2,
    passScore: 6,
  },
  examPractice: {
    storageKey: "lesson-instruction-cycle-exam-practice",
  },
}

initLessonPage(lessonConfig)
initLessonWalkthroughs()
