import { glossaryMatches, glossarySearchWords, normaliseGlossaryText } from "../core/glossary-search.js"
import { unit2GlossaryAreas, unit2GlossaryEntries } from "../data/unit-2-glossary.js"

const search = document.querySelector("#glossary-search")
const area = document.querySelector("#glossary-area")
const clear = document.querySelector("[data-glossary-clear]")
const count = document.querySelector("#glossary-count")
const empty = document.querySelector("[data-glossary-empty]")
const results = document.querySelector("[data-glossary-results]")

function element(tag, className, text) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text) node.textContent = text
  return node
}

function buildTerm(entry) {
  const { term, definition, section, topic, exam, lesson } = entry
  const item = element("li")
  const details = element("details", "glossary-term")
  const summary = element("summary")
  const code = element("span", "glossary-section-code", section)
  code.setAttribute("title", `${section} · ${topic}`)
  summary.append(element("strong", "", term), " ", code)

  const content = element("div", "glossary-definition")
  if (entry.revisionBookExtension) {
    content.append(element("p", "glossary-note", "Extra vocabulary from the revision book. Unit 2 questions focus on Boolean rules and truth tables, not gate circuits."))
  }
  content.append(element("p", "", definition), element("h3", "", "Past exam example"))
  if (exam) {
    content.append(
      element("p", "glossary-citation", `${exam.series} · ${exam.question}`),
      element("p", "", exam.prompt),
    )
    if (exam.optionalPoint) {
      content.append(element("p", "glossary-note", `Optional answer · ${exam.optionalPoint}`))
    }
  } else {
    content.append(element("p", "glossary-note", "No matching question found in the available Unit 2 papers."))
  }

  content.append(element("h3", "", "Where to revise"))
  if (lesson) {
    const link = element("a", "", lesson.title)
    link.href = lesson.href
    content.append(link)
  } else {
    content.append(element("p", "glossary-note", "No published Education Tools lesson section found for this term."))
  }

  details.append(summary, content)
  item.append(details)
  return { item, words: glossarySearchWords(entry), area: entry.area }
}

function buildGroups() {
  const collator = new Intl.Collator("en-GB", { sensitivity: "base", numeric: true })
  const entries = [...unit2GlossaryEntries].sort((a, b) => collator.compare(a.term, b.term))
  const groups = new Map()
  const fragment = document.createDocumentFragment()
  for (const entry of entries) {
    const letter = normaliseGlossaryText(entry.term).charAt(0).toUpperCase()
    if (!groups.has(letter)) {
      const group = element("section", "glossary-group")
      const heading = element("h2", "glossary-letter", letter)
      const list = element("ul", "glossary-list")
      heading.id = `glossary-letter-${letter.toLowerCase()}`
      group.setAttribute("aria-labelledby", heading.id)
      group.append(heading, list)
      fragment.append(group)
      groups.set(letter, { group, list, terms: [] })
    }
    const { list, terms } = groups.get(letter)
    const term = buildTerm(entry)
    list.append(term.item)
    terms.push(term)
  }
  results.append(fragment)
  return groups
}

for (const [code, name] of Object.entries(unit2GlossaryAreas)) {
  area.add(new Option(`${code}. ${name}`, code))
}
const groups = buildGroups()

function updateResults() {
  const queryWords = normaliseGlossaryText(search.value).split(" ").filter(Boolean)
  let matches = 0
  for (const { group, terms } of groups.values()) {
    let groupMatches = 0
    for (const term of terms) {
      const visible = (!area.value || area.value === term.area) && glossaryMatches(term.words, queryWords)
      term.item.hidden = !visible
      if (visible) groupMatches++
    }
    group.hidden = groupMatches === 0
    matches += groupMatches
  }
  const filtered = Boolean(search.value || area.value)
  count.textContent = filtered
    ? `${matches} of ${unit2GlossaryEntries.length} terms`
    : `${unit2GlossaryEntries.length} terms`
  clear.hidden = !filtered
  empty.hidden = matches > 0
}

search.addEventListener("input", updateResults)
area.addEventListener("change", updateResults)
clear.addEventListener("click", () => {
  search.value = ""
  area.value = ""
  search.focus()
  updateResults()
})
document.querySelector("[data-glossary-controls]").hidden = false
document.querySelector("[data-glossary-note]").hidden = false
updateResults()
