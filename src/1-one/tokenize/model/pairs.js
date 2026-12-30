// an opening quote, and the mark that closes it
// straight, wide, curly, reversed, low, angle, and prime forms
const quotes = {
  '\u0022': '\u0022',
  '\uFF02': '\uFF02',
  '\u0027': '\u0027',
  '\u201C': '\u201D',
  '\u2018': '\u2019',
  '\u201F': '\u201D',
  '\u201B': '\u2019',
  '\u201E': '\u201D',
  '\u2E42': '\u201D',
  '\u201A': '\u2019',
  '\u00AB': '\u00BB',
  '\u2039': '\u203A',
  '\u2035': '\u2032',
  '\u2036': '\u2033',
  '\u2037': '\u2034',
  '\u301D': '\u301E',
  '\u0060': '\u00B4',
  '\u301F': '\u301E',
}

// an opening bracket, and the mark that closes it
const brackets = { '(': ')', '[': ']', '{': '}' }

const chars = arr => '[' + Array.from(new Set(arr)).join('') + ']'
// any opening quote, in a term's pre - and any closing one, in its post
const openQuote = new RegExp(chars(Object.keys(quotes)))
const closeQuote = new RegExp(chars(Object.values(quotes)))
// an opening single quote - the ones an apostrophe could be closing
const openSingle = new RegExp(chars(Object.keys(quotes).filter(k => /['’]/.test(quotes[k]))))

export { quotes, brackets, openQuote, closeQuote, openSingle }
