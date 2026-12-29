import test from 'tape'
import nlp from '../lib.js'
const here = '[three/normalize/unknown-preset] '

test('normalize - unknown preset falls back to light', function (t) {
  const str = 'The  Dog,  ran!'
  const light = nlp(str).normalize('light').text()
  const arr = ['anything-unknown', 'prototype', 'constructor', '__proto__', 'toString', '']
  arr.forEach(name => {
    t.doesNotThrow(() => nlp(str).normalize(name), here + 'no throw: ' + name)
    t.equal(nlp(str).normalize(name).text(), light, here + 'same as light: ' + name)
  })
  t.end()
})
