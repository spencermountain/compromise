import eachTerm from '../../../1-one/tokenize/compute/_lib.js'
import {
  NN, Sing, Plur, Prop, Pron, Poss, Adj, Comp, Sup, Adv, Det, Vb, Inf, Past, Ger, Participle, Pres,
  Mod, Aux, Conj, Prep, Expr, QW, Pers, Place, Org, Card,
} from '../tagSet/_lib.js'
// rough connection between compromise tagset and Penn Treebank
// https://www.ling.upenn.edu/courses/Fall_2003/ling001/penn_treebank_pos.html
const NNP = 'NNP'
const VB = 'VB'
const MD = 'MD'
// her book, my book: possessive determiners, against it was her / the book is hers
const possessiveDeterminers = new Set(['my', 'your', 'his', 'her', 'its', 'our', 'their', 'thy'])

const mapping = {
  // adverbs
  [Adv]: 'RB',
  // adjectives
  [Comp]: 'JJR',
  [Sup]: 'JJS',
  [Adj]: 'JJ',
  // verbs
  [Mod]: MD,
  [Aux]: MD,
  [Ger]: 'VBG', //throwing
  [Past]: 'VBD', //threw
  [Participle]: 'VBN', //thrown
  [Pres]: 'VBZ', //throws
  [Inf]: VB, //throw
  Particle: 'RP', //phrasal particle
  [Vb]: VB, // throw
  // pronouns
  [Pron]: 'PRP',
  // misc
  [Card]: 'CD',
  [Conj]: 'CC',
  [Det]: 'DT',
  [Prep]: 'IN',
  [QW]: 'WP',
  [Expr]: 'UH',
  //nouns
  [Poss]: 'POS',
  [Prop]: NNP,
  [Pers]: NNP,
  [Place]: NNP,
  [Org]: NNP,
  [Sing]: 'NN',
  [Plur]: 'NNS',
  [NN]: 'NN',
  There: 'EX', //'there'
  // not mapped: WDT, WP$, WRB, PDT, FW, NFP
}

const toPenn = function (term) {
  // Inspect the whole token, leaving amounts and attached punctuation alone.
  if (/^[*/+=<>|~^×÷±≠≤≥]+$/.test(term.text)) {
    return 'SYM'
  }
  if (term.text === '$') {
    return '$'
  }
  if (term.text === '£' || term.text === '#') {
    return '#'
  }
  // try some ad-hoc ones
  if (term.tags.has(Prop) && term.tags.has(Plur)) {
    return 'NNPS'
  }
  if (term.tags.has(Poss) && !term.tags.has(Pron) && possessiveDeterminers.has(term.normal)) {
    return 'PRP$'
  }
  if (term.tags.has(Pron)) {
    return 'PRP'
  }
  if (term.normal === 'there') {
    return 'EX'
  }
  if (term.normal === 'to') {
    return 'TO'
  }
  // run through an ordered list of tags
  const arr = term.tagRank || []
  for (let i = 0; i < arr.length; i += 1) {
    if (Object.hasOwn(mapping, arr[i])) {
      return mapping[arr[i]]
    }
  }
  return null
}

const pennTag = function (view) {
  view.compute('tagRank')
  eachTerm(view.docs, term => {
    term.penn = toPenn(term)
  })
}
export default pennTag
