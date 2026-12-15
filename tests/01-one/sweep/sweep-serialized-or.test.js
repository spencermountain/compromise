import test from 'tape'
import nlp from '../lib.js'
const here = '[one/sweep/sweep-serialized-or] '

test(here + 'serialized OR rules remain usable', t => {
  const net = nlp.buildNet([{ match: '(cat|dog)' }])
  const serialized = JSON.parse(JSON.stringify(net))
  let result
  t.doesNotThrow(() => {
    result = nlp('cat dog bird').sweep(serialized)
  }, here + 'sweep does not throw')
  t.deepEqual(result?.view.out('array'), ['cat', 'dog'], here + 'OR alternatives match once')
  t.end()
})
