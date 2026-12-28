import numOrdinal from './toOrdinal/numOrdinal.js'
import textOrdinal from './toOrdinal/textOrdinal.js'
import textCardinal from './toText/index.js'
import localeFormatter from './locale.js'
import makeSuffix from './suffix.js'
import { Ord } from '../../../../2-two/preTagger/tagSet/_lib.js'

// keep a sign ahead of any currency prefix - '-$5'
const withPrefix = (obj, str) => {
  if (str.startsWith('-')) {
    return '-' + obj.prefix + str.slice(1)
  }
  return obj.prefix + str
}

const format = function (obj, fmt, formatLocale = localeFormatter()) {
  if (fmt === 'TextOrdinal') {
    // 'millionth dollar', not 'millionth dollars'
    const { prefix, suffix } = makeSuffix({ ...obj, num: 1 })
    return prefix + textOrdinal(obj) + suffix
  }
  if (fmt === Ord) {
    return withPrefix(obj, numOrdinal(obj)) + obj.suffix
  }
  if (fmt === 'TextCardinal') {
    const { prefix, suffix } = makeSuffix(obj)
    return prefix + textCardinal(obj) + suffix
  }
  // assume Cardinal
  let num = obj.num
  if (obj.hasComma) {
    num = formatLocale(num)
  }
  return withPrefix(obj, String(num)) + obj.suffix
}
export { withPrefix }
export default format