import test from 'tape'
import nlp from '../lib.js'
import pennSample from '../../lib/penn-sample.js'

const here = '[two/output/universal-tags] '
const valid = new Set(['NOUN', 'VERB', 'ADJ', 'ADV', 'PRON', 'DET', 'ADP', 'NUM', 'CONJ', 'PRT', '.', 'X'])
const tags = str => nlp(str).compute('universal').termList().map(term => term.universal)

test(here + 'all universal tags', t => {
  const cases = [
    ['cats', 'NOUN'],
    ['walk', 'VERB'],
    ['red', 'ADJ'],
    ['quickly', 'ADV'],
    ['she', 'PRON'],
    ['the', 'DET'],
    ['inside the house', 'ADP'],
    ['three', 'NUM'],
    ['and', 'CONJ'],
    ['to walk', 'PRT'],
    ['$', '.'],
    ['https://example.com', 'X'],
  ]
  cases.forEach(([text, want]) => {
    t.ok(tags(text).includes(want), `${text} -> ${want}`)
  })
  t.end()
})

test(here + 'question words and possessives', t => {
  t.deepEqual(tags("Spencer's hat"), ['NOUN', 'NOUN'], 'possessive noun stays a noun')
  t.deepEqual(tags('when where why how'), ['ADV', 'ADV', 'ADV', 'ADV'], 'adverb question words')
  t.deepEqual(tags('who what whom whose'), ['PRON', 'PRON', 'PRON', 'PRON'], 'pronoun question words')
  t.deepEqual(tags('which book'), ['DET', 'NOUN'], 'which is a determiner')
  t.deepEqual(tags('my your his her its our their whose mine yours hers ours theirs'), Array(13).fill('PRON'), 'possessive pronouns')
  t.end()
})

test(here + 'contractions and tagged values', t => {
  t.deepEqual(tags("we're ready"), ['PRON', 'VERB', 'ADJ'], "we're includes its implicit verb")
  t.deepEqual(tags("didn't walk"), ['VERB', 'ADV', 'VERB'], "didn't includes its implicit negation")
  t.deepEqual(tags('June Tuesday'), ['NOUN', 'NOUN'], 'months and weekdays')
  t.deepEqual(tags('today 5th 2020'), ['NOUN', 'ADJ', 'NUM'], 'generic and specific dates')
  t.deepEqual(tags('5 kg and 20%'), ['NUM', 'NOUN', 'CONJ', 'NUM'], 'units and percentages')
  t.end()
})

test(here + 'structured and standalone tokens', t => {
  t.deepEqual(tags('#topic https://example.com me@example.com 😊'), ['X', 'X', 'X', 'X'], 'structured tokens')
  t.deepEqual(tags('$ # £ € ¥ ₹'), Array(6).fill('.'), 'standalone currency and number symbols')
  t.deepEqual(tags('< > <= >='), ['X', 'X', 'X', 'X'], 'comparison operators')
  t.deepEqual(tags('-> => <-'), ['.', '.', '.'], 'arrows')
  for (const dash of ['-', '–', '—']) {
    t.deepEqual(tags(dash), ['.'], `standalone ${dash}`)
  }
  for (const punctuation of ['...', '->', '###']) {
    t.deepEqual(tags(punctuation), ['.'], punctuation)
  }
  t.end()
})

test(here + 'proper nouns bypass word overrides', t => {
  t.equal(tags('The WHO said it')[1], 'NOUN', 'organization named WHO')
  for (const [word, tag] of [['WHO', 'Acronym'], ['To', 'ProperNoun'], ['US', 'Acronym'], ['IT', 'ProperNoun']]) {
    const doc = nlp.tokenize(word).tag(tag).compute('universal')
    t.equal(doc.termList()[0].universal, 'NOUN', `${tag} ${word}`)
  }
  t.end()
})

test(here + 'derived tags use their parents', t => {
  const cases = [
    ['School', 'NOUN'],
    ['Participle', 'VERB'],
    ['Reflexive', 'PRON'],
    ['Fraction', 'NUM'],
    ['Ordinal', 'ADJ'],
    ['Prefix', 'X'],
  ]
  cases.forEach(([tag, want]) => {
    const doc = nlp.tokenize('x').tag(tag).compute('universal')
    t.equal(doc.termList()[0].universal, want, tag)
  })
  t.end()
})

test(here + 'computed output and recomputation', t => {
  const doc = nlp('walk')
  t.equal(doc.json()[0].terms[0].universal, undefined, 'not included before compute')
  doc.compute('universal')
  t.equal(doc.json()[0].terms[0].universal, 'VERB', 'json includes computed value')
  doc.tag('Noun')
  doc.compute('universal')
  t.equal(doc.termList()[0].universal, 'NOUN', 'recompute follows changed tags')
  t.end()
})

test(here + 'every sample term has one universal tag', t => {
  const terms = pennSample.flatMap(({ text }) => nlp(text).compute('universal').termList())
  t.ok(terms.every(term => valid.has(term.universal)), 'all sample terms use the 12-tag set')
  t.end()
})

test(here + 'Penn output is untouched', t => {
  const text = "Spencer's team didn't walk to London with $5."
  const before = nlp(text).compute('penn').termList().map(term => term.penn)
  const doc = nlp(text).compute('penn').compute('universal').compute('penn')
  t.deepEqual(doc.termList().map(term => term.penn), before, 'same Penn values after universal compute')
  t.end()
})
