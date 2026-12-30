import hasPlural from './hasPlural.js'
import { Plur } from '../../../2-two/preTagger/tagSet/_lib.js'
import { matchCase, setChunk, isFixed, getWords, replaceRoot } from './_lib.js'
import { removeArticle, withAdjectives } from './_article.js'
import fixDeterminer from './_determiner.js'
import fixVerb from './_verb.js'

const nounToPlural = function (m, parsed, opts = {}) {
  // already plural, or is a plural not appropriate?
  if (parsed.isPlural || isFixed(parsed.root) || !hasPlural(parsed.root)) {
    return m
  }
  const { methods, model } = m.world
  const { toPlural } = methods.two.transform.noun
  // inflect the root noun
  const words = getWords(parsed.root, 'text')
  const str = words.join(' ')
  if (!str) {
    return m
  }
  let plural = toPlural(str, model)
  // 'MOUSE' -> 'MICE'
  if (str === str.toUpperCase()) {
    plural = matchCase(str, toPlural(str.toLowerCase(), model))
  }
  // nothing to do - 'sheep'
  if (plural === str) {
    return m
  }
  const agree = opts.agree !== false
  // 'dog barks' -> 'dogs bark' (before our own words move)
  if (agree && opts.verb !== false) {
    fixVerb(m, parsed, true)
  }
  // 'this dog' -> 'these dogs'
  if (agree) {
    fixDeterminer(withAdjectives(m), 'plural')
  }
  const after = replaceRoot(m, parsed.root, words, plural).tag(Plur, 'toPlural')
  setChunk(after)
  // 'a captain' -> 'captains'
  if (agree) {
    return removeArticle(m)
  }
  return m
}
export default nounToPlural
