import test from 'tape'
import nlp from '../lib.js'
const here = '[two/preTagger/titlecase] '

test('titlecase comparative before than', function (t) {
  const arr = [
    ['when quantity is Higher than 16 do X', 'is #Comparative than'],
    ['it is Bigger than that', 'is #Comparative than'],
    ['prices were Cheaper than expected', 'were #Comparative than'],
  ]
  arr.forEach(a => {
    t.equal(nlp(a[0]).has(a[1]), true, here + a[0])
  })
  t.equal(nlp('we met Young yesterday').has('#ProperNoun'), true, here + 'still a name')
  t.end()
})

test('titlecase number-words are values, too', function (t) {
  const arr = [
    ['I watched the Twelve Days of Christmas', 'Twelve'],
    ['I put him on the Two-Week Wait cohort', 'Two'],
    ['I saw him Five years ago', 'Five'],
  ]
  arr.forEach(([str, word]) => {
    const m = nlp(str).match(word)
    t.ok(m.has('#TextValue'), here + `'${word}' is a TextValue - ${str}`)
    t.ok(m.has('#ProperNoun'), here + `'${word}' is a ProperNoun - ${str}`)
  })
  t.end()
})
