import test from 'tape'
import nlp from '../lib.js'
const here = '[three/verbs/capitalized-verbs] '

// [input, past, past-participle, negative]
const arr = [
  // a verb at the start of a sentence
  ['Having fun.', 'Had fun.', 'Has had fun.', 'Does not have fun.'],
  ['Going home early.', 'Went home early.', 'Has gone home early.', 'Does not go home early.'],
  ['Taking the bus home.', 'Took the bus home.', 'Has taken the bus home.', 'Does not take the bus home.'],
  ['Went home early.', 'Went home early.', 'Has gone home early.', 'Did not go home early.'],
  ['Giving up now.', 'Gave up now.', 'Has given up now.', 'Does not give up now.'],
  ['(Going home)', '(Went home)', '(Has gone home)', '(Does not go home)'],
  // regular verbs
  ['Walking home.', 'Walked home.', 'Has walked home.', 'Does not walk home.'],
  // upper-case
  ['I TAKE the bus.', 'I TOOK the bus.', 'I have TAKEN the bus.', 'I do not TAKE the bus.'],
  ['They WALK home.', 'They WALKED home.', 'They have WALKED home.', 'They do not WALK home.'],
  // title-case
  ['The Dogs Go Home.', 'The Dogs Went Home.', 'The Dogs have Gone Home.', 'The Dogs do not Go Home.'],
  ['The Dogs Walk Home.', 'The Dogs Walked Home.', 'The Dogs have Walked Home.', 'The Dogs do not Walk Home.'],
  // phrasal verbs
  ['Parents Look After The Kids.', 'Parents Looked After The Kids.', 'Parents have Looked After The Kids.', 'Parents do not Look After The Kids.'],
  ['I WAKE UP EARLY.', 'I WOKE UP EARLY.', 'I HAVE WOKEN UP EARLY.', 'I DO NOT WAKE UP EARLY.'],
  // lower-case is unchanged
  ['we go home.', 'we went home.', 'we have gone home.', 'we do not go home.'],
]

test(here + 'conjugate capitalized verbs', function (t) {
  const methods = ['toPastTense', 'toPastParticiple', 'toNegative']
  arr.forEach(([input, ...wants]) => {
    methods.forEach((method, i) => {
      const doc = nlp(input)
      doc.verbs()[method]()
      t.equal(doc.text(), wants[i], here + method + ': ' + input)
    })
  })
  t.end()
})
