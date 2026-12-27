import test from 'tape'
import nlp from '../lib.js'
const here = '[three/organizations/newspapers] '

test('place-name newspapers', function (t) {
  const arr = [
    ['the Seattle Times said', 'Seattle Times'],
    ['I read the Chicago Tribune', 'Chicago Tribune'],
    ['the Washington Post reported', 'Washington Post'],
    ['the Toronto Star reported it', 'Toronto Star'],
    ['the Los Angeles Times', 'Los Angeles Times'],
    ['the Miami Herald', 'Miami Herald'],
    ['the Montreal Gazette', 'Montreal Gazette'],
    ['Wall Street Journal', 'Wall Street Journal'],
    ['the San Francisco Chronicle', 'San Francisco Chronicle'],
    ['The Washington Post first reported the story', 'Washington Post'],
    ['the Washington Post 2019 investigation', 'Washington Post'],
  ]
  arr.forEach(a => {
    const doc = nlp(a[0])
    t.deepEqual(doc.organizations().out('array'), [a[1]], here + a[0])
    t.deepEqual(doc.places().out('array'), [], here + 'no partial place: ' + a[0])
  })
  t.end()
})

test('newspaper predicate disambiguation', function (t) {
  const arr = [
    ['the Seattle Times reports daily', ['Seattle Times'], ['reports daily']],
    ['the Seattle Times says', ['Seattle Times'], ['says']],
    ['the New York Times reports', ['New York Times'], ['reports']],
    ['the Los Angeles Times runs ads', ['Los Angeles Times'], ['runs']],
  ]
  arr.forEach(a => {
    const doc = nlp(a[0])
    t.deepEqual(doc.organizations().out('array'), a[1], here + a[0])
    t.deepEqual(doc.places().out('array'), [], here + 'no partial place: ' + a[0])
    t.deepEqual(doc.verbs().out('array'), a[2], here + 'predicate: ' + a[0])
  })
  t.end()
})

test('newspaper tagging is stable when re-run', function (t) {
  const arr = [
    'the Seattle Times said',
    'I read the Chicago Tribune',
    'the Washington Post reported',
    'the Toronto Star reported it',
    'the Los Angeles Times',
    'the Miami Herald',
    'the Montreal Gazette',
    'Wall Street Journal',
    'the San Francisco Chronicle',
    'The Washington Post first reported the story',
    'the Washington Post 2019 investigation',
    'the Seattle Times reports daily',
    'the Seattle Times says',
    'the New York Times reports',
    'the Los Angeles Times runs ads',
  ]
  const getOutput = doc => ({
    organizations: doc.organizations().out('array'),
    places: doc.places().out('array'),
    verbs: doc.verbs().out('array'),
  })
  arr.forEach(str => {
    const doc = nlp(str)
    const fresh = getOutput(doc)
    doc.tagger()
    t.deepEqual(getOutput(doc), fresh, here + 'stable after one re-tag: ' + str)
    doc.tagger()
    t.deepEqual(getOutput(doc), fresh, here + 'stable after two re-tags: ' + str)
  })
  t.end()
})

test('newspaper false positives', function (t) {
  const arr = [
    ['the Seattle post office', [], ['Seattle']],
    ['times were hard in Seattle', [], ['Seattle']],
    ['Seattle times out', [], ['Seattle']],
    ['meet me at Times Square', [], []],
    ['Toronto Sun set', [], ['Toronto']],
    ['I visited Seattle twice', [], ['Seattle']],
    ['the Seattle Times 2', [], ['Seattle']],
    ['London Times Square', [], ['London']],
    ['SEATTLE TIMES REPORTED', [], ['SEATTLE']],
    ['Paris', [], ['Paris']],
    ['Seattle Post Game Analysis', [], ['Seattle']],
    ['the Paris Star Wars premiere', [], ['Paris']],
    ['a Texas Journal entry', [], ['Texas']],
    ['He met Paris Globe Trotters', [], ['Paris']],
    ['Paris Times are tough', [], ['Paris']],
  ]
  arr.forEach(a => {
    const doc = nlp(a[0])
    t.deepEqual(doc.organizations().out('array'), a[1], here + a[0])
    t.deepEqual(doc.places().out('array'), a[2], here + 'places unchanged: ' + a[0])
  })
  t.end()
})

test('newspaper-like landmark names preserve base behaviour', function (t) {
  const arr = [
    ['in Chicago Tribune Tower', [], ['Chicago Tribune Tower']],
    ['the Los Angeles Times Building', [], ['Los Angeles Times Building']],
    ['the New York Times Building', ['New York Times'], []],
  ]
  arr.forEach(a => {
    const doc = nlp(a[0])
    t.deepEqual(doc.organizations().out('array'), a[1], here + 'organizations unchanged: ' + a[0])
    t.deepEqual(doc.places().out('array'), a[2], here + 'places unchanged: ' + a[0])
  })
  t.end()
})
