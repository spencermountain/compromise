import test from 'tape'
import nlp from '../lib.js'
const here = '[three/verbs/do-like] '

test(here + "'like' after do, does and did is a verb", t => {
  const verbs = [
    'Do you like it?',
    'Do they like jazz?',
    'Do I like her?',
    'What do you like?',
    'Why do we like him?',
    'How do you like your eggs?',
    'do you like pizza',
    'I do like it.',
    'I did like it.',
    'She does like him.',
  ]
  verbs.forEach(str => {
    const like = nlp(str).match('like')
    t.ok(like.has('#Infinitive') && !like.has('(#Preposition|#Adverb)'), str)
  })
  // 'like' is still a preposition after an object
  const preps = ['Do it like this.', 'Do them like that.', 'Treat them like family.', 'Treat you like a queen.']
  preps.forEach(str => {
    t.ok(nlp(str).match('like').has('#Preposition'), str)
  })
  // a comma after did or does makes 'like' a filler, not a verb
  const fillers = ['I did, like, three things.', 'She does, like, yoga every day.', 'He did, like nothing.']
  fillers.forEach(str => {
    const doc = nlp(str)
    t.ok(doc.match('like').has('#Adverb') && !doc.verbs().has('like'), str)
  })
  t.end()
})

test(here + 'do-like questions change tense', t => {
  const cases = [
    ['Do you like it?', 'Did you like it?', 'Do you like it?', 'Will you like it?'],
    ['What do they like?', 'What did they like?', 'What do they like?', 'What will they like?'],
    ['Did you like it?', 'Did you like it?', 'Do you like it?', 'Will you like it?'],
    ['I do like it.', 'I did like it.', 'I do like it.', 'I will like it.'],
    ['I did like it.', 'I did like it.', 'I do like it.', 'I will like it.'],
    ['She does like him.', 'She did like him.', 'She does like him.', 'She will like him.'],
    ['She does, like, yoga.', 'She did, like, yoga.', 'She does, like, yoga.', 'She will do, like, yoga.'],
  ]
  const methods = ['toPastTense', 'toPresentTense', 'toFutureTense']
  cases.forEach(([input, ...expected]) => {
    methods.forEach((method, i) => {
      for (const selection of ['verbs', 'sentences']) {
        const doc = nlp(input)
        doc[selection]()[method]()
        t.equal(doc.text(), expected[i], selection + '.' + method + ': ' + input)
      }
    })
  })
  const doc = nlp('Do you like it?')
  doc.sentences().toNegative()
  t.equal(doc.text(), 'Do you not like it?', 'toNegative')
  t.end()
})
