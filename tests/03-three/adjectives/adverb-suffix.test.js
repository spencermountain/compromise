import test from 'tape'
import nlp from '../lib.js'
const here = '[three/adjectives/adverb-suffix] '

test('adverb of adjectives in -ll, -le and -y:', function (t) {
  const arr = [
    ['small', 'smally'],
    ['still', 'stilly'],
    ['ill', 'illy'],
    ['droll', 'drolly'],
    ['full', 'fully'],
    ['shrill', 'shrilly'],
    ['fickle', 'fickly'],
    ['idle', 'idly'],
    ['single', 'singly'],
    ['gentle', 'gently'],
    ['coy', 'coyly'],
    ['grey', 'greyly'],
    ['gray', 'grayly'],
    ['gay', 'gaily'],
    ['pricey', 'pricily'],
    ['cagey', 'cagily'],
    ['happy', 'happily'],
    // unchanged
    ['cruel', 'cruelly'],
    ['agile', 'agilely'],
  ]
  arr.forEach(([adj, adv]) => {
    const res = nlp(adj).tag('Adjective').adjectives().conjugate()[0]
    t.equal(res.Adverb, adv, here + adj)
  })
  t.end()
})

test('adjective of a short adverb:', function (t) {
  const arr = [
    ['crisply', 'crisp'],
    ['damply', 'damp'],
    ['limply', 'limp'],
    ['plumply', 'plump'],
    ['numbly', 'numb'],
    ['dumbly', 'dumb'],
    ['glibly', 'glib'],
    ['drably', 'drab'],
    ['subtly', 'subtle'],
    ['coyly', 'coy'],
    // unchanged
    ['simply', 'simple'],
    ['amply', 'ample'],
    ['humbly', 'humble'],
    ['nimbly', 'nimble'],
    ['superbly', 'superb'],
  ]
  arr.forEach(([adv, adj]) => {
    const res = nlp(adv).tag('Adverb').adverbs().conjugate()[0]
    t.equal(res.Adjective, adj, here + adv)
  })
  t.end()
})
