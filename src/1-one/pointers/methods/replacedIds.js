// The ids of the terms that were replaced, on the first and on the last new term.
// Symbols stay out of the json output, but are copied by .clone()
const startIds = Symbol('startIds')
const endIds = Symbol('endIds')

/** let the new terms take the place of these terms */
const rememberReplaced = function (terms, newTerms) {
  newTerms[0][startIds] = terms.flatMap(term => [term.id, ...(term[startIds] || [])])
  newTerms.at(-1)[endIds] = terms.flatMap(term => [term.id, ...(term[endIds] || [])])
}

/** find the term that a view starts on, or the one that replaced it */
const findStart = function (terms, id) {
  return terms.findIndex(term => term.id === id || term[startIds]?.includes(id))
}

/** find the term that a view ends on, or the one that replaced it */
const findEnd = function (terms, id) {
  return terms.findIndex(term => term.id === id || term[endIds]?.includes(id))
}
export { rememberReplaced, findStart, findEnd }
