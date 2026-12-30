import { Sing } from '../../../2-two/preTagger/tagSet/_lib.js'
import { matchCase, setChunk, isFixed, getWords, replaceRoot } from './_lib.js'
import { addArticle, needsArticle, withAdjectives } from './_article.js'
import fixDeterminer from './_determiner.js'
import fixVerb from './_verb.js'

// 'they are [doctors]' - this must stay plural, like its subject
const isPredicate = '(we|they|you) (not|#Adv)* (#Cop|become|became) (#Adv|#Adj)*$'

const nounToSingular = function (m, parsed, opts = {}) {
  // already singular?
  if (!parsed.isPlural || isFixed(parsed.root)) {
    return m
  }
  const agree = opts.agree !== false
  if (agree && m.before().has(isPredicate)) {
    return m
  }
  const { methods, model } = m.world
  const { toSingular } = methods.two.transform.noun
  // inflect the root noun
  const words = getWords(parsed.root, 'normal')
  const str = words.join(' ')
  const single = toSingular(str, model)
  // nothing to do - 'sheep', or the lone 's' of 'Galaxy Tab S'
  if (single === str || /(^| )$/.test(single)) {
    return m
  }
  // decide this before the phrase is changed
  const bare = agree && opts.article !== false && (opts.article || needsArticle(m, parsed))
  // 'dogs bark' -> 'dog barks' (before our own words move)
  if (agree && opts.verb !== false) {
    fixVerb(m, parsed, false)
  }
  // 'these dogs' -> 'this dog'
  if (agree) {
    fixDeterminer(withAdjectives(m), 'singular')
  }
  const after = replaceRoot(m, parsed.root, words, single).tag(Sing, 'toSingular')
  // the words before it may be plural too - 'sports cars'
  m.match(parsed.root).match('#Plural').tag(Sing, 'toSingular')
  setChunk(after)
  // the conversion works on the normalized text, so put the original case back
  const terms = after.docs[0] || []
  const before = getWords(parsed.root, 'text').slice(-terms.length)
  if (terms.length === before.length) {
    terms.forEach((term, i) => {
      term.text = matchCase(before[i], term.text)
    })
  }
  // 'sells seashells' -> 'sells a seashell'
  if (bare) {
    return addArticle(m)
  }
  return m
}
export default nounToSingular
