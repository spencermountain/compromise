import test from 'tape'
import nlp from '../lib.js'
const here = '[one/change/concat-document] '

test('concat string to document :', function (t) {
  let doc = nlp('One. Two.')
  let result = doc.concat('New.')
  t.equal(doc.text(), 'One. Two. New.', here + 'whole document')
  t.equal(result.text(), 'One. Two. New.', here + 'returned view')

  doc = nlp('')
  result = doc.concat('x')
  t.equal(doc.text(), 'x', here + 'empty document')
  t.equal(result.text(), 'x', here + 'empty document returned view')

  doc = nlp('One. Two.')
  result = doc.concat('')
  t.equal(doc.text(), 'One. Two.', here + 'empty input')
  t.equal(result.text(), 'One. Two.', here + 'empty input returned view')

  doc = nlp('One.\n')
  doc.concat('Two.')
  t.equal(doc.text(), 'One.\nTwo.', here + 'keep newline separator')

  doc = nlp('One. Two.')
  result = doc.match('zzz').concat('New.')
  t.equal(result.text(), 'One. Two. New.', here + 'missing match appends')

  doc = nlp('One.')
  result = doc.concat('Two.').concat('Three.')
  t.equal(result.text(), 'One. Two. Three.', here + 'chained concat')
  t.end()
})

test('concat string to document - input whitespace :', function (t) {
  let doc = nlp('One.')
  doc.concat(' Two.')
  t.equal(doc.text(), 'One. Two.', here + 'leading space in input')

  doc = nlp('One.')
  doc.concat('\nTwo.')
  t.equal(doc.text(), 'One.\nTwo.', here + 'leading newline in input')

  doc = nlp('Nice work 😀\n')
  doc.concat('Thanks.')
  t.equal(doc.text(), 'Nice work 😀\nThanks.', here + 'emoji before newline')

  doc = nlp('Nice work :)\n')
  doc.concat('Thanks.')
  t.equal(doc.text(), 'Nice work :)\nThanks.', here + 'emoticon before newline')

  doc = nlp('Nice work.')
  doc.concat('\n😀 Thanks.')
  t.equal(doc.text(), 'Nice work.\n😀 Thanks.', here + 'newline before emoji')

  doc = nlp('Salt &\n')
  doc.concat('Pepper.')
  t.equal(doc.text(), 'Salt &\nPepper.', here + 'ampersand before newline')

  doc = nlp([{ terms: [] }])
  t.doesNotThrow(() => doc.concat('Two.'), here + 'empty last sentence')
  t.end()
})
