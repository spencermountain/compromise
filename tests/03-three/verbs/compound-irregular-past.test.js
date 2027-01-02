import test from 'tape'
import nlp from '../lib.js'
const here = '[three/verbs/compound-irregular-past] '

const { conjugate, toInfinitive } = nlp.methods().two.transform.verb

// [infinitive, past tense]
const verbs = [
  ['overeat', 'overate'],
  ['overfeed', 'overfed'],
  ['underfeed', 'underfed'],
  ['breastfeed', 'breastfed'],
  ['outspend', 'outspent'],
  ['misspend', 'misspent'],
  ['inlay', 'inlaid'],
  ['resit', 'resat'],
  ['housesit', 'housesat'],
  ['beget', 'begot'],
  ['gainsay', 'gainsaid'],
  ['unsay', 'unsaid'],
]

test('past tense of compound irregular verbs', function (t) {
  verbs.forEach(a => {
    const [inf, past] = a
    t.equal(conjugate(inf, nlp.model()).PastTense, past, here + 'past of ' + inf)
    t.equal(toInfinitive(past, nlp.model(), 'PastTense'), inf, here + 'infinitive of ' + past)
  })
  t.end()
})

test('compound irregular verbs in a sentence', function (t) {
  const arr = [
    ['we will overeat', 'we overate'],
    ['they will overfeed the fish', 'they overfed the fish'],
    ['she will outspend him', 'she outspent him'],
    ['he will misspend it', 'he misspent it'],
    ['she will breastfeed the baby', 'she breastfed the baby'],
    ['he will resit the exam', 'he resat the exam'],
  ]
  arr.forEach(a => {
    const [str, want] = a
    const doc = nlp(str)
    doc.verbs().toPastTense()
    t.equal(doc.text(), want, here + str)
  })
  t.end()
})

test('regular verbs with the same endings stay regular', function (t) {
  const arr = [
    ['repeat', 'repeated'],
    ['defeat', 'defeated'],
    ['heed', 'heeded'],
    ['seed', 'seeded'],
    ['attend', 'attended'],
    ['pretend', 'pretended'],
    ['delay', 'delayed'],
    ['parlay', 'parlayed'],
    ['allay', 'allayed'],
    ['visit', 'visited'],
    ['regret', 'regretted'],
    ['obey', 'obeyed'],
  ]
  arr.forEach(a => {
    const [inf, past] = a
    t.equal(conjugate(inf, nlp.model()).PastTense, past, here + 'past of ' + inf)
  })
  t.end()
})
