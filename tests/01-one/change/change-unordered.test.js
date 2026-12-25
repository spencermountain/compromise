import test from 'tape'
import nlp from '../lib.js'
const here = '[one/change/change-unordered] '

const text = 'one two three four five six seven'

// join a match of each pattern, in this order
const select = (doc, regs) => {
  return regs.slice(1).reduce((m, reg) => m.concat(doc.match(reg)), doc.match(regs[0]))
}

test(here + 'remove', function (t) {
  const arr = [
    // [matches, what is left]
    [['two', 'four five'], 'one three six seven'],
    // out of order
    [['four five', 'two'], 'one three six seven'],
    [['six', 'one two three'], 'four five seven'],
    [['three', 'six', 'one'], 'two four five seven'],
    // the same words twice
    [['two', 'two'], 'one three four five six seven'],
    // overlapping
    [['two three', 'three four'], 'one five six seven'],
    [['three four', 'two three'], 'one five six seven'],
    [['two three four', 'three'], 'one five six seven'],
    [['three', 'two three four'], 'one five six seven'],
    [['one two three', 'three four', 'four five six seven'], ''],
    // neighbours
    [['three', 'two'], 'one four five six seven'],
  ]
  arr.forEach(([regs, want]) => {
    const label = here + regs.join(' + ')
    let doc = nlp(text)
    const m = select(doc, regs)
    m.remove()
    t.equal(doc.text(), want, label)
    t.equal(m.found, false, label + ' - self is empty')

    doc = nlp(text)
    t.equal(doc.remove(select(doc, regs)).text(), want, label + ' - from parent')
  })
  t.end()
})

test(here + 'remove after a new order', function (t) {
  let doc = nlp(text)
  doc.match('(two|four five)').reverse().remove()
  t.equal(doc.text(), 'one three six seven', here + 'reverse')

  doc = nlp(text)
  doc.match('(one|three|six)').sort('alpha').remove()
  t.equal(doc.text(), 'two four five seven', here + 'sort')

  doc = nlp(text)
  doc.match('four five').union(doc.match('two')).remove()
  t.equal(doc.text(), 'one three six seven', here + 'union')
  t.end()
})

test(here + 'remove from many sentences', function (t) {
  let doc = nlp('one two three. four five six. seven eight.')
  select(doc, ['eight', 'six', 'four', 'three', 'one']).remove()
  t.equal(doc.text(), 'two. five. seven.', here + 'every sentence')

  // half of the second sentence is gone, not all of it
  doc = nlp('one two. three four. five six.')
  const m = doc.match('(one|three|four|five)')
  m.remove(select(doc, ['three', 'three']))
  t.equal(doc.text(), 'one two. four. five six.', here + 'half a sentence')
  t.deepEqual(m.out('array'), ['one', 'four.', 'five'], here + 'other matches stay')
  t.end()
})

test(here + 'remove from overlapping matches', function (t) {
  const arr = [
    // [matches, remove, what is left of the document, and of each match]
    [['two three', 'three four'], 'three', 'one two four five six seven', ['two', 'four']],
    [['three four', 'two three'], 'three', 'one two four five six seven', ['four', 'two']],
    [['three four', 'two three'], '(two three|three four)', 'one five six seven', []],
    [['two three four', 'four five'], 'three four', 'one two five six seven', ['two', 'five']],
    [['five six', 'one two three'], '(two|five)', 'one three four six seven', ['six', 'one three']],
  ]
  arr.forEach(([regs, reg, want, left]) => {
    const label = here + `'${reg}' from ` + regs.join(' + ')
    const doc = nlp(text)
    const m = select(doc, regs)
    const res = m.remove(reg)
    t.equal(doc.text(), want, label)
    t.deepEqual(m.out('array'), left, label + ' - self')
    t.deepEqual(res.out('array'), left, label + ' - returned')
  })
  t.end()
})

test(here + 'replaceWith', function (t) {
  const arr = [
    // [matches, result, how many new matches]
    [['two', 'four five'], 'one X Y three X Y six seven', 2],
    // out of order
    [['four five', 'two'], 'one X Y three X Y six seven', 2],
    // the same words twice
    [['two', 'two'], 'one X Y three four five six seven', 1],
    // overlapping matches become one
    [['two three', 'three four'], 'one X Y five six seven', 1],
    [['three four', 'two three'], 'one X Y five six seven', 1],
    [['three', 'two three four'], 'one X Y five six seven', 1],
    [['five', 'three', 'two three'], 'one X Y four X Y six seven', 2],
    // neighbours do not
    [['three', 'two'], 'one X Y X Y four five six seven', 2],
  ]
  const inputs = { string: 'X Y', function: () => 'X Y' }
  arr.forEach(([regs, want, count]) => {
    Object.keys(inputs).forEach(name => {
      const label = here + `${name} - ` + regs.join(' + ')
      const doc = nlp(text)
      const m = select(doc, regs)
      const res = m.replaceWith(inputs[name])
      t.equal(doc.text(), want, label)
      t.deepEqual(res.out('array'), Array(count).fill('X Y'), label + ' - returned')
      t.deepEqual(m.out('array'), Array(count).fill('X Y'), label + ' - self')
    })
  })
  t.end()
})

test(here + 'replaceWith keeps the order of the matches', function (t) {
  let doc = nlp(text)
  let m = select(doc, ['three', 'five six', 'two'])
  const seen = []
  const res = m.replaceWith((v, i) => {
    seen.push(v.text())
    return 'X' + i
  })
  t.deepEqual(seen, ['three', 'five six', 'two'], here + 'callback order')
  t.deepEqual(res.out('array'), ['X0', 'X1', 'X2'], here + 'result order')
  t.equal(doc.text(), 'one X2 X0 four X1 seven', here + 'text')

  // the callback gets the merged words, once
  doc = nlp(text)
  m = select(doc, ['six', 'three four', 'two three'])
  m.replaceWith((v, i) => `${i}: ${v.text()}`)
  t.equal(doc.text(), 'one 1: two three four five 0: six seven', here + 'merged callback')
  t.end()
})

test(here + 'replaceWith keeps a full document full', function (t) {
  const doc = nlp('one two. three four.')
  doc.replaceWith(() => 'X')
  doc.concat('five six')
  t.equal(doc.text(), 'X. X. five six', here + 'has the new sentence')
  t.end()
})

test(here + 'replaceWith after some matched words are gone', function (t) {
  const arr = [
    // [text, matches, removed by another view, result]
    ['one two three four five', '(one|three four five)', 'three four', 'X two X'],
    ['one two three four', '(one|two three four)', 'one two', 'X'],
    // all of a match
    ['one two three.', '(one|three)', 'three', 'X two.'],
    ['one two. three four.', '(one|three four)', 'three four', 'X two.'],
  ]
  const inputs = { string: 'X', function: () => 'X' }
  arr.forEach(([str, reg, gone, want]) => {
    Object.keys(inputs).forEach(name => {
      const doc = nlp(str)
      const m = doc.match(reg)
      doc.match(gone).remove()
      m.replaceWith(inputs[name])
      t.equal(doc.text(), want, here + `${name} - ${reg} without ${gone}`)
    })
  })
  t.end()
})
