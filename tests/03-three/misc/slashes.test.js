import test from 'tape'
import nlp from '../lib.js'
const here = '[three/misc/slashes] '

test('slashes.split', function (t) {
  const doc = nlp(`i saw him/her yesterday at 2pm.`)
  t.equal(doc.has('#SlashedTerm'), true, here + 'has slash-tag')
  let m = doc.slashes()
  t.equal(m.length, 1, here + '1 slash')
  t.equal(m.text(), 'him/her', here + 'slash-text')
  m = m.split()
  t.equal(m.text(), 'him her', here + 'slash-text-after')
  t.equal(m.terms().length, 2, here + 'slash-terms-after')
  t.equal(doc.text(), 'i saw him her yesterday at 2pm.', here + 'doc-text-after')
  t.equal(doc.has('#SlashedTerm'), false, here + 'has no slash-tag')
  t.end()
})

test('three-slashes.split', function (t) {
  const doc = nlp(`before. one two/three/four five. after`)
  t.equal(doc.has('#SlashedTerm'), true, here + 'has slash-tag')
  let m = doc.slashes()
  t.equal(m.length, 1, here + '1 slash')
  t.equal(m.text(), 'two/three/four', here + 'slash-text')
  m = m.split()
  t.equal(m.text(), 'two three four', here + 'slash-text-after')
  t.equal(m.terms().length, 3, here + 'slash-terms-after')
  t.equal(doc.text(), 'before. one two three four five. after', here + 'doc-text-after')
  t.equal(doc.has('#SlashedTerm'), false, here + 'has no slash-tag')
  t.end()
})

test('split selects only the new words', function (t) {
  const arr = [
    ['he/she he said', ['he she'], 'he she he said'],
    ['yes/no no no', ['yes no'], 'yes no no no'],
    ['a him/her her and black/white white cats', ['him her', 'black white'], 'a him her her and black white white cats'],
    ['one/two/one two', ['one two one'], 'one two one two'],
  ]
  arr.forEach(([str, split, text]) => {
    const doc = nlp(str)
    const m = doc.slashes().split()
    t.deepEqual(m.out('array'), split, here + 'split selection: ' + str)
    t.equal(doc.text(), text, here + 'split doc: ' + str)
  })
  t.end()
})

test('split keeps punctuation once', function (t) {
  const arr = [
    ['(him/her) now', '(him her) now'],
    ['his/her, or their dog', 'his her, or their dog'],
    ['"him/her" now', '"him her" now'],
    ['either/or: maybe', 'either or: maybe'],
    ['ask him/her, please', 'ask him her, please'],
  ]
  arr.forEach(([str, text]) => {
    const doc = nlp(str)
    doc.slashes().split()
    t.equal(doc.text(), text, here + 'split punctuation: ' + str)
  })
  t.end()
})

test('split after a slash-word was removed', function (t) {
  const arr = [
    ['ask him/her', 'ask '],
    [`a/b can't go`, `can't go`],
    ['a/b https://foo.com', 'https://foo.com'],
    ['he/she said so', 'said so'],
    [`a/b c/d can't go`, `c d can't go`],
    ['a/b c/d https://foo.com', 'c d https://foo.com'],
    ['a/b c/d e/f g', 'c d e f g'],
  ]
  arr.forEach(([str, text]) => {
    const doc = nlp(str)
    const m = doc.slashes()
    doc.slashes().first().remove()
    t.doesNotThrow(() => m.split(), here + 'does not throw: ' + str)
    t.equal(doc.text(), text, here + 'text: ' + str)
  })
  t.end()
})
