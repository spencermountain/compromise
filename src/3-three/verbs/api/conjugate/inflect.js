import { getTense } from '../lib.js'
import keepDoubling from './spelling.js'
import { Inf, Participle } from '../../../../2-two/preTagger/tagSet/_lib.js'

// The conjugation models only know lower-case words: 'Going' -> 'going'
export const plain = root => {
  // half of a question, selected on its own, keeps its auxiliary: '[Has] she eaten?'
  const isHalf = root.has('has') && root.after('^(he|she) #Adv+? #Verb').found
  return { keepPunct: false, lowerCase: !isHalf }
}

// Inflect the lexical root only, using its existing tags to disambiguate tense.
const toInf = (root, str) => root.methods.two.transform.verb.toInfinitive(str, root.model, getTense(root))

export const infinitive = (root, format = 'normal') => toInf(root, root.text(format))

export const inflect = (root, tense, format = 'normal') => {
  const str = root.text(format)
  const word = toInf(root, str)
  if (tense === Inf) return word
  const forms = root.methods.two.transform.verb.conjugate(word, root.model)
  const form = forms[tense] || (tense === Participle ? forms.PastTense : undefined)
  return keepDoubling(str, word, form)
}
