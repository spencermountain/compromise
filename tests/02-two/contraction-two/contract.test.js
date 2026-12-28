import test from 'tape'
import nlp from '../lib.js'
const here = '[two/contraction-two/contract] '

test('contract basic', function (t) {
  let r = nlp(`he is cool.`)
  r.contract()
  t.equal(r.out('text'), `he's cool.`, here + 'expanded-contract')

  r = nlp(`he's cool.`)
  r.contract()
  t.equal(r.out('text'), `he's cool.`, here + 'contracted-contract')

  r = nlp(`please do not eat the marshmellow`)
  r.contract()
  t.equal(r.out('text'), `please don't eat the marshmellow`, here + 'expanded-contract')

  r = nlp(`please don't eat the marshmellow`)
  r.contract()
  t.equal(r.out('text'), `please don't eat the marshmellow`, here + 'contracted-contract')

  r = nlp(`i have stood`)
  r.contract()
  t.equal(r.out('text'), `i've stood`, here + 'expanded-contract')

  r = nlp(`i've stood`)
  r.contract()
  t.equal(r.out('text'), `i've stood`, here + 'contracted-contract')

  r = nlp('i am good')
  r.contract()
  t.equal(r.out('text'), `i'm good`, here + 'contract-1')
  r.contractions().expand()
  t.equal(r.out('text'), `i am good`, here + 'expand-2')
  r.contract()
  t.equal(r.out('text'), `i'm good`, here + 'contract-2')

  r.contractions().contract().contract().contract()
  t.equal(r.out('text'), `i'm good`, here + 'contract-n')

  t.end()
})

test('contract before not', function (t) {
  let doc = nlp('he is not here')
  doc.contract()
  t.equal(doc.text(), `he's not here`, here + 'he is not')
  doc.contractions().expand()
  t.equal(doc.text(), 'he is not here', here + 'he is not expand')

  doc = nlp('spencer is not here')
  doc.contract()
  t.equal(doc.text(), `spencer's not here`, here + 'spencer is not')

  doc = nlp('that is not true')
  doc.contract()
  t.equal(doc.text(), `that isn't true`, here + 'that is not')
  t.end()
})

test('avoid contraction messes', function (t) {
  let doc = nlp('Tony, is').contract()
  t.equal(doc.has('is'), true, here + 'avoid-contraction 1')

  doc = nlp('(Tony) is').contract()
  t.equal(doc.has('is'), true, here + 'avoid-contraction 2')

  doc = nlp(`'Tony' is`).contract()
  t.equal(doc.has('is'), true, here + 'avoid-contraction 3')

  doc = nlp('Tony-is').contract()
  t.equal(doc.has('is'), true, here + 'avoid-contraction 4')
  const str = `Tony
is`
  doc = nlp(str).contract()
  t.equal(doc.has('is'), true, here + 'avoid-contraction 5')

  t.end()
})

test('multiple contraction in sentence', function (t) {
  let doc = nlp(`he's foo she's`)
  t.equal(doc.terms().length, 5, here + 'multi-contraction-count')
  t.equal(doc.has('he is foo she is'), true, here + 'multi-contraction-order')

  doc = nlp(`he's she's`)
  t.equal(doc.terms().length, 4, here + 'multi-contraction-count-2')
  t.equal(doc.has('he is she is'), true, here + 'multi-contraction-order-2')

  doc = nlp(`he's dead, he's dead`)
  t.equal(doc.match('he is dead').length, 2, here + 'multi-contraction-count')
  t.end()
})


test('contract multiple matches', function (t) {
  let doc = nlp('he is here and she is there')
  doc.contract()
  t.equal(doc.text(), `he's here and she's there`, here + 'two in one sentence')

  doc = nlp('we are tired and they are not')
  doc.contract()
  t.equal(doc.text(), `we're tired and they're not`, here + 'two of the same')

  doc = nlp('he is here. she is there.')
  doc.contract()
  t.equal(doc.text(), `he's here. she's there.`, here + 'two sentences')

  doc = nlp('Tony, is here and John is there')
  doc.contract()
  t.equal(doc.text(), `Tony, is here and John's there`, here + 'skip one with punctuation')

  const arr = [
    ['I can not go', `I can't go`],
    ['You Can not go', `You Can't go`],
    ['i did not go', `i didn't go`],
    ['they were not here', `they weren't here`],
  ]
  arr.forEach(a => {
    const example = nlp(a[0])
    example.contract()
    t.equal(example.text(), a[1], here + a[0])
    example.contractions().expand()
    t.equal(example.text(), a[0], here + 'expand ' + a[0])
  })
  t.end()
})

test('keep the full verb at the end of a clause', function (t) {
  const same = [
    'Yes, I am.',
    'Are you ready? We are!',
    'Do you know who they are?',
    'That is what we have.',
    'Wherever you are, call me.',
    'He is, of course, right.',
    'She said "I am" loudly.',
    'She said “I am” loudly.',
  ]
  same.forEach(str => {
    const doc = nlp(str)
    doc.contract()
    t.equal(doc.text(), str, here + str)
  })

  const arr = [
    ['It is what it is.', `It's what it is.`],
    ['If he will go, I will.', `If he'll go, I will.`],
    ['I am (mostly) fine.', `I'm (mostly) fine.`],
    // these can end a clause
    ['No, I am not.', `No, I'm not.`],
    ['I did not, sadly.', `I didn't, sadly.`],
    ['I can not.', `I can't.`],
    ['I would have.', `I would've.`],
  ]
  arr.forEach(([str, want]) => {
    const doc = nlp(str)
    doc.contract()
    t.equal(doc.text(), want, here + str)
  })
  t.end()
})
