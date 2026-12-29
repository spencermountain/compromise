import test from 'tape'
import nlp from './lib.js'
const here = '[one/proto-keys] '

// words that are also keys on Object.prototype
const words = ['constructor', '__proto__', 'hasownproperty', 'tostring', 'valueof']

test('proto-keys - lookup finds any word', function (t) {
  words.forEach(w => {
    const doc = nlp(`a ${w} b`)
    t.equal(doc.lookup([w]).text(), w, here + 'lookup: ' + w)
    t.equal(doc.lookup([`a ${w}`]).text(), `a ${w}`, here + 'lookup phrase: ' + w)
    const trie = nlp.buildTrie([w, 'b'])
    t.equal(doc.lookup(trie).out('array').join(' '), `${w} b`, here + 'buildTrie: ' + w)
  })
  t.end()
})

test('proto-keys - addWords accepts any word', function (t) {
  nlp.addTags({ Zorb: { isA: 'Noun' } })
  // JSON.parse gives an own '__proto__' key, unlike an object literal
  const lex = JSON.parse(`{${words.map(w => `"${w}":"Zorb"`).join(',')}}`)
  nlp.addWords(lex)
  words.forEach(w => {
    t.equal(nlp(w).has('#Zorb'), true, here + 'addWords: ' + w)
    t.equal(nlp(w, { [w]: 'Zorb' }).has('#Zorb'), true, here + 'lexicon option: ' + w)
  })
  nlp.addWords(JSON.parse('{"__proto__":"Zorb","constructor":"Zorb"}'), true)
  t.equal(nlp('__proto__').has('#Zorb'), true, here + 'frozen: __proto__')
  t.equal(nlp('constructor').has('#Zorb'), true, here + 'frozen: constructor')
  t.equal(Object.hasOwn(Object.prototype, 'constructor') && typeof Object.prototype.constructor === 'function', true, here + 'Object.prototype untouched')
  t.equal(Object.hasOwn(Object.prototype, 'Zorb'), false, here + 'no stray Object.prototype key')
  t.end()
})

test('proto-keys - typeahead and json options', function (t) {
  nlp.typeahead(['__proto__ish', 'constructorish'])
  t.equal(nlp('__proto').autoFill().text(), '__proto__ish', here + 'typeahead __proto__')
  t.equal(nlp('construc').autoFill().text(), 'constructorish', here + 'typeahead constructor')
  t.doesNotThrow(() => nlp('hi').json(JSON.parse('{"__proto__":true,"constructor":true}')), here + 'json opts')
  t.equal(Object.hasOwn(Object.prototype, 'ish'), false, here + 'Object.prototype untouched')
  t.end()
})
