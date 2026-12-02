export function normaliseGlossaryText(text) {
  return text.toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/['’]/g, "")
    .replace(/\bc#(?![a-z0-9])/g, "csharp")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
}

export function glossarySearchWords({ term, section, topic, areaTitle, aliases }) {
  return [...new Set(normaliseGlossaryText([term, section, topic, areaTitle, ...aliases].join(" ")).split(" "))]
}

export function glossaryMatches(words, queryWords) {
  return queryWords.every((query) => words.some(
    (word) => word.startsWith(query)
      || (query.length > 3 && query.endsWith("s") && word === query.slice(0, -1))
  ))
}
