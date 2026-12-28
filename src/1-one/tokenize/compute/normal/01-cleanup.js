// Inspect the trailing run once, including when punctuation occurs internally.
const trimPunctuation = (str, punctuation) => {
  let end = str.length
  while (end > 0 && punctuation.test(str[end - 1])) end--
  return str.slice(0, end)
}

/** some basic operations on a string to reduce noise */
const clean = function (str) {
  str ||= ''
  str = str.toLowerCase()
  str = str.trim()
  const original = str
  //punctuation
  str = trimPunctuation(str, /[,;.!?]/)
  //coerce Unicode ellipses
  str = str.replaceAll('…', '...')
  //en-dash
  str = str.replaceAll('–', '-')
  //strip leading & trailing grammatical punctuation
  if (!/^[:;]/.test(str)) {
    str = trimPunctuation(str, /[",.!:;?)]/)
    str = str.replace(/^['’"(]+/g, '')
  }
  // remove zero-width characters
  str = str.replace(/[\u200B-\u200D\uFEFF]/g, '')
  //do this again..
  str = str.trim()
  //oh shucks,
  if (str === '') {
    str = original
  }
  //no-commas in numbers
  str = str.replace(/([0-9]),([0-9])/g, '$1$2')
  //unicode fractions - ½, 1⁄2 or ¹⁄₂ to 1/2, but not 5¹⁄₂ to 51/2
  if (/^([\u00BC-\u00BE\u2150-\u215E]|([0-9]+|[\u00B2\u00B3\u00B9\u2070\u2074-\u2079]+)\u2044([0-9]+|[\u2080-\u2089]+))$/.test(str)) {
    str = str.normalize('NFKC').replace('\u2044', '/')
  }
  return str
}
export default clean
