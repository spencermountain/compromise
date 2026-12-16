const MAX_LEN = 250// ¯\_(ツ)_/¯
const MAX_AHEAD = 5

// support unicode variants?
// https://stackoverflow.com/questions/13535172/list-of-all-unicodes-open-close-brackets
const hasOpen = /[(\uFF08]/g
const hasClosed = /[)\uFF09]/g
const mergeParens = function (splits) {
  const arr = []
  for (let i = 0; i < splits.length; i += 1) {
    const split = splits[i]
    const m = split.match(hasOpen)
    if (m !== null && m.length === 1 && split.match(hasClosed) === null) {
      // look ahead for the closing parenthesis
      let toAdd = ''
      let merged = false
      for (let n = i + 1; n < splits.length && n - i <= MAX_AHEAD; n += 1) {
        toAdd += splits[n]
        if (toAdd.length >= MAX_LEN || hasOpen.test(splits[n])) {
          break
        }
        const m2 = splits[n].match(hasClosed)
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
