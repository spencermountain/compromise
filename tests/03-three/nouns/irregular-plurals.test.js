import test from 'tape'
import nlp from '../lib.js'
const here = '[three/nouns/irregular-plurals] '

test('singular of irregular plurals:', function (t) {
  const arr = [
    ['spectra', 'spectrum'],
    ['maxima', 'maximum'],
    ['minima', 'minimum'],
    ['optima', 'optimum'],
    ['continua', 'continuum'],
    ['momenta', 'momentum'],
    ['quanta', 'quantum'],
    ['automata', 'automaton'],
    ['schemata', 'schema'],
    ['stigmata', 'stigma'],
    ['bureaux', 'bureau'],
    ['plateaux', 'plateau'],
    ['helices', 'helix'],
    ['metastases', 'metastasis'],
    ['paralyses', 'paralysis'],
    ['misuses', 'misuse'],
    ['refuses', 'refuse'],
    ['monies', 'money'],
    ['chilies', 'chili'],
    ['passersby', 'passerby'],
    ['salespeople', 'salesperson'],
    ['spokespeople', 'spokesperson'],
    ['businesspeople', 'businessperson'],
    ['laypeople', 'layperson'],
    // regular plurals
    ['surgeries', 'surgery'],
    ['deliveries', 'delivery'],
    ['discoveries', 'discovery'],
    ['hierarchies', 'hierarchy'],
    ['tornadoes', 'tornado'],
    ['compasses', 'compass'],
    ['prejudices', 'prejudice'],
    ['sieves', 'sieve'],
    ['warps', 'warp'],
    // same as before
    ['ceremonies', 'ceremony'],
    ['spices', 'spice'],
    ['responses', 'response'],
    ['bacteria', 'bacterium'],
    ['media', 'medium'],
    ['cacti', 'cactus'],
    ['formulae', 'formula'],
    ['matrices', 'matrix'],
    ['analyses', 'analysis'],
    ['excuses', 'excuse'],
    ['viruses', 'virus'],
    ['bunnies', 'bunny'],
    ['berries', 'berry'],
  ]
  arr.forEach(([many, one]) => {
    const doc = nlp(`the ${many}`)
    t.equal(doc.nouns().isPlural().found, true, here + 'is-plural ' + many)
    doc.nouns().toSingular()
    t.equal(doc.text(), `the ${one}`, here + many)
  })
  t.end()
})

test('plurals:', function (t) {
  const arr = [
    ['passerby', 'passersby'],
    ['wild', 'wilds'],
    ['guild', 'guilds'],
    ['canon', 'canons'],
    ['cannon', 'cannons'],
    ['parson', 'parsons'],
    ['peninsula', 'peninsulas'],
    ['brooch', 'brooches'],
    ['chili', 'chilies'],
    ['premium', 'premiums'],
    ['condominium', 'condominiums'],
    ['geranium', 'geraniums'],
    // same as before
    ['lion', 'lions'],
    ['medium', 'media'],
    ['bacterium', 'bacteria'],
    ['focus', 'focuses'],
    ['bureau', 'bureaus'],
  ]
  arr.forEach(([one, many]) => {
    const doc = nlp(`the ${one}`)
    doc.nouns().toPlural()
    t.equal(doc.text(), `the ${many}`, here + one)
  })
  t.end()
})

test('singular words:', function (t) {
  ;['bordeaux', 'panorama', 'agenda', 'enigma', 'spaghetti', 'people'].forEach(str => {
    const doc = nlp(`the ${str}`)
    doc.nouns().toSingular()
    t.equal(doc.text(), `the ${str === 'people' ? 'person' : str}`, here + str)
  })
  t.end()
})
