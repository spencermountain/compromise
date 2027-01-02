import test from 'tape'
import nlp from '../lib.js'

const here = '[one/emoticon-whitespace] '

test('emoticons keep the whitespace around them', t => {
  const arr = ['Thanks <3\n\nSee you at five.', 'hi  <3  there', '  <3 hi', 'sad </3\tnow', 'love you <3']
  arr.forEach(str => {
    t.equal(nlp(str).text(), str, here + JSON.stringify(str))
  })
  t.end()
})

test('offsets after an emoticon match the input', t => {
  const str = 'Thanks <3\n\nSee you at five.'
  const { start, length } = nlp(str).match('five').json({ offset: true })[0].offset
  // the offset of a match includes its end punctuation
  t.equal(str.slice(start, start + length), 'five.', here + 'five')
  t.end()
})
