import { textFromTerms } from './_text.js'
import fmts from './_fmts.js'
import hash from '../methods/hash.js'

const defaults = {
  text: true,
  terms: true,
}

// text in this format, keeping punctuation
const punct = (terms, fmt) => textFromTerms(terms, { ...fmt, keepPunct: true }, false)

const fns = {
  text: terms => punct(terms),
  normal: terms => punct(terms, fmts.normal),
  implicit: terms => punct(terms, fmts.implicit),

  machine: terms => textFromTerms(terms, fmts.machine, false),
  root: terms => textFromTerms(terms, fmts.root, false),

  hash: terms => hash(punct(terms)),

  offset: terms => {
    const len = fns.text(terms).length
    // the text keeps leading punctuation but trims whitespace, so start where the text starts
    // this can be in a later term - the 'not' of "isn't cool" has no text of its own
    const raw = terms.map(t => t.pre + t.text + t.post).join('')
    const space = raw.length - raw.trimStart().length
    return {
      index: terms[0].offset.index,
      start: terms[0].offset.start - terms[0].pre.length + space,
      length: len,
    }
  },
  terms: terms => {
    return terms.map(t => ({ ...t, tags: [...t.tags] }))
  },
  confidence: (_terms, view, i) => view.eq(i).confidence(),
  syllables: (_terms, view, i) => view.eq(i).syllables(),
  sentence: (_terms, view, i) => view.eq(i).fullSentence().text(),
  dirty: terms => terms.some(t => t.dirty === true),
  // from compute('universal') - ['DET', 'NOUN', 'VERB']
  universal: terms => terms.map(t => t.universal),
}
fns.sentences = fns.sentence
fns.clean = fns.normal
fns.reduced = fns.root

const toJSON = function (view, option) {
  option ||= {}
  if (typeof option === 'string') {
    option = {}
  }
  option = { ...defaults, ...option }
  // run any necessary upfront steps
  if (option.offset) {
    view.compute('offset')
  }
  if (option.universal) {
    view.compute('universal')
  }
  return view.docs.map((terms, i) => {
    const res = {}
    Object.keys(option).forEach(k => {
      if (option[k] && Object.hasOwn(fns, k)) {
        res[k] = fns[k](terms, view, i)
      }
    })
    return res
  })
}

const methods = {
  /** return data */
  json: function (n) {
    const res = toJSON(this, n)
    if (typeof n === 'number') {
      return res[n]
    }
    return res
  },
}
methods.data = methods.json
export default methods
