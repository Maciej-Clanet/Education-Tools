import { initLessonPage } from "../core/lesson-shell.js"
import { initPairedScenarios } from "../core/paired-scenarios.js"
import { softwareScenarios } from "../data/software-scenarios.js"
import { initLessonWalkthroughs } from "../core/lesson-walkthrough.js"

const lessonConfig = {
  lessonId: "utility-application-and-open-source-software",
  defaultContext: "btec-level-3-unit-2",
  contexts: {
    "btec-level-3-unit-2": {
      label: "BTEC Level 3 Computing Unit 2",
      backHref: "../units/btec-level-3-unit-2.html#section-a",
      backLabel: "Back to Unit 2 content",
      previous: {
        title: "User interfaces",
        description: "Previous in A2 Computer software in a computer system.",
        status: "Live",
        href: "../topics/user-interfaces-and-software-choice.html",
      },
      next: {
        title: "Collecting and processing data",
        description: "Next in A3 Data processing.",
        status: "Live",
        href: "../topics/collecting-and-processing-data.html",
      },
    },
  },
  quiz: {
    storageKey: "lesson-utility-application-and-open-source-software-quiz-v2",
    version: 2,
    totalQuestions: 14,
    passScore: 10,
  },
  examPractice: {
    storageKey:
      "lesson-utility-application-and-open-source-software-exam-practice",
  },
}

function initSoftwareCost() {
  const root = document.querySelector("[data-software-cost]")
  const yearsControl = root.querySelector("[data-cost-years]")
  const options = [...root.querySelectorAll("[data-cost-option]")].map(row => ({
    id: row.dataset.costOption,
    setup: Number(row.querySelector("[data-cost-setup]").value),
    annual: Number(row.querySelector("[data-cost-annual]").value),
  }))
  const pounds = amount => new Intl.NumberFormat("en-GB", {
    style: "currency", currency: "GBP", maximumFractionDigits: 0,
  }).format(amount)
  const render = () => {
    const years = [1, 3, 5].includes(Number(yearsControl.value)) ? Number(yearsControl.value) : 1
    const totals = options.map(option => option.setup + option.annual * years)
    const largest = Math.max(...totals)
    options.forEach((option, index) => {
      root.querySelector(`[data-cost-total="${option.id}"]`).textContent = pounds(totals[index])
      root.querySelector(`[data-cost-bar="${option.id}"]`).style.width = `${totals[index] / largest * 100}%`
    })
    const cheaper = totals[0] < totals[1] ? "A" : "B"
    root.querySelector("[data-cost-summary]").textContent = `Over ${years} ${years === 1 ? "year" : "years"}, A costs ${pounds(totals[0])} and B costs ${pounds(totals[1])}. ${cheaper} costs ${pounds(Math.abs(totals[0] - totals[1]))} less.`
  }
  root.querySelector(".software-cost-controls").hidden = false
  yearsControl.addEventListener("change", render)
  render()
}

initPairedScenarios(softwareScenarios)
document.querySelectorAll(".software-pair-actions").forEach(actions => { actions.hidden = false })
initLessonWalkthroughs()
initSoftwareCost()
initLessonPage(lessonConfig)
