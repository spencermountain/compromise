import compute from './compute/index.js'
import methods from './methods/index.js'
import lib from './lib.js'

const model = {
  one: {
    // null-prototype maps, so words like 'constructor' are plain keys
    lexicon: Object.create(null), //setup blank lexicon
    _multiCache: Object.create(null),
    frozenLex: Object.create(null), //2nd lexicon
  },
}

export default {
  model,
  methods,
  compute,
  lib,
  hooks: ['lexicon'],
}
