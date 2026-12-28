import test from 'tape'
import nlp from '../lib.js'
import isolateModel from '../../lib/isolate-model.js'
const here = '[two/tag/lowercase-tags] '

test(here + 'lowercase lexicon tags can be matched', function (t) {
  isolateModel(t, nlp.model().one, ['lexicon', '_multiCache'])
  const doc = nlp('blend 2 tbsp of dorritos', { dorritos: 'chip' })
  t.equal(doc.match('#Value #Unit of #chip').text(), '2 tbsp of dorritos', 'match #chip')
  t.equal(doc.match('#Chip').text(), 'dorritos', 'match #Chip')

  const nouns = nlp('dorritos and ruffles', { dorritos: 'Noun', ruffles: 'noun' })
  t.equal(nouns.match('#Noun').length, 2, 'noun in lexicon is a Noun')
  t.end()
})

test(here + 'lowercase tags from tag() and sweep() can be matched', function (t) {
  const doc = nlp('eat the cheetos')
  doc.match('cheetos').tag('snack')
  t.equal(doc.match('#snack').text(), 'cheetos', 'tag(snack) matches #snack')
  doc.unTag('snack')
  t.equal(doc.has('#snack'), false, 'unTag(snack) removes it')
  t.equal(nlp('xyz').unTag('*').tag('noun').has('#Noun'), true, 'tag(noun) is a Noun')

  const swept = nlp('eat the cheetos')
  swept.sweep(nlp.buildNet([{ match: 'cheetos', tag: 'snack' }]))
  t.equal(swept.match('#snack').text(), 'cheetos', 'sweep tag:snack matches #snack')
  t.end()
})

test(here + 'spec checks find lowercase tags on a term', function (t) {
  isolateModel(t, nlp.model().one, ['lexicon', '_multiCache'])
  nlp.addWords({ dorritos: 'chip' })
  let res = nlp.fromSpec('dorritos and {chip,Verb}', { failures: 'retain' })
  t.deepEqual(res.failures.map(f => f.term), [2], 'only the Verb slot fails')
  res = nlp.fromSpec('cats and {noun,Verb}', { failures: 'retain' })
  t.deepEqual(res.failures.map(f => f.term), [2], 'noun slot finds Noun')

  // the logged line colors the same slots that failed
  /* eslint-disable no-console */
  const lines = []
  const originalError = console.error
  try {
    console.error = line => lines.push(line)
    nlp.fromSpec('dorritos and {chip,Verb}', { failures: 'log' })
    nlp.fromSpec('cats and {noun,Verb}', { failures: 'log' })
  } finally {
    console.error = originalError
  }
  /* eslint-enable no-console */
  const red = value => '\x1b[31m' + value + '\x1b[0m'
  t.equal(lines[0], `dorritos ${red('and')} {chip,${red('Verb')}}`, 'log keeps chip uncolored')
  t.equal(lines[1], `cats ${red('and')} {noun,${red('Verb')}}`, 'log keeps noun uncolored')
  t.end()
})

test(here + 'registered lowercase tags keep their name', function (t) {
  isolateModel(t, nlp.model().one, ['tagSet', 'tagAliases'])
  nlp.addTags({ crisp: { isA: 'Noun' } })
  const doc = nlp('eat the crisps')
  doc.match('crisps').tag('crisp')
  t.ok(doc.termList()[2].tags.has('crisp'), 'tag name is unchanged')
  t.equal(doc.match('#crisp').text(), 'crisps', 'match #crisp')
  t.end()
})
