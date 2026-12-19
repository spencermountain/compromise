import { decimalText } from './_conversion.js'

/**
 * turn big numbers, like 2.3e+22, into a string with a ton of trailing 0's
 * */
const numToString = function (n) {
  if (n < 1000000 || !Number.isInteger(n)) {
    // Preserve fractional digits before expanding values like 1e-8.
    return decimalText(n)
  }
  let str
  if (typeof n === 'number') {
    str = n.toFixed(0)
  } else {
    str = n
  }
  if (str.indexOf('e+') === -1) {
    return str
  }
  return decimalText(str)
}
export default numToString
// console.log(numToString(2.5e+22));
