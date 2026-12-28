import eachTerm from '../../../1-one/tokenize/compute/_lib.js'
import {
  NN, Vb, Adj, Adv, Pron, Det, Prep, Card, Val, Conj, Ord, Neg, PhoneNumber, Year, Date, Acronym, Expr, Prop,
  HashTag, Url, Email, Emoji, Emoticon, Time,
} from '../tagSet/_lib.js'
// Universal POS tagset from Petrov, Das & McDonald
// https://arxiv.org/abs/1104.2086
const NOUN = 'NOUN'
const ADJ = 'ADJ'
const ADV = 'ADV'
const PRON = 'PRON'
const DET = 'DET'
const NUM = 'NUM'
const X = 'X'

const mapping = {
  [NN]: NOUN,
  [Vb]: 'VERB',
  [Adj]: ADJ,
  [Adv]: ADV,
  [Pron]: PRON,
  [Det]: DET,
  [Prep]: 'ADP',
  [Card]: NUM,
  [Val]: NUM,
  [Conj]: 'CONJ',
  Particle: 'PRT',
  [Ord]: ADJ,
  [Neg]: ADV,
  Percent: NUM,
  NumberRange: NUM,
  [PhoneNumber]: NUM,
  [Year]: NUM,
  [Date]: NOUN,
  [Acronym]: NOUN,
  [Expr]: X,
  There: DET,
}

// word-level overrides, unless the word is a proper-noun
const words = {}
const setWords = (str, tag) => str.split(' ').forEach(w => (words[w] = tag))
setWords('when where why how', ADV)
setWords('who what whom whose my your his her its our their mine yours hers ours theirs', PRON)
setWords('which', DET)
setWords('to', 'PRT')

const structured = [HashTag, Url, Email, Emoji, Emoticon]

const toUniversal = term => {
  const word = term.implicit || term.normal
  if (/^[\p{Sc}#]$/u.test(term.text)) {
    return '.'
  }
  if (/^(?:[.?!,:;…#]+|[-=]>|<-|[-–—])$/.test(term.text)) {
    return '.'
  }
  if (/^[*/+=<>|~^×÷±≠≤≥]+$/.test(term.text)) {
    return X
  }
  if (structured.some(tag => term.tags.has(tag))) {
    return X
  }
  if (term.tags.has(Time) && !term.tags.has(NN)) {
    return NUM
  }
  if (!term.tags.has(Prop) && !term.tags.has(Acronym) && Object.hasOwn(words, word)) {
    return words[word]
  }
  const arr = term.tagRank || []
  for (let i = 0; i < arr.length; i += 1) {
    if (Object.hasOwn(mapping, arr[i])) {
      return mapping[arr[i]]
    }
  }
  return X
}

const universalTag = view => {
  view.compute('tagRank')
  eachTerm(view.docs, term => {
    term.universal = toUniversal(term)
  })
}

export default universalTag
