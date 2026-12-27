import test from 'tape'
import nlp from '../lib.js'

const cases = [
  ['First :(. Lonely. Next :) Then.', ['First :(.', 'Lonely.', 'Next :) Then.']],
  ['Bad ;(. Good ;).', ['Bad ;(.', 'Good ;).']],
  ['First :-(. Lonely. Next :-) Then.', ['First :-(.', 'Lonely.', 'Next :-) Then.']],
  ['Bad (-:. New )-:.', ['Bad (-:.', 'New )-:.']],
  ['He said (it works. Great :) indeed.) Then later.', ['He said (it works. Great :) indeed.)', 'Then later.']],
  ['Outer (first! second? third.) tail.', ['Outer (first! second? third.) tail.']],
]

test('emoticon parentheses do not change sentence boundaries', t => {
  cases.forEach(([source, expected]) => {
    const doc = nlp(source)
    t.deepEqual(doc.out('array'), expected, source)
    t.equal(doc.text(), source, 'preserves the input text')
  })
  t.end()
})
