import { initLessonPage } from "../core/lesson-shell.js"
import { initErrorCorrection } from "../core/error-correction-activities.js"
import { initPairedScenarios } from "../core/paired-scenarios.js"
import { correctionScenarios } from "../data/error-correction-model.js"

const lessonConfig = {
  lessonId: "error-correction-with-arq-and-fec",
  defaultContext: "btec-level-3-unit-2",
  contexts: {
    "btec-level-3-unit-2": {
      label: "BTEC Level 3 Computing Unit 2",
      backHref: "../units/btec-level-3-unit-2.html#section-e",
      backLabel: "Back to Unit 2 content",
      previous: {
        title: "Error detection methods",
        description: "Previous in E2 Error detection.",
        status: "Live",
        href: "../topics/error-detection-methods.html",
      },
      next: {
        title: "Boolean logic",
        description: "Next in F1 Boolean logic.",
        status: "Live",
        href: "../topics/boolean-logic.html",
      },
    },
  },
  quiz: {
    storageKey: "lesson-error-correction-with-arq-and-fec-quiz",
    passScore: 4,
    version: 1,
  },
  examPractice: {
    storageKey: "lesson-error-correction-with-arq-and-fec-exam-practice",
  },
}


initLessonPage(lessonConfig)
initErrorCorrection()
initPairedScenarios(correctionScenarios)
document.querySelectorAll('[data-scenario-controls]').forEach(element => { element.hidden = false })
