import { findPairs, stripPairs } from '../_pairs.js'
import { quotes as pairs, openQuote as hasOpen, closeQuote as hasClosed } from '../../../1-one/tokenize/model/pairs.js'

const findEnd = function (terms, i) {
  const have = terms[i].pre.match(hasOpen)[0] || ''
  if (!have || !pairs[have]) {
    return null
  }
  const want = pairs[have]
  for (; i < terms.length; i += 1) {
    if (terms[i].post && terms[i].post.match(want)) {
      return i
    }
  }
  return null
}

const find = findPairs(hasOpen, findEnd)
const strip = stripPairs(hasOpen, hasClosed, pairs)
export { find, strip }
