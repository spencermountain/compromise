import { isTitleCase, toTitleCase, toLowerCase, matchCase } from './lib/_case.js'
import { abbreviationDot } from './lib/_agree.js'
import { retag } from '../../../API/_helpers.js'
import getUnion from '../../pointers/api/lib/union.js'
import { rememberReplaced } from '../../pointers/methods/replacedIds.js'
const dollarStub = /\$[0-9a-z]+/g
const fns = {}

// words removed by another view can leave our pointers past the end of a sentence
const keepInside = function (ptrs, document) {
  return ptrs
    .map(([n, start, end]) => [n, start, Math.min(end, (document[n] || []).length)])
    .filter(([, start, end]) => start < end)
}

// doc.replace('foo', (m)=>{})
const replaceByFn = function (main, fn, keep) {
  const ptrs = []
  main.forEach((m, i) => {
    const out = m.replaceWith(fn(m, i), keep)
    ptrs.push(...out.fullPointer)
  })
  // a full document needs no new pointer
  if (main.ptrs) {
    main.ptrs = ptrs
  }
  return main
}

// support 'foo $0' replacements, using this match's own groups
const subDollarSign = function (input, main, [n, start, end]) {
  const groups = main._groups
  return input.replace(dollarStub, a => {
    const name = a.replace(/\$/, '')
    const ptrs = Object.hasOwn(groups, name) ? groups[name] : []
    const found = ptrs.find(ptr => ptr[0] === n && ptr[1] >= start && ptr[2] <= end)
    if (found) {
      // any end-punctuation will be moved over from the original
      return main.update([found]).text({ keepEndPunct: false })
    }
    return a
  })
}

// remember each match, before we change it
const getOriginal = function (terms, { document, world }) {
  const last = terms.at(-1)
  const [n, i] = last.index || []
  // pointers can be out of date
  const dot = document[n]?.[i] === last ? abbreviationDot(document[n], i, world) : ''
  return {
    pre: terms[0].pre,
    post: last.post.slice(dot.length),
    isPossessive: last.tags.has('Possessive'),
    tags: terms.map(term => Array.from(term.tags)),
    // each word, for a word-for-word swap
    terms: terms.map(term => ({ id: term.id, pre: term.pre, post: term.post, text: term.text })),
  }
}

// a word-for-word swap keeps the punctuation between its words - '"big" dog' -> '"big" cat'
// (but not the missing space of a contraction - "won't" -> 'have not')
const restoreEach = function (terms, originals) {
  terms.forEach((term, k) => {
    if (k > 0 && !term.pre) {
      term.pre = originals[k].pre
    }
    if (k < terms.length - 1 && !term.post.trim() && originals[k].post.trim()) {
      term.post = originals[k].post
    }
  })
}

// give a new word the case of the old one - 'DOGS' -> 'CATS', 'Look After' -> 'Looked After'
const restoreCase = function (terms, originals) {
  // every word of a word-for-word swap, or else the first
  const len = terms.length === originals.length ? terms.length : 1
  for (let k = 0; k < len; k += 1) {
    const was = originals[k].text
    // a numeral has no case to give - '2 Dogs' -> 'Two Dogs'
    if (/^\p{L}/u.test(was)) {
      const transformCase = isTitleCase(was) ? toTitleCase : toLowerCase
      terms[k].text = matchCase(was, transformCase(terms[k].text))
    }
  }
}

// keep any punctuation, and "John's"
const restoreOriginal = function (terms, original, keep) {
  const last = terms.at(-1)
  if (keep.possessives && original.isPossessive && !last.tags.has('Possessive')) {
    last.text += "'s"
    last.normal += "'s"
    last.tags.add('Possessive')
  }
  // try to keep some pre-punctuation
  if (original.pre) {
    // the minus of '-0.5' is pre-punctuation, too
    const isNegative = terms[0].pre.endsWith('-') && !original.pre.endsWith('-')
    terms[0].pre = original.pre + (isNegative ? '-' : '')
  }
  // try to keep any post-punctuation
  if (original.post) {
    // the punctuation may have moved here without its spaces - ' - '
    const post = last.post.trim()
    if (!post || post === original.post.trim()) {
      last.post = original.post
    }
  }
}

fns.replaceWith = function (input, keep = {}) {
  // support keep-all option
  if (keep === true) {
    keep = {
      tags: true,
      case: true,
      possessives: true,
    }
  }
  const main = this
  this.uncache()
  if (!main.found) {
    return main
  }
  // overlapping matches are replaced as one
  const ptrs = main.fullPointer
  const merged = getUnion(keepInside(ptrs, main.document), [])
  if (merged.length < ptrs.length) {
    main.ptrs = merged
  }
  if (typeof input === 'function') {
    return replaceByFn(main, input, keep)
  }
  // each match has its own '$0' text
  if (typeof input === 'string' && input.includes('$') && Object.keys(main._groups).length > 0) {
    const strs = main.fullPointer.map(ptr => subDollarSign(input, main, ptr))
    return replaceByFn(main, (_m, i) => strs[i], keep)
  }
  const originals = main.docs.map(terms => getOriginal(terms, main))
  // Preserve old Term identities for plugins before insertion/deletion changes the view.
  const replacements =
    this.world.methods.one.onReplace &&
    this.fullPointer.map(([n, start, end]) => ({
      sentence: this.document[n],
      before: new Set(this.document[n]),
      oldTerms: this.document[n].slice(start, end),
    }))
  const original = this.update(this.fullPointer)
  // slide this in
  if (typeof input === 'string') {
    input = this.fromText(input).compute('id')
  }
  // {agree: false} swaps the words, and nothing else
  const agree = keep.agree !== false
  main.insertAfter(input, { agree })
  // New terms follow each old match; stop at an existing term to separate nearby matches.
  if (replacements) {
    replacements.forEach(group => {
      const start = group.sentence.indexOf(group.oldTerms.at(-1)) + 1
      group.newTerms = []
      for (let i = start; i < group.sentence.length && !group.before.has(group.sentence[i]); i += 1) {
        group.newTerms.push(group.sentence[i])
      }
    })
  }
  // are we replacing part of a contraction?
  if (original.has('@hasContraction') && main.contractions) {
    const more = main.grow('@hasContraction+')
    more.contractions().expand()
  }
  // other views of the original terms now start or end on the new ones
  const { docs } = main
  original.docs.forEach((terms, i) => {
    const newTerms = docs[i].slice(terms.length)
    if (newTerms.length > 0) {
      rememberReplaced(terms, newTerms)
    }
  })
  // delete the original terms
  // (we restore the start of the phrase ourselves, below)
  // the new words take the sentence's capital, unless {case: false}
  // (we restore the punctuation ourselves, below)
  main.delete(original, { agree, start: keep.case !== false, end: false }) //science.
  // a word-for-word swap keeps the old ids, so any wider view that began or ended here still does
  main.docs.forEach((terms, i) => {
    const was = originals[i] ? originals[i].terms : []
    if (was.length === terms.length) {
      terms.forEach((term, k) => (term.id = was[k].id))
      if (agree) {
        restoreEach(terms, was)
      }
    }
  })

  // main now points at only the new terms
  if (agree) {
    main.docs.forEach((terms, i) => restoreOriginal(terms, originals[i], keep))
  }

  // what should we return?
  const m = retag(main.toView(), ['index'])
  // replace any old tags
  if (keep.tags) {
    m.forEach((match, i) => {
      match.terms().forEach((term, k) => term.tagSafe(originals[i].tags[k]))
    })
  }
  // try to co-erce case, too
  if (keep.case) {
    m.docs.forEach((terms, i) => restoreCase(terms, originals[i].terms))
  }
  // Transfer plugin metadata after replacement text, punctuation, and case are finalized.
  if (m.world.methods.one.onReplace) {
    replacements.forEach(({ oldTerms, newTerms }) => {
      m.world.methods.one.onReplace.forEach(fn => fn({ oldTerms, newTerms, document: m.document }))
    })
  }
  return m
}

fns.replace = function (match, input, keep) {
  if (match && input === undefined) {
    return this.replaceWith(match, keep)
  }
  const m = this.match(match)
  if (!m.found) {
    return this
  }
  this.soften()
  return m.replaceWith(input, keep)
}
export default fns
