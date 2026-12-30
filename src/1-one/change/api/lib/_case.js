// case logic for the first character of a word
export const isTitleCase = str => /^['’]?\p{Lu}[\p{Ll}'’]/u.test(str) || /^\p{Lu}$/u.test(str)
export const toTitleCase = str => str.replace(/^\p{Ll}/u, x => x.toUpperCase())
export const toLowerCase = str => str.replace(/^\p{Lu}/u, x => x.toLowerCase())
// 'DOGS', but not 'I' or '2'
export const isUpperCase = str => str.length > 1 && str === str.toUpperCase() && str !== str.toLowerCase()

// give a new word the case of the one it replaced: 'Danes' -> 'Dane', 'DANES' -> 'DANE'
export const matchCase = (original, str) => {
  const word = original.replace(/^['’]/, '') // 'Tis
  // a numeral has no case to give - '20K', '$5'
  if (!/^\p{L}/u.test(word)) {
    return str
  }
  if (isUpperCase(word)) {
    return str.toUpperCase()
  }
  return /^\p{Lu}/u.test(word) ? toTitleCase(str) : str
}
