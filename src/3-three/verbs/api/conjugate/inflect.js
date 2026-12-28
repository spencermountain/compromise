import { getTense } from '../lib.js'
import { Inf, Participle } from '../../../../2-two/preTagger/tagSet/_lib.js'

// The conjugation models only know lower-case words: 'Going' -> 'going'
export const plain = root => {
  // half of a question, selected on its own, keeps its auxiliary: '[Has] she eaten?'
  const isHalf = root.has('has') && root.after('^(he|she) #Adv+? #Verb').found
  return { keepPunct: false, lowerCase: !isHalf }
}

// Inflect the lexical root only, using its existing tags to disambiguate tense.
export const infinitive = (root, format = 'normal') => {
  return root.methods.two.transform.verb.toInfinitive(root.text(format), root.model, getTense(root))
}

export const inflect = (root, tense, format) => {
  const word = infinitive(root, format)
  if (tense === Inf) return word
  const forms = root.methods.two.transform.verb.conjugate(word, root.model)
  return forms[tense] || (tense === Participle ? forms.PastTense : undefined)
}
