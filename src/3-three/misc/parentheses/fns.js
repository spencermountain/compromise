import { findPairs, stripPairs } from '../_pairs.js'
const hasOpen = /\(/
const hasClosed = /\)/
const pairs = { '(': ')' }

const findEnd = function (terms, i) {
  const start = i
  let depth = (terms[i].pre.match(/\(/g) || []).length
  for (; i < terms.length; i += 1) {
    if (i > start && terms[i].pre) {
      depth += (terms[i].pre.match(/\(/g) || []).length
    }
    if (terms[i].post) {
      depth -= (terms[i].post.match(/\)/g) || []).length
    }
    if (depth <= 0) {
      return i
    }
  }
  return null
}

const find = findPairs(hasOpen, findEnd)
const strip = stripPairs(hasOpen, hasClosed, pairs)
export { find, strip }
