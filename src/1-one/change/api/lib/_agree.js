import { isTitleCase, isUpperCase, toTitleCase, toLowerCase } from './_case.js'
import { openSingle } from '../../../tokenize/model/pairs.js'

// Heal the edges of a sentence, when its first or last words change.
// Shared by insert and remove, and by the noun and verb conversions.

// a capital of its own, not the sentence's - 'Spencer', 'NASA', 'I', or 'Plan B'
const ownsCapital = function (term) {
  if (term.tags.has('ProperNoun') || term.tags.has('Acronym')) {
    return true
  }
  return term.text.length === 1 || !isTitleCase(term.text)
}

// 'WALK TO WORK' is shouted ('I' says nothing), 'Walk To Work' is a title
const isLoud = term => Boolean(term) && isUpperCase(term.text)
const isTitled = term => Boolean(term) && isTitleCase(term.text) && !ownsCapital(term)

// the first word of a sentence lends its capital to a new first word
const passCapital = function (from, to, drop, next) {
  // a numeral has none to lend - the next word says if '2 Dogs Ran' is a title
  if (!/^\p{L}/u.test(from.text)) {
    if (isTitled(next)) {
      to.text = toTitleCase(to.text)
    }
    return
  }
  if (!/^\p{Lu}/u.test(from.text)) {
    return
  }
  to.text = toTitleCase(to.text)
  // 'Walk To Work' -> 'Will Walk To Work'
  if (drop && !ownsCapital(from) && !isTitled(next)) {
    from.text = toLowerCase(from.text)
  }
}

// words added between shouted words are shouted too - 'HE WALKED HOME' -> 'HE WILL WALK HOME'
const passShouting = function (home, i, needle) {
  const near = [home[i - 1], home[i], home[i + 1], home[i - 2]].filter(t => t && t.text.length > 1).slice(0, 2)
  if (near.length === 2 && near.every(isLoud)) {
    needle.forEach(term => (term.text = term.text.toUpperCase()))
  }
}

// quotes, brackets and newlines open a phrase, so they stay in front of it
const passOpening = function (from, to) {
  to.pre = from.pre + to.pre
  from.pre = ''
}

// a bare hyphen joins two words - 'well-fed'
const isJoiner = post => /^[-–]$/.test(post)

// "dogs' bowls" - with no opening quote before it, an apostrophe belongs to its word
const isPossessive = function (terms, i) {
  if (!/^['’]/.test(terms[i].post)) {
    return false
  }
  return !terms.slice(0, i + 1).some(term => openSingle.test(term.pre))
}

// the period of 'Dr. Smith' belongs to its word, but not the one in '"I like cats. Dogs are nice."'
const abbreviationDot = function (terms, i, world) {
  const { text, post } = terms[i]
  if (i === terms.length - 1 || !/^\.[\s,;:]/.test(post) || !/\p{L}/u.test(text)) {
    return ''
  }
  const { isSentence } = world.methods.one.tokenize
  return isSentence(` ${text}.`, world.model.one.abbreviations || {}) ? '' : '.'
}

// periods, commas, closing quotes and brackets end a phrase, so they stay behind it
const passClosing = function (terms, i, to, world) {
  const from = terms[i]
  // nothing to move, or it is part of the word
  if (!from.post || isJoiner(from.post) || isPossessive(terms, i)) {
    return false
  }
  const dot = abbreviationDot(terms, i, world)
  let post = from.post.slice(dot.length)
  // the new words may bring their own ending - 'loudly!'
  if (/[.?!…]/.test(to.post)) {
    post = post.replace(/^[.?!…]+/, '')
  }
  to.post = to.post.trimEnd() + post
  from.post = dot + ' '
  return true
}

export { passCapital, passShouting, passOpening, passClosing, abbreviationDot, isPossessive }
