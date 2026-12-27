import test from 'tape'
import nlp from '../lib.js'
const here = '[three/verbs/question-demonstrative] '

// Both selections stay stable when repeated or reparsed.
const verify = (t, [input, expected]) => {
  for (const selection of ['verbs', 'sentences']) {
    const doc = nlp(input)
    doc[selection]().toNegative()
    t.equal(doc.text(), expected, here + selection + ': ' + input)
    doc[selection]().toNegative()
    t.equal(doc.text(), expected, here + selection + ' repeated: ' + input)
    const fresh = nlp(expected)
    fresh[selection]().toNegative()
    t.equal(fresh.text(), expected, here + selection + ' fresh: ' + expected)
  }
}

test(here + 'a demonstrative can be the copula subject', t => {
  const rows = [
    ['is this real life?', 'is this not real life?'],
    ['is this your car?', 'is this not your car?'],
    ['is this book good?', 'is this book not good?'],
    ['is this book on the table?', 'is this book not on the table?'],
    ['Is this new?', 'Is this not new?'],
    ['Are these apples?', 'Are these not apples?'],
    ["Is this Tom's car?", "Is this not Tom's car?"],
    ['Was that the end of the road?', 'Was that not the end of the road?'],
    ['Are those dogs friendly?', 'Are those dogs not friendly?'],
    ['Is this new house ready?', 'Is this new house not ready?'],
    ['where is this book?', 'where is this book not?'],
  ]
  rows.forEach(row => verify(t, row))
  t.end()
})

test(here + 'positive conversion restores the question', t => {
  const rows = [
    ['Is this not real life?', 'Is this real life?'],
    ['is this not your car?', 'is this your car?'],
    ['Was that not the end of the road?', 'Was that the end of the road?'],
    ['Are those dogs not friendly?', 'Are those dogs friendly?'],
  ]
  rows.forEach(([input, expected]) => {
    for (const selection of ['verbs', 'sentences']) {
      const doc = nlp(input)
      doc[selection]().toPositive()
      t.equal(doc.text(), expected, here + selection + ': ' + input)
      doc[selection]().toPositive()
      t.equal(doc.text(), expected, here + selection + ' repeated: ' + input)
    }
  })
  t.end()
})
