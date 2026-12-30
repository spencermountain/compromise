import { getTense } from '../lib.js'
import keepDoubling from './spelling.js'
import { Inf, Participle } from '../../../../2-two/preTagger/tagSet/_lib.js'

// Inflect the lexical root only, using its existing tags to disambiguate tense.
const toInf = (root, str) => root.methods.two.transform.verb.toInfinitive(str, root.model, getTense(root))

export const infinitive = root => toInf(root, root.text('normal'))

export const inflect = (root, tense) => {
  const str = root.text('normal')
  const word = toInf(root, str)
  if (tense === Inf) return word
  const forms = root.methods.two.transform.verb.conjugate(word, root.model)
  const form = forms[tense] || (tense === Participle ? forms.PastTense : undefined)
  return keepDoubling(str, word, form)
}
