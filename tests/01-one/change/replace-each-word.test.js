import test from 'tape'
import nlp from '../lib.js'
const here = '[one/change/replace-each-word] '

test('a word-for-word swap keeps the punctuation between its words', function (t) {
  const arr = [
    ['the "big" dog ran', 'big dog', 'big cat', 'the "big" cat ran'],
    ['the (big) dog ran', 'big dog', 'big cat', 'the (big) cat ran'],
    ['the big, red dog', 'big red dog', 'big red cat', 'the big, red cat'],
    ['a well-fed dog ran', 'well fed dog', 'well fed cat', 'a well-fed cat ran'],
    ['he "walked quickly" home', 'walked quickly', 'walks quickly', 'he "walks quickly" home'],
    // the new words bring their own punctuation
    ['the big, red dog', 'big red dog', 'big; red cat', 'the big; red cat'],
    // a contraction has no space to keep
    ["i won't go", 'will not', 'have not', 'i have not go'],
  ]
  arr.forEach(([str, from, to, want]) => {
    const doc = nlp(str)
    doc.match(from).replaceWith(to)
    t.equal(doc.text(), want, here + str)
  })
  // {agree: false} swaps the words, and nothing else
  const doc = nlp('the big, red dog')
  doc.match('big red dog').replaceWith('big red cat', { agree: false })
  t.equal(doc.text(), 'the big red cat', here + 'agree false')
  t.end()
})

test('{case: true} gives each new word the case of the old one', function (t) {
  const arr = [
    ['He WALKS fast', 'walks', 'walked', 'He WALKED fast'],
    ['Dogs Look After Kids', 'look after', 'looked after', 'Dogs Looked After Kids'],
    ['dogs look after kids', 'look after', 'Looked After', 'dogs looked after kids'],
    ['I SAW BIG DOGS', 'big dogs', 'small cats', 'I SAW SMALL CATS'],
    // a different number of words gives only the first word its case
    ['He WALKS fast', 'walks', 'will walk', 'He WILL walk fast'],
  ]
  arr.forEach(([str, from, to, want]) => {
    const doc = nlp(str)
    doc.match(from).replaceWith(to, { case: true })
    t.equal(doc.text(), want, here + str)
  })
  // without it, the new words keep their own case
  const doc = nlp('Dogs Look After Kids')
  doc.match('look after').replaceWith('looked after')
  t.equal(doc.text(), 'Dogs looked after Kids', here + 'no case option')
  t.end()
})
