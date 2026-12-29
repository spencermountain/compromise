import methods from './methods.js'

// turn presets into key-vals
const split = str => {
  return str.split('|').reduce((h, k) => {
    h[k] = true
    return h
  }, {})
}

const light = 'unicode|punctuation|whitespace|acronyms'
const medium = '|case|contractions|parentheses|quotations|emoji|honorifics|debullet'
const heavy = '|possessives|adverbs|nouns|verbs'
const presets = {
  light: split(light),
  medium: split(light + medium),
  heavy: split(light + medium + heavy),
}

const api = function (View) {
  View.prototype.normalize = function (opts = 'light') {
    if (typeof opts === 'string') {
      // an unknown preset name gets the default
      opts = Object.hasOwn(presets, opts) ? presets[opts] : presets.light
    }
    // run each method
    Object.keys(opts).forEach(fn => {
      if (Object.hasOwn(methods, fn)) {
        methods[fn](this, opts[fn])
      }
    })
    return this
  }
}
export default {
  api,
}
