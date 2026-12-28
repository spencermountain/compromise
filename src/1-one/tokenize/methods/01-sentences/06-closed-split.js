// a quotation or parenthetical can finish its sentence
// like - 'he said, "I am." I think so.'
// but not - 'he said "yo!" and left.', or '"no!" John said.'
const boundary = /[.!?\u2026]["\u201D)]\s+(?=["\u201C(]?\p{Lu})/gu
const startsInside = /^\s*["\u201C(]/

const count = (str, char) => str.split(char).length - 1

const closedSplit = function (sentences, world) {
  const isSentence = world.methods.one.tokenize.isSentence
  const abbrevs = world.model.one.abbreviations || new Set()
  const arr = []
  for (const str of sentences) {
    let start = 0
    // only count the new text each time - re-reading all of it is quadratic
    let seen = 0
    let parens = 0
    let curly = 0
    let straight = 0
    for (const m of str.matchAll(boundary)) {
      const end = m.index + m[0].length
      const chunk = str.slice(seen, end)
      seen = end
      parens += count(chunk, '(') - count(chunk, ')')
      curly += count(chunk, '\u201C') - count(chunk, '\u201D')
      straight += count(chunk, '"')
      // still inside of another one
      if (parens > 0 || curly > 0 || straight % 2 === 1) {
        continue
      }
      // skip '"no!" John said', and '(formerly Acme Inc.) John'
      const isInside = startsInside.test(str.slice(start, start + 20))
      if (isInside || !isSentence(str.slice(Math.max(start, m.index - 64), m.index + 1), abbrevs)) {
        continue
      }
      arr.push(str.slice(start, end))
      start = end
    }
    arr.push(str.slice(start))
  }
  return arr
}
export default closedSplit
