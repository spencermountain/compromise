const MAX_LEN = 250// ¯\_(ツ)_/¯
const MAX_AHEAD = 5

// support unicode variants?
// https://stackoverflow.com/questions/13535172/list-of-all-unicodes-open-close-brackets
const hasOpen = /[(\uFF08]/g
const hasClosed = /[)\uFF09]/g
// An emoticon can contain a parenthesis without opening or closing an aside.
const parenEmoticon = /(^|\s)(?:[:;][()]|:[-^][()]|[()][-^]?:|=\()(?=[.!?)\]”"']*(?:\s|$))/g
const withoutEmoticons = str => {
  if (str.includes(':') || str.includes(';') || str.includes('=(')) {
    return str.replace(parenEmoticon, '$1')
  }
  return str
}

const mergeParens = function (splits) {
  const arr = []
  for (let i = 0; i < splits.length; i += 1) {
    const split = splits[i]
    const parens = withoutEmoticons(split)
    const m = parens.match(hasOpen)
    if (m !== null && m.length === 1 && parens.match(hasClosed) === null) {
      // look ahead for the closing parenthesis
      let toAdd = ''
      let merged = false
      for (let n = i + 1; n < splits.length && n - i <= MAX_AHEAD; n += 1) {
        toAdd += splits[n]
        const nextParens = withoutEmoticons(splits[n])
        if (toAdd.length >= MAX_LEN || nextParens.search(hasOpen) !== -1) {
          break
        }
        const m2 = nextParens.match(hasClosed)
        if (m2 !== null && m2.length === 1) {
          splits[i] += toAdd
          arr.push(splits[i])
          i = n
          merged = true
          break
        }
      }
      if (merged) {
        continue
      }
    }
    arr.push(splits[i])
  }
  return arr
}
export default mergeParens
