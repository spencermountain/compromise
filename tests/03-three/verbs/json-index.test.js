import test from 'tape'
import nlp from '../lib.js'

const here = '[three/verbs/json-index] '

test('verb json numeric index', t => {
  let json = []
  t.doesNotThrow(() => {
    json = nlp('cats sleep and dogs bark').verbs().json(1)
  }, here + 'does not throw')
  t.equal(json.length, 1, here + 'one row')
  t.equal(json[0]?.text, 'bark', here + 'second verb')
  t.end()
})
