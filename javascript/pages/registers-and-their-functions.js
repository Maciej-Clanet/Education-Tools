import { initLessonPage } from "../core/lesson-shell.js"
import { initLessonWalkthroughs } from "../core/lesson-walkthrough.js"
import { initPairedScenarios } from "../core/paired-scenarios.js"

const lessonConfig = {
  lessonId: "registers-and-their-functions",
  defaultContext: "btec-level-3-unit-2",
  contexts: {
    "btec-level-3-unit-2": {
      label: "BTEC Level 3 Computing Unit 2",
      backHref: "../units/btec-level-3-unit-2.html#section-b",
      backLabel: "Back to Unit 2 content",
      previous: {
        title: "CPU architecture for different systems",
        description: "Previous in B2 The concepts of microarchitecture.",
        status: "Live",
        href: "../topics/cpu-architecture-for-different-systems.html",
      },
      next: {
        title: "Interrupts and register handling",
        description: "Next in B3 Registers and register handling.",
        status: "Live",
        href: "../topics/interrupts-and-register-handling.html",
      },
    },
  },
  quiz: {
    storageKey: "lesson-registers-and-their-functions-quiz-v2",
    version: 2,
    passScore: 8,
  },
  examPractice: {
    storageKey: "lesson-registers-and-their-functions-exam-practice",
  },
}

initLessonPage(lessonConfig)
initLessonWalkthroughs()

const scenarios = {
  next: { acceptedPairs: [["pc", "address"]], explanation: "PC holds the address of the next instruction, 202." },
  read: { acceptedPairs: [["mdr", "transfer"]], explanation: "MDR receives the data read from memory. MAR holds 13." },
  current: { acceptedPairs: [["ir", "instruction"]], explanation: "IR keeps the current instruction while MDR is used for the operand." },
}
for (const scenario of Object.values(scenarios)) {
  scenario.incompleteMessage = "Choose both a register and a reason."
  scenario.successMessage = "Correct register and reason."
  scenario.retryMessage = "Check the register and its role."
}
initPairedScenarios(scenarios)
document.querySelectorAll(".cpu-case-actions").forEach(controls => { controls.hidden = false })
