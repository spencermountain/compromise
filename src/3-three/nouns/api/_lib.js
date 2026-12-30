import { keepWord } from '../../_lib.js'
import { retag } from '../../../API/_helpers.js'
import { matchCase } from '../../../1-one/change/api/lib/_case.js'

// new words have no chunk, and .nouns() needs one to find them again
const setChunk = function (m) {
  m.docs.forEach(terms => {
    terms.forEach(term => {
      term.chunk = 'Noun'
    })
  })
  return m
}

// a plural possessive keeps its apostrophe in the whitespace - "dogs' bowls"
const hasApostrophe = term => /^['’] /.test(term.post)

// "spencer's" or "the boys'" - these do not inflect
const isPossessive = root => root.has('#Poss') || root.docs.some(terms => terms.some(hasApostrophe))

// an acronym, already pluralized - 'CDs'
const isPluralAcronym = root => /^\p{Lu}{2,}s$/u.test(root.text('trim'))

// these stay as they are, and so do the words around them - "boys'", 'CDs', 'cats/dogs'
const isFixed = root => isPossessive(root) || isPluralAcronym(root) || root.text().includes('/')

const hasLetter = /[\p{L}\p{N}]/u

// the words of a noun, without their punctuation, or any emoticon after them - 'dog house ;)'
const getWords = function (root, form) {
  const words = (root.docs[0] || []).map(term => term[form])
  while (words.length > 0 && !hasLetter.test(words.at(-1))) {
    words.pop()
  }
  return words
}

// swap only the words with a new form, so the rest of 'song "Lakota"' keeps its spelling and tags.
// replaceWith() keeps the punctuation and case of each swapped word
const replaceRoot = function (m, root, words, str) {
  const found = m.match(root)
  if (!found.found) {
    return found
  }
  const after = str.split(' ')
  let from = 0
  let to = words.length
  // a contraction is replaced as one
  const eachWord = after.length === words.length && !root.has('@hasContraction')
  if (eachWord) {
    while (from < to && words[from] === after[from]) {
      from += 1
    }
    while (to > from && words[to - 1] === after[to - 1]) {
      to -= 1
    }
  }
  const [n, start] = found.fullPointer[0]
  const span = found.update([[n, start + from, start + to]])
  const swapped = span.replaceWith(after.slice(from, to).join(' '), keepWord)
  if (!eachWord) {
    return swapped
  }
  // tag the whole phrase from scratch, in case it is a name - 'Christian church', 'dog house'
  const terms = found.docs[0]
  const tags = terms.map(term => Array.from(term.tags))
  terms.forEach(term => (term.tags = new Set()))
  retag(found, ['index'])
  // but keep the tags it had, and keep it one noun
  found.terms().forEach((term, i) => term.tag(tags[i]))
  setChunk(found)
  return swapped
}

export { getWords, replaceRoot, matchCase, setChunk, hasApostrophe, isPossessive, isFixed }
