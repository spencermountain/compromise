import test from 'tape'
import nlp from '../lib.js'
const here = '[three/verbs/participle-infinitive] '

const convert = (str, method) => {
  const doc = nlp(str)
  doc.verbs()[method]()
  return doc.text()
}

test('participle back to infinitive and gerund', function (t) {
  const arr = [
    ['they have broken it', 'they break it', 'they are breaking it'],
    ['we had frozen the food', 'we freeze the food', 'we are freezing the food'],
    ['they have known him', 'they know him', 'they are knowing him'],
    ['I have worn it', 'I wear it', 'I am wearing it'],
    ['the lakes have frozen', 'the lakes freeze', 'the lakes are freezing'],
    // unchanged
    ['they have chosen it', 'they choose it', 'they are choosing it'],
    ['they have walked home', 'they walk home', 'they are walking home'],
    // same form in every tense
    ['they have put it away', 'they put it away', 'they are putting it away'],
    ['they have shut it', 'they shut it', 'they are shutting it'],
    ['they shut the door', 'they shut the door', 'they are shutting the door'],
    ['they have cut it', 'they cut it', 'they are cutting it'],
  ]
  arr.forEach(a => {
    const [str, infinitive, gerund] = a
    t.equal(convert(str, 'toInfinitive'), infinitive, here + 'infinitive: ' + str)
    t.equal(convert(str, 'toGerund'), gerund, here + 'gerund: ' + str)
  })
  t.end()
})

test('conjugate a participle', function (t) {
  const arr = [
    ['I am being driven to madness', ['drive', 'drove', 'drives', 'driving', 'driven']],
    ['they have known it', ['know', 'knew', 'knows', 'knowing', 'known']],
    ['the lake is being frozen', ['freeze', 'froze', 'freezes', 'freezing', 'frozen']],
    ['she has worn it', ['wear', 'wore', 'wears', 'wearing', 'worn']],
  ]
  arr.forEach(a => {
    const [str, want] = a
    const { Infinitive, PastTense, PresentTense, Gerund, Participle } = nlp(str).verbs().conjugate()[0]
    t.deepEqual([Infinitive, PastTense, PresentTense, Gerund, Participle], want, here + str)
  })
  t.end()
})

test('participle and past of the same verb share a root', function (t) {
  const arr = [
    ['broken', 'break'],
    ['known', 'know'],
    ['frozen', 'freeze'],
    ['worn', 'wear'],
    ['taken', 'take'],
    ['found', 'find'],
  ]
  const { toInfinitive } = nlp.methods().two.transform.verb
  arr.forEach(a => {
    t.equal(toInfinitive(a[0], nlp.model(), 'PastTense'), a[1], here + a[0])
  })
  t.equal(nlp('they have known').verbs().json()[0].verb.infinitive, 'know', here + 'json infinitive')
  t.end()
})
