import test from 'tape'
import nlp from '../lib.js'
const here = '[two/postTagger/her-pronoun] '

test(here + 'object pronoun', t => {
  const cases = [
    'it was her',
    'It was her!',
    'the book belongs to her',
    'He gave the ball to her.',
    'look at her',
    'let her',
    'Did you see her?',
    'I was talking about her.',
  ]
  cases.forEach(text => {
    const her = nlp(text).match('her')
    t.ok(her.has('#Pronoun'), text + ' has Pronoun')
    t.ok(her.has('#Noun'), text + ' has Noun')
    t.notOk(her.has('#Possessive'), text + ' loses Possessive')
  })
  t.end()
})

test(here + 'possessive pronoun', t => {
  const cases = [
    'her book',
    'her old, red dress',
    'his and her towels',
    'his, her, and their books',
    'I prefer her, his, or their version.',
    'That is her green book.',
    'She watched her every move',
  ]
  cases.forEach(text => {
    t.ok(nlp(text).match('her').has('#Possessive'), text + ' keeps Possessive')
  })
  t.end()
})

test(here + 'both uses in one sentence', t => {
  const her = nlp('Her sister said it was her.').match('her')
  t.ok(her.eq(0).has('#Possessive'), 'first her keeps Possessive')
  t.ok(her.eq(1).has('#Pronoun'), 'second her keeps Pronoun')
  t.notOk(her.eq(1).has('#Possessive'), 'second her loses Possessive')
  t.end()
})

test(here + 'object pronoun re-tagging', t => {
  const doc = nlp('He gave the ball to her.')
  const before = doc.docs.flat().map(term => [...term.tags].sort())
  doc.compute('tagger')
  const after = doc.docs.flat().map(term => [...term.tags].sort())
  t.deepEqual(after, before, 're-tagging preserves tags')
  t.end()
})
