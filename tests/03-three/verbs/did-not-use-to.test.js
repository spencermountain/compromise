import test from 'tape'
import nlp from '../lib.js'
const here = '[three/verbs/did-not-use-to] '

const methods = ['toPastTense', 'toPresentTense', 'toFutureTense', 'toGerund', 'toInfinitive', 'toPastParticiple', 'toPositive']

test('did not use to:', function (t) {
  const arr = [
    [
      'He did not use to walk.',
      'He did not use to walk.',
      'He does not walk.',
      'He will not walk.',
      'He is not walking.',
      'He does not walk.',
      'He has not walked.',
      'He used to walk.',
    ],
    [
      "They didn't use to be friends.",
      "They didn't use to be friends.",
      'They are not friends.',
      'They will not be friends.',
      'They are not being friends.',
      'They are not friends.',
      'They have not been friends.',
      'They used to be friends.',
    ],
    [
      'She did not really use to like it.',
      'She did not really use to like it.',
      'She does not really like it.',
      'She will not really like it.',
      'She is not really liking it.',
      'She does not really like it.',
      'She has not really liked it.',
      'She really used to like it.',
    ],
    [
      "Didn't he use to walk?",
      "Didn't he use to walk?",
      "Doesn't he walk?",
      "Won't he walk?",
      "Isn't he walking?",
      "Doesn't he walk?",
      "Hasn't he walked?",
      'Did he use to walk?',
    ],
  ]
  arr.forEach(([str, ...want]) => {
    methods.forEach((method, i) => {
      const doc = nlp(str)
      doc.verbs()[method]()
      t.equal(doc.text(), want[i], here + method + ': ' + str)
    })
  })
  t.end()
})

test('did not use to - one verb, like used to', function (t) {
  const json = nlp('He did not use to walk.').verbs().json()
  t.equal(json.length, 1, here + 'one verb')
  t.equal(json[0].verb.root, 'walk', here + 'root')
  t.equal(json[0].verb.negative, true, here + 'negative')
  t.equal(json[0].verb.grammar.tense, 'PastTense', here + 'tense')
  t.end()
})

test('did not use to - after toNegative', function (t) {
  const arr = [
    ['he used to walk', 'toPresentTense', 'he does not walk'],
    ['he used to walk', 'toFutureTense', 'he will not walk'],
    ['they used to be friends', 'toPresentTense', 'they are not friends'],
    ['they used to be friends', 'toPositive', 'they used to be friends'],
  ]
  arr.forEach(([str, method, want]) => {
    const doc = nlp(str)
    doc.verbs().toNegative()
    doc.verbs()[method]()
    t.equal(doc.text(), want, here + method + ': ' + str)
  })
  t.end()
})

test('use, as a main verb', function (t) {
  const arr = [
    ['He did not use it to walk.', 'He does not use it to walk.'],
    ['What did they use to build it?', 'What do they use to build it?'],
    ['He did not use tools.', 'He does not use tools.'],
    ['He did not use to-do lists.', 'He does not use to-do lists.'],
    ['We did not use to-go cups.', 'We do not use to-go cups.'],
  ]
  arr.forEach(([str, want]) => {
    const doc = nlp(str)
    doc.verbs().toPresentTense()
    t.equal(doc.text(), want, here + str)
  })
  t.end()
})
