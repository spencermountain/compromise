import test from 'tape'
import nlp from '../lib.js'
const here = '[three/nouns/noun-forms] '

// both ways
const pairs = [
  ['grandchild', 'grandchildren'],
  ['stepchild', 'stepchildren'],
  ['schoolchild', 'schoolchildren'],
  ['pizzeria', 'pizzerias'],
  ['cafeteria', 'cafeterias'],
  ['militia', 'militias'],
  ['encyclopedia', 'encyclopedias'],
  ['phobia', 'phobias'],
  ['magnolia', 'magnolias'],
  ['blouse', 'blouses'],
  ['louse', 'lice'],
  ['mouse', 'mice'],
  ['selfie', 'selfies'],
  ['beanie', 'beanies'],
  ['freebie', 'freebies'],
  ['junkie', 'junkies'],
  ['sweetie', 'sweeties'],
  ['bunny', 'bunnies'],
  ['metropolis', 'metropolises'],
  ['mantis', 'mantises'],
  ['trellis', 'trellises'],
  ['promise', 'promises'],
  ['impasse', 'impasses'],
  ['mousse', 'mousses'],
  ['recluse', 'recluses'],
  ['diocese', 'dioceses'],
  ['bonus', 'bonuses'],
  ['glass', 'glasses'],
]

test('noun forms:', function (t) {
  pairs.forEach(([one, many]) => {
    let doc = nlp(`the ${one}`)
    doc.nouns().toPlural()
    t.equal(doc.text(), `the ${many}`, here + one)
    doc = nlp(`the ${many}`)
    t.equal(doc.nouns().isPlural().found, true, here + 'is-plural ' + many)
    doc.nouns().toSingular()
    t.equal(doc.text(), `the ${one}`, here + many)
  })
  t.end()
})

test('noun forms, unchanged:', function (t) {
  ;['bacteria', 'criteria', 'media'].forEach(str => {
    const doc = nlp(`the ${str}`)
    doc.nouns().toPlural()
    t.equal(doc.text(), `the ${str}`, here + str)
  })
  ;['alias', 'bias', 'hypospadias'].forEach(str => {
    t.equal(nlp(`the ${str}`).nouns().isPlural().found, false, here + str)
  })
  t.end()
})
