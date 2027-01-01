import test from 'tape'
import nlp from '../lib.js'
const here = '[one/output/punctuation-compare] '

test('punctuation does not split a frequency count', function (t) {
  const doc = nlp('Dogs bark. I like dogs. Do you like dogs? "Dogs!" she said, (dogs) and dogs, dogs; dogs...')
  t.deepEqual(doc.match('dogs').out('freq'), [{ normal: 'dogs', count: 8 }], here + 'one word')
  t.deepEqual(doc.match('like .').out('topk'), [{ normal: 'like dogs', count: 2 }].map(o => ({ ...o, normal: 'like dogs.' })), here + 'two words')
  const arr = doc.terms().out('freq')
  t.deepEqual(arr.slice(0, 2), [{ normal: 'dogs', count: 8 }, { normal: 'like', count: 2 }], here + 'all terms')
  // the shortest one is shown
  t.deepEqual(nlp('Yes! yes. Yes').terms().out('freq'), [{ normal: 'yes', count: 3 }], here + 'without punctuation')
  t.deepEqual(nlp('Monorail. Monorail.').out('freq'), [{ normal: 'monorail.', count: 2 }], here + 'always with punctuation')
  // things that are only punctuation
  t.equal(nlp('a ... b').terms().out('freq').length, 2, here + 'no words')
  t.end()
})

test('punctuation does not make a match unique', function (t) {
  let doc = nlp('Paris! I love Paris. In Paris, we ate. (Paris) "Paris"')
  t.deepEqual(doc.match('paris').unique().out('array'), ['Paris!'], here + 'start of a sentence')
  doc = nlp('New  York. I love New York! In new\nyork')
  t.deepEqual(doc.match('new york').unique().length, 1, here + 'spaces')
  doc = nlp('dogs. cats. dogs!')
  t.deepEqual(doc.unique().out('array'), ['dogs.', 'cats.'], here + 'sentences')
  doc = nlp('dog dogs')
  t.equal(doc.terms().unique().length, 2, here + 'different words')
  t.end()
})

test('json machine and root forms', function (t) {
  const get = (str, match) => nlp(str).match(match).json({ machine: true, root: true, text: false, terms: false })[0]
  const want = { machine: 'dogs', root: 'dogs' }
  t.deepEqual(get('I like dogs. Me too', 'dogs'), want, here + 'before a space')
  t.deepEqual(get('I like dogs.', 'dogs'), want, here + 'at the end')
  t.deepEqual(get('I like dogs!\n\nMe too', 'dogs'), want, here + 'before a newline')
  t.equal(get('in New  York   City', 'new york city').machine, 'new york city', here + 'extra spaces')
  t.end()
})

test('offset of a match that starts with a hidden word', function (t) {
  const arr = [
    ["he isn't tired now", 'not tired'],
    ["(he didn't) walk home.", 'not walk home'],
    ["we'll   go there", 'will go there'],
    ["She said they've \"left\" it", 'have left it'],
    ["he isn't tired now", 'is not tired'],
    ['so, (he) left', 'he left'],
  ]
  arr.forEach(([str, match]) => {
    const { text, offset } = nlp(str).match(match).json({ offset: true })[0]
    t.equal(str.substr(offset.start, offset.length), text, here + `'${match}' in '${str}'`)
  })
  const json = nlp("he isn't tired now").match('not tired').json({ offset: true })[0]
  t.equal(json.offset.index, 2, here + 'index still counts the hidden word')
  t.end()
})
