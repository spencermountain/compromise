import { convert } from 'suffix-thumb'

// convert with one of the suffix-thumb models
const by = key => (adj, model) => convert(adj, model.two.models[key])

const modelToSuperlative = by('toSuperlative')
const modelToComparative = by('toComparative')
const modelFromComparative = by('fromComparative')
const modelFromSuperlative = by('fromSuperlative')
const toNoun = by('adjToNoun')

// monosyllabic consonant-vowel-consonant adjectives double their final
// consonant before -er/-est (sad -> sadder/saddest, dim -> dimmer/dimmest).
// the suffix-thumb models miss this for some words (sadest, reder), so
// correct regular model output that did not double.
const cvc = /^[^aeiou]*[aeiou][^aeiouwxy]$/
const doubled = (adj, suffix, form) => {
  if (form === adj + suffix && cvc.test(adj)) {
    return adj + adj.slice(-1) + suffix
  }
  return form
}
const toComparative = (adj, model) => {
  return doubled(adj, 'er', modelToComparative(adj, model))
}
const toSuperlative = (adj, model) => {
  return doubled(adj, 'est', modelToSuperlative(adj, model))
}
// ...and undo the doubling when going back to the root (saddest -> sad,
// not sadd). only undo consonants that CVC doubling makes, and keep
// roots the lexicon already knows (dullest -> dull, odder -> odd).
const undoubled = (form, suffix, root, model) => {
  const stem = form.slice(0, -suffix.length)
  if (root === stem && /([bdgmnprt])\1$/.test(stem) && cvc.test(stem.slice(0, -1)) && !model.one.lexicon[stem]) {
    return stem.slice(0, -1)
  }
  return root
}
const fromComparative = (adj, model) => {
  return undoubled(adj, 'er', modelFromComparative(adj, model), model)
}
const fromSuperlative = (adj, model) => {
  return undoubled(adj, 'est', modelFromSuperlative(adj, model), model)
}

export {
  toSuperlative, toComparative, fromComparative, fromSuperlative, toNoun
}
