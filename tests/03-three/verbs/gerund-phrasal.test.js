import test from 'tape'
import nlp from '../lib.js'
const here = '[three/verbs/gerund-phrasal] '

// 'started giving up' - keep the particle of the gerund
test('gerund-phrase keeps its particle', function (t) {
  const arr = [
    ['it starts slowing down', 'it started slowing down', 'it starts slowing down', 'it will start slowing down'],
    ['he started giving up', 'he started giving up', 'he starts giving up', 'he will start giving up'],
    ['she keeps giving up', 'she kept giving up', 'she keeps giving up', 'she will keep giving up'],
    ['we start walking out', 'we started walking out', 'we start walking out', 'we will start walking out'],
    ['she likes picking up trash', 'she liked picking up trash', 'she likes picking up trash', 'she will like picking up trash'],
    ['he starts running', 'he started running', 'he starts running', 'he will start running'],
  ]
  arr.forEach(a => {
    const [str, past, present, future] = a
    let doc = nlp(str)
    doc.verbs().toPastTense()
    t.equal(doc.text(), past, here + 'past: ' + str)

    doc = nlp(str)
    doc.verbs().toPresentTense()
    t.equal(doc.text(), present, here + 'present: ' + str)

    doc = nlp(str)
    doc.verbs().toFutureTense()
    t.equal(doc.text(), future, here + 'future: ' + str)
  })
  t.end()
})
