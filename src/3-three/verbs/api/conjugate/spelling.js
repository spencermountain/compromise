// keep the input's spelling of a doubled final consonant, which the infinitive loses:
//   travelled -> travelling, traveled -> traveling
const suffix = /(ed|en|ing)$/
const vowel = /[aeiou]/

const keepWord = (original, inf, form) => {
  if (!suffix.test(original)) {
    return form
  }
  const c = inf.slice(-1)
  // only roots that end in one consonant can double it
  if (vowel.test(c) || inf.slice(-2) === c + c) {
    return form
  }
  const stem = original.replace(suffix, '')
  const single = stem === inf
  const doubled = stem === inf + c
  if (!single && !doubled) {
    return form
  }
  const tail = form.slice(inf.length)
  // 'travel' + 'ing' -> 'travel' + 'ling'
  if (doubled && form.startsWith(inf) && suffix.test(tail) && tail[0] !== c) {
    return inf + c + tail
  }
  // 'travel' + 'ling' -> 'travel' + 'ing'
  if (single && form.startsWith(inf + c) && suffix.test(form.slice(inf.length + 1))) {
    return inf + form.slice(inf.length + 1)
  }
  return form
}

// 'dialled in' -> 'dialling in'
const keepDoubling = (original, inf, form) => {
  if (!form) {
    return form
  }
  const [word, ...rest] = form.split(' ')
  const first = keepWord(original.split(' ')[0], inf.split(' ')[0], word)
  return [first, ...rest].join(' ')
}
export default keepDoubling
