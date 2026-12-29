import test from 'tape'
import nlp from '../lib.js'
const here = '[one/match/proto-pollution] '

const opts = { noRegex: true }
const unsafe = ['__proto__', 'constructor', 'prototype']

test('match - unsafe capture names are rejected', function (t) {
  unsafe.forEach(name => {
    t.throws(() => nlp.parseMatch(`[<${name}> hello]`), SyntaxError, here + 'parseMatch: ' + name)
    t.throws(() => nlp.parseMatch(`[<${name}> .+]`, opts), SyntaxError, here + 'noRegex: ' + name)
  })
  t.end()
})

test('match - pre-parsed unsafe group does not pollute Object.prototype', function (t) {
  const doc = nlp('hello world')
  unsafe.forEach(name => {
    // fixed-length path
    let regs = nlp.parseMatch('[hello]')
    regs[0].group = name
    let m = doc.match(regs)
    t.equal(m.text(), 'hello', here + 'fixed path still matches: ' + name)
    t.equal(m.groups(name).text(), 'hello', here + 'fixed path group: ' + name)
    // general path
    regs = nlp.parseMatch('[.+]')
    regs[0].group = name
    m = doc.match(regs)
    t.equal(m.text(), 'hello world', here + 'general path still matches: ' + name)
    t.equal(m.groups(name).text(), 'hello world', here + 'general path group: ' + name)
  })
  t.equal(Object.hasOwn(Object.prototype, '2'), false, here + 'Object.prototype[2] untouched')
  t.equal(Object.hasOwn(Object.prototype, 'length'), false, here + 'Object.prototype.length untouched')
  t.equal(Object.hasOwn(Object, '2'), false, here + 'Object[2] untouched')
  t.equal(Object.hasOwn(Object.prototype, 'start'), false, here + 'Object.prototype.start untouched')
  // the process still works afterwards
  t.doesNotThrow(() => nlp('keep it'), here + 'nlp() still works')
  t.doesNotThrow(() => nlp('hello world').lookup(['hello']), here + 'lookup() still works')
  t.end()
})
