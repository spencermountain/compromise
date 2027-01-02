import test from 'tape'
import nlp from './_lib.js'

test('paragraphs split on blank lines containing horizontal whitespace', function (t) {
  const separators = ['\n \n', '\n\t\n', '\r\n \t\r\n']
  separators.forEach(sep => {
    const doc = nlp('First sentence.' + sep + 'Second sentence.').paragraphs()
    t.equal(doc.length, 2, 'two paragraphs: ' + JSON.stringify(sep))
    t.equal(doc.eq(0).text(), 'First sentence.', 'first paragraph')
    t.equal(doc.eq(1).text(), 'Second sentence.', 'second paragraph')
  })
  t.equal(nlp('First sentence.\n  Second sentence.').paragraphs().length, 1, 'single indented line is not a paragraph break')
  t.end()
})
