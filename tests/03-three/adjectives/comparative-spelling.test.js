import test from 'tape'
import nlp from '../lib.js'
const here = '[three/adjectives/comparative-spelling] '

test('comparative + superlative spelling', function (t) {
  const arr = [
    ['fishy', 'fishier', 'fishiest'],
    ['flashy', 'flashier', 'flashiest'],
    ['trashy', 'trashier', 'trashiest'],
    ['mushy', 'mushier', 'mushiest'],
    ['fleshy', 'fleshier', 'fleshiest'],
    ['marshy', 'marshier', 'marshiest'],
    ['shy', 'shyer', 'shyest'],
    ['sour', 'sourer', 'sourest'],
    ['dour', 'dourer', 'dourest'],
    ['lax', 'laxer', 'laxest'],
    ['wan', 'wanner', 'wannest'],
    ['moot', 'mooter', 'mootest'],
    ['swell', 'sweller', 'swellest'],
    ['well', 'better', 'best'],
  ]
  arr.forEach(([adj, comp, sup]) => {
    const res = nlp(adj).tag('Adjective').adjectives().conjugate()[0]
    t.equal(res.Comparative, comp, here + `[${adj}] comparative`)
    t.equal(res.Superlative, sup, here + `[${adj}] superlative`)
  })
  t.end()
})

test('adjective of a comparative or superlative', function (t) {
  const arr = [
    ['idle', 'idler', 'idlest'],
    ['snide', 'snider', 'snidest'],
    ['nude', 'nuder', 'nudest'],
    ['extreme', 'extremer', 'extremest'],
    ['complete', 'completer', 'completest'],
    ['mundane', 'mundaner', 'mundanest'],
    ['stout', 'stouter', 'stoutest'],
    ['taut', 'tauter', 'tautest'],
    ['sour', 'sourer', 'sourest'],
    ['polite', 'politer', 'politest'],
    ['bare', 'barer', 'barest'],
    ['sure', 'surer', 'surest'],
  ]
  arr.forEach(([adj, comp, sup]) => {
    let res = nlp(comp).tag('Comparative').adjectives().conjugate()[0]
    t.equal(res.Adjective, adj, here + `[${comp}] adjective`)
    res = nlp(sup).tag('Superlative').adjectives().conjugate()[0]
    t.equal(res.Adjective, adj, here + `[${sup}] adjective`)
  })
  const doc = nlp('the snidest remark')
  doc.compute('root')
  t.equal(doc.text('root'), 'the snide remark', here + 'root of snidest')
  t.end()
})
