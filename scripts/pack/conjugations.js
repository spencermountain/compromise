import { compress, learn } from 'suffix-thumb'
import pairs from '../../data/pairs/index.js'

const packConjugations = () => {
  const packed = {}
  Object.keys(pairs).forEach(key => {
    const opts = {
      rounds: 2,
    }
    if (key === 'AdjToNoun') {
      opts.reverse = false
    }
    const model = learn(pairs[key], opts)
    if (key === 'Superlative') {
      // Accept both forms while keeping far → furthest.
      model.rev.farthest = 'far'
    }
    packed[key] = compress(model)
  })
  return packed
}

export default packConjugations
