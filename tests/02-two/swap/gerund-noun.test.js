import test from 'tape'
import nlp from '../lib.js'
const here = '[two/swap/gerund-noun] '

test('swap preserves gerund noun forms', function (t) {
  const cases = [
    ['the baking helps', 'bake', 'cook', 'the cooking helps'],
    ['the cooking helps', 'cook', 'bake', 'the baking helps'],
    ['the running helps', 'run', 'swim', 'the swimming helps'],
    ['the lying helps', 'lie', 'die', 'the dying helps'],
  ]

  cases.forEach(([text, from, to, expected]) => {
    const doc = nlp(text)
    const out = doc.swap(from, to)
    t.equal(doc.text(), expected, here + text)
    t.equal(out.text(), expected.split(' ')[1], here + text + ' result')
  })
  t.end()
})

test('swap keeps ordinary noun behavior', function (t) {
  const cases = [
    ['the building is tall', 'building', 'house', 'the house is tall'],
    ['the meeting starts soon', 'meeting', 'call', 'the call starts soon'],
    ['the wedding starts soon', 'wedding', 'party', 'the party starts soon'],
    ['the painting is old', 'painting', 'photo', 'the photo is old'],
    ['the meeting is today', 'meeting', 'cake', 'the cake is today'],
    ['wash the baking sheets', 'baking sheet', 'pan', 'wash the pans'],
    ['add the baking soda', 'baking soda', 'salt', 'add the salt'],
    ['the baking helps', 'baking', 'cooking', 'the cooking helps'],
  ]

  cases.forEach(([text, from, to, expected]) => {
    const doc = nlp(text)
    doc.swap(from, to)
    t.equal(doc.text(), expected, here + text)
  })
  t.end()
})
