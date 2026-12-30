import { convert } from 'suffix-thumb'

// Skip degree changes for non-gradable adjectives like southwest.
const by = key => (str, model) => {
  const adj = str.toLowerCase() // the models only know lower-case words
  if (model.one.lexicon[adj] === 'NonComparable') {
    return adj
  }
  return convert(adj, model.two.models[key])
}

const toSuperlative = by('toSuperlative')
const toComparative = by('toComparative')
const fromComparative = by('fromComparative')
const fromSuperlative = by('fromSuperlative')
const toNoun = (adj, model) => convert(adj.toLowerCase(), model.two.models.adjToNoun)

export { toSuperlative, toComparative, fromComparative, fromSuperlative, toNoun }
