import { Frac } from '../../../2-two/preTagger/tagSet/_lib.js'
const isValid = obj => obj && Number.isFinite(obj.numerator) && Number.isFinite(obj.denominator) && obj.denominator !== 0

// Replacement can change term counts; return only the newly inserted terms.
const replaceFraction = (view, str) => {
  const [sentence, start] = view.fullPointer[0]
  // The written sign replaces a leading numeric minus.
  if (str.startsWith('minus ')) {
    const first = view.docs[0][0]
    first.pre = first.pre.replace(/-$/, '')
  }
  const replacement = view.fromText(str).tag(Frac)
  const end = start + replacement.wordCount()
  view.replaceWith(replacement)
  const result = view.toView([[sentence, start, end]])
  // Replacement can retag 'half' in 'one half' as a noun.
  result.match('half').tag(Frac)
  return result
}

export { isValid, replaceFraction }
