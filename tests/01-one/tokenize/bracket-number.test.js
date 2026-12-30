import test from 'tape'
import nlp from '../lib.js'
const here = '[one/tokenize/bracket-number] '

test('a bracket before a number is punctuation, unless it closes on it', function (t) {
  const arr = [
    // [text, pre, text, post]
    ['(2 dogs) ran', '(', '2', ' '],
    ['(2.5 dogs) ran', '(', '2.5', ' '],
    ['(-5 dogs) ran', '(-', '5', ' '],
    // a list marker keeps its brackets
    ['(2) dogs', '', '(2)', ' '],
    ['(800) 555-1234', '', '(800)', ' '],
    ['500+ dogs', '', '500+', ' '],
    ['-5 dogs', '', '-5', ' '],
  ]
  arr.forEach(([str, pre, text, post]) => {
    const term = nlp(str).json({ offset: false })[0].terms[0]
    t.deepEqual([term.pre, term.text, term.post], [pre, text, post], here + str)
  })
  t.end()
})
