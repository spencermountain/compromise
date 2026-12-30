import test from 'tape'
import nlp from '../lib.js'
const here = '[three/nouns/keep-punctuation] '

test('toPlural leaves the rest of the noun alone', t => {
  const arr = [
    // quotes and brackets
    ['the song "Lakota", from 1988', 'the song "Lakotas", from 1988'],
    ['"Valley Girl" launched a career', '"Valley Girls" launched careers'],
    ['the word “dog collar” is here', 'the word “dog collars” are here'],
    ['they met a young kid (Oliver).', 'they met young kid (Olivers).'],
    ['the league [team] won', 'the league [teams] won'],
    // the first word of a sentence
    ['(dog) is here', '(dogs) are here'],
    ['Girl, I like it.', 'Girls, I like it.'],
    ['Baby, when is it?', 'Babies, when is it?'],
    // hyphens
    ['the check-in desk is closed', 'the check-in desks are closed'],
    ['she has a box-cutter', 'she has box-cutters'],
    // emoticons
    ['a good job ;-)', 'good jobs ;-)'],
  ]
  arr.forEach(([str, want]) => {
    const doc = nlp(str)
    doc.nouns().toPlural()
    t.equal(doc.text(), want, here + str)
  })
  t.end()
})

test('toSingular leaves the rest of the noun alone', t => {
  const arr = [
    ['these William Blake "songs" are old', 'this William Blake "song" is old'],
    ['the "near death" experiences are real', 'the "near death" experience is real'],
    ['the leagues (teams) won', 'the leagues (team) won'],
    ['the African-American churches are old', 'the African-American church is old'],
    ['the post-war limits are high', 'the post-war limit is high'],
    // the spelling of the other words
    ['the U.N. inspectors are here', 'the U.N. inspector is here'],
    ['the jalapeño peppers are hot', 'the jalapeño pepper is hot'],
    ['the McCormick reapers are old', 'the McCormick reaper is old'],
    ['Hindu groups protest.', 'A Hindu group protests.'],
    // nothing to singularize
    ['the Galaxy Tab S, and more', 'the Galaxy Tab S, and more'],
  ]
  arr.forEach(([str, want]) => {
    const doc = nlp(str)
    doc.nouns().toSingular()
    t.equal(doc.text(), want, here + str)
  })
  t.end()
})

test('only the inflected word is plural', t => {
  const doc = nlp('the dog house is red')
  doc.nouns().toPlural()
  t.equal(doc.text(), 'the dog houses are red', here + 'text')
  t.equal(doc.match('#Plural').text(), 'houses', here + 'tag')
  doc.nouns().toSingular()
  t.equal(doc.text(), 'the dog house is red', here + 'round-trip')

  // every word of 'sports cars' is plural
  const cars = nlp('the sports cars are here')
  cars.nouns().toSingular()
  t.equal(cars.nouns().isPlural().found, false, here + 'no longer plural')
  cars.nouns().toPlural()
  t.equal(cars.text(), 'the sports cars are here', here + 'and back')
  t.end()
})

test('the other words keep their tags', t => {
  const doc = nlp('we hired a young kid (Oliver).')
  doc.nouns().toPlural()
  t.equal(doc.nouns().last().has('kid'), true, here + 'still one noun')

  const train = nlp('We saw the new GO Train stations.')
  train.nouns().toSingular()
  train.nouns().toPlural()
  t.equal(train.text(), 'We saw the new GO Train stations.', here + 'and back')

  const custom = nlp('the dog houses are red', { 'dog house': 'Building' })
  custom.nouns().toSingular()
  t.equal(custom.match('#Building').text(), 'dog house', here + 'custom lexicon')
  t.end()
})
