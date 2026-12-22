import test from 'tape'
import nlp from '../lib.js'

const here = '[three/verbs/gerund-phrasal-conversion] '

test('gerund phrases retain phrasal particles during tense conversion', t => {
  const cases = [
    ['He started giving up', 'He started giving up', 'He starts giving up', 'He will start giving up'],
    ['it starts slowing down', 'it started slowing down', 'it starts slowing down', 'it will start slowing down'],
    [
      'she likes picking up trash',
      'she liked picking up trash',
      'she likes picking up trash',
      'she will like picking up trash',
    ],
    ['he starts running', 'he started running', 'he starts running', 'he will start running'],
  ]
  const methods = ['toPastTense', 'toPresentTense', 'toFutureTense']

  cases.forEach(([input, ...expected]) => {
    methods.forEach((method, i) => {
      const doc = nlp(input)
      doc.verbs()[method]()
      t.equal(doc.text(), expected[i], here + method + ': ' + input)
    })
  })
  t.end()
})
