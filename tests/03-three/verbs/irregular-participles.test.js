import test from 'tape'
import nlp from '../lib.js'
const here = '[three/verbs/irregular-participles] '

const convert = (str, method) => {
  const doc = nlp(str)
  doc.verbs()[method]()
  return doc.text()
}

// [past tense, participle, infinitive]
const verbs = [
  // same as the infinitive
  ['came', 'come', 'come'],
  ['became', 'become', 'become'],
  ['overcame', 'overcome', 'overcome'],
  ['ran', 'run', 'run'],
  ['overran', 'overrun', 'overrun'],
  ['outran', 'outrun', 'outrun'],
  // built on another verb
  ['foresaw', 'foreseen', 'foresee'],
  ['mistook', 'mistaken', 'mistake'],
  ['undertook', 'undertaken', 'undertake'],
  ['partook', 'partaken', 'partake'],
  ['retook', 'retaken', 'retake'],
  ['overdrew', 'overdrawn', 'overdraw'],
  ['redrew', 'redrawn', 'redraw'],
  ['overrode', 'overridden', 'override'],
  ['overwrote', 'overwritten', 'overwrite'],
  ['underwrote', 'underwritten', 'underwrite'],
  ['overgrew', 'overgrown', 'overgrow'],
  ['forswore', 'forsworn', 'forswear'],
  ['forewent', 'foregone', 'forego'],
  ['interwove', 'interwoven', 'interweave'],
  // irregular ones
  ['bore', 'borne', 'bear'],
  ['sprang', 'sprung', 'spring'],
  ['strode', 'stridden', 'stride'],
  ['strove', 'striven', 'strive'],
  ['smote', 'smitten', 'smite'],
  ['trod', 'trodden', 'tread'],
]

test('past participle of irregular verbs', function (t) {
  const arr = [
    ['they became friends', 'they have become friends'],
    ['she came home', 'she has come home'],
    ['he ran away', 'he has run away'],
    ['we overcame it', 'we have overcome it'],
    ['nobody foresaw it', 'nobody has foreseen it'],
    ['I mistook it for a dog', 'I have mistaken it for a dog'],
    ['they undertook the work', 'they have undertaken the work'],
    ['he retook the exam', 'he has retaken the exam'],
    ['they overrode the veto', 'they have overridden the veto'],
    ['she underwrote the loan', 'she has underwritten the loan'],
    ['he bore the cost', 'he has borne the cost'],
    ['the lion sprang', 'the lion has sprung'],
  ]
  arr.forEach(a => {
    t.equal(convert(a[0], 'toPastParticiple'), a[1], here + a[0])
  })
  t.end()
})

test('conjugate returns the participle', function (t) {
  verbs.forEach(a => {
    const [past, participle, infinitive] = a
    const found = nlp.methods().two.transform.verb.conjugate(infinitive, nlp.model())
    t.equal(found.PastTense, past, here + 'past of ' + infinitive)
    t.equal(found.Participle, participle, here + 'participle of ' + infinitive)
  })
  t.end()
})

test('irregular participles in a sentence', function (t) {
  const arr = [
    ['they have foreseen it', 'they foresee it', 'they had foreseen it'],
    ['the lion has sprung', 'the lion spring', 'the lion had sprung'],
    ['we have trodden on it', 'we tread on it', 'we had trodden on it'],
    ['they have foregone it', 'they forego it', 'they had foregone it'],
  ]
  arr.forEach(a => {
    const [str, infinitive, past] = a
    t.equal(convert(str, 'toInfinitive'), infinitive, here + 'infinitive: ' + str)
    t.equal(convert(str, 'toPastTense'), past, here + 'past: ' + str)
  })
  t.end()
})

test('regular participles stay regular', function (t) {
  const arr = [
    ['they replayed it', 'they have replayed it'],
    ['they overplayed it', 'they have overplayed it'],
    ['they reproved him', 'they have reproved him'],
    ['they welcomed him', 'they have welcomed him'],
  ]
  arr.forEach(a => {
    t.equal(convert(a[0], 'toPastParticiple'), a[1], here + a[0])
  })
  t.end()
})

test('awaken, waken and hasten are infinitives', function (t) {
  const arr = ['they awaken at dawn', 'we waken early', 'they hasten to add']
  arr.forEach(str => {
    t.equal(nlp(str).match('#Participle').found, false, here + 'no participle: ' + str)
    t.equal(nlp(str).match('^#Pronoun #Infinitive').found, true, here + 'infinitive: ' + str)
  })
  t.equal(convert('they awaken at dawn', 'toPastTense'), 'they awakened at dawn', here + 'awakened')
  t.end()
})
