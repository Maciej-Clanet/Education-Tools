const months = { "01": "January", "06": "June" }

export function formatGlossaryExam(examples, id, optionalPoint) {
  if (!id) return null
  const [year, month, ref] = id.split("-")
  return {
    id,
    series: `${months[month]} ${year}`,
    question: `Q${ref.replace(/^(\d+)([a-z])/, "$1($2)")}`,
    prompt: examples[id],
    optionalPoint,
  }
}
