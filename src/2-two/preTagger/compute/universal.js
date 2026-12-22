import eachTerm from '../../../1-one/tokenize/compute/_lib.js'
// Universal POS tagset from Petrov, Das & McDonald
// https://arxiv.org/abs/1104.2086

const mapping = {
  Noun: 'NOUN',
  Verb: 'VERB',
  Adjective: 'ADJ',
  Adverb: 'ADV',
  Pronoun: 'PRON',
  Determiner: 'DET',
  Preposition: 'ADP',
  Cardinal: 'NUM',
  Value: 'NUM',
  Conjunction: 'CONJ',
  Particle: 'PRT',
  Ordinal: 'ADJ',
  Negative: 'ADV',
  Percent: 'NUM',
  NumberRange: 'NUM',
  PhoneNumber: 'NUM',
  Year: 'NUM',
  Date: 'NOUN',
  Acronym: 'NOUN',
  Expression: 'X',
  There: 'DET',
}

const words = {
  when: 'ADV', where: 'ADV', why: 'ADV', how: 'ADV',
  who: 'PRON', what: 'PRON', whom: 'PRON', whose: 'PRON',
  which: 'DET', to: 'PRT',
  my: 'PRON', your: 'PRON', his: 'PRON', her: 'PRON', its: 'PRON', our: 'PRON', their: 'PRON',
  mine: 'PRON', yours: 'PRON', hers: 'PRON', ours: 'PRON', theirs: 'PRON',
}
const structured = ['HashTag', 'Url', 'Email', 'Emoji', 'Emoticon']

const toUniversal = term => {
  const word = term.implicit || term.normal
  if (/^[\p{Sc}#]$/u.test(term.text)) {
    return '.'
  }
  if (/^(?:[.?!,:;…#]+|[-=]>|<-|[-–—])$/.test(term.text)) {
    return '.'
  }
  if (/^[*/+=<>|~^×÷±≠≤≥]+$/.test(term.text)) {
    return 'X'
  }
  if (structured.some(tag => term.tags.has(tag))) {
    return 'X'
  }
  if (term.tags.has('Time') && !term.tags.has('Noun')) {
    return 'NUM'
  }
  if (!term.tags.has('ProperNoun') && !term.tags.has('Acronym') && Object.hasOwn(words, word)) {
    return words[word]
  }
  const arr = term.tagRank || []
  for (let i = 0; i < arr.length; i += 1) {
    if (Object.hasOwn(mapping, arr[i])) {
      return mapping[arr[i]]
    }
  }
  return 'X'
}

const universalTag = view => {
  view.compute('tagRank')
  eachTerm(view.docs, term => {
    term.universal = toUniversal(term)
  })
}

export default universalTag
