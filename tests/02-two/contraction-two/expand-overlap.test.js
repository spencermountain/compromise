import test from 'tape'
import nlp from '../lib.js'
const here = '[two/contraction-two/expand-overlap] '

test(here + 'expanding a contraction twice', function (t) {
  let doc = nlp(`We're here`)
  doc.match('we are here').concat(doc.match('we are')).contractions().expand()
  t.equal(doc.text(), 'We are here', here + 'overlapping matches')

  doc = nlp(`We're here`)
  doc.contractions().expand().expand()
  t.equal(doc.text(), 'We are here', here + 'same view')
  t.end()
})

test(here + 'removing parts of a contraction keeps the rest', function (t) {
  const arr = [
    // [text, matches, what is left]
    [`I wouldn't've gone`, ['(would|have)'], 'I not gone'],
    [`he isn't here`, ['is', 'is'], 'he not here'],
    [`he isn't here`, ['is', 'he is'], 'not here'],
    [`we're late and he isn't here`, ['not', 'are'], 'we late and he is here'],
  ]
  arr.forEach(([str, regs, want]) => {
    const doc = nlp(str)
    regs.slice(1).reduce((m, reg) => m.concat(doc.match(reg)), doc.match(regs[0])).remove()
    t.equal(doc.text(), want, here + str + ' - ' + regs.join(' + '))
  })
  t.end()
})
