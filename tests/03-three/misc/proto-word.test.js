import test from 'tape'
import nlp from '../lib.js'
const here = '[three/proto-word] '

// 'constructor' and 'prototype' are also keys on Object.prototype
test('proto-word - ordinary sentences', function (t) {
  const doc = nlp('the constructor built a prototype')
  t.equal(doc.match('#Noun').out('array').join(' '), 'constructor prototype', here + 'tagged as nouns')
  doc.nouns().toPlural()
  t.equal(doc.text(), 'the constructors built prototypes', here + 'toPlural')
  t.equal(nlp('two constructors').nouns().toSingular().text(), 'two constructor', here + 'toSingular')
  t.equal(nlp("the constructor's prototype").match('#Possessive').text(), "constructor's", here + 'possessive')
  const rep = nlp('the constructor')
  rep.replace('constructor', 'builder')
  t.equal(rep.text(), 'the builder', here + 'replace')
  t.equal(nlp('the constructor and more').splitAfter('constructor').length, 2, here + 'splitAfter')
  t.equal(nlp('they prototype it').match('#Verb').text(), 'prototype', here + 'verb use')
  t.end()
})
