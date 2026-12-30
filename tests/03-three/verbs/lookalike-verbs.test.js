import test from 'tape'
import nlp from '../lib.js'
const here = '[three/verbs/lookalike-verbs] '

test('lookalike verbs in a sentence:', function (t) {
  const arr = [
    ['they sling mud', 'they slung mud', 'they have slung mud'],
    ['he kites checks', 'he kited checks', 'he has kited checks'],
    ['the river flows north', 'the river flowed north', 'the river has flowed north'],
    // still irregular
    ['they swing bats', 'they swung bats', 'they have swung bats'],
    ['he writes checks', 'he wrote checks', 'he has written checks'],
    ['the wind blows north', 'the wind blew north', 'the wind has blown north'],
  ]
  arr.forEach(([str, past, perfect]) => {
    let doc = nlp(str)
    doc.verbs().toPastTense()
    t.equal(doc.text(), past, here + str + ' past')
    doc = nlp(str)
    doc.verbs().toPastParticiple()
    t.equal(doc.text(), perfect, here + str + ' perfect')
  })
  t.end()
})

test('lookalike verb forms, and back:', function (t) {
  const { conjugate, toInfinitive } = nlp.methods().two.transform.verb
  const model = nlp.model()
  const arr = [
    ['ping', 'pinged', 'pinging'],
    ['ding', 'dinged', 'dinging'],
    ['zing', 'zinged', 'zinging'],
    ['kite', 'kited', 'kiting'],
    ['smite', 'smote', 'smiting'],
    ['sling', 'slung', 'slinging'],
    // unchanged
    ['ring', 'rang', 'ringing'],
    ['sting', 'stung', 'stinging'],
    ['bite', 'bit', 'biting'],
    ['cite', 'cited', 'citing'],
  ]
  arr.forEach(([inf, past, gerund]) => {
    const res = conjugate(inf, model)
    t.equal(res.PastTense, past, here + inf + ' past')
    t.equal(res.Gerund, gerund, here + inf + ' gerund')
    t.equal(toInfinitive(past, model, 'PastTense'), inf, here + past)
    t.equal(toInfinitive(gerund, model, 'Gerund'), inf, here + gerund)
  })
  const flow = conjugate('flow', model)
  t.equal(flow.Participle || flow.PastTense, 'flowed', here + 'flow participle')
  t.equal(conjugate('fly', model).Participle, 'flown', here + 'fly participle')
  t.end()
})

test('sling is still a noun:', function (t) {
  const arr = ['her arm was in a sling', 'a rifle sling', 'slings and arrows', 'he made two slings']
  arr.forEach(str => {
    const m = nlp(str).match('(sling|slings)')
    t.ok(m.has('#Noun'), here + str + ' noun')
    t.notOk(m.has('#Verb'), here + str + ' not verb')
  })
  t.end()
})
