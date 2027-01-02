import test from 'tape'
import nlp from '../lib.js'
const here = '[three/topics/people-parse] '

test('people-parse:', function (t) {
  const arr = [
    ['john turner', 'john', 'turner', ''],
    ['dr James Smith', 'james', 'smith', 'dr'],
    ['Corey', 'corey', '', ''],
    ['sgt Williams', '', 'williams', 'sgt'],
    ['Mr Springer', '', 'springer', 'mr'],
    ['Mr. Goobly', '', 'goobly', 'mr'],
    ['dr dirk sinkel', 'dirk', 'sinkel', 'dr'],
    ['Dirk M Sinkel', 'dirk', 'sinkel', ''],
    ['john D Springer sr', 'john', 'springer', 'sr'],
    ['captain john D Springer', 'john', 'springer', 'captain'],
    ['his majesty kevin adams', 'kevin', 'adams', 'his majesty'],
    ['queen elizabeth', 'elizabeth', '', 'queen'],
    // a middle name is not part of the last name
    ['John William Smith', 'john', 'smith', ''],
    ['Mr. John William Smith', 'john', 'smith', 'mr'],
    ['Mary Jane K. Smith', 'mary', 'smith', ''],
    ['John William James Smith', 'john', 'smith', ''],
    ['Mary Jane', 'mary', 'jane', ''],
    // double surnames
    ['Gabriel García Márquez', 'gabriel', 'garcia marquez', ''],
    ['Mary James-Smith', 'mary', 'james smith', ''],
    ['Muhammad Abu Ali', 'muhammad', 'abu ali', ''],
    ['Mohammed Abu Ali Khan', 'mohammed', 'abu ali khan', ''],
    ['Mohammed Abdul Ali', 'mohammed', 'abdul ali', ''],
    // [','',''],
  ]
  arr.forEach(a => {
    const [str, first, last, hon] = a
    const res = nlp(str).people().parse()[0] || {}
    t.equal(res.firstName && res.firstName.text('normal'), first, here + 'first - ' + str)
    t.equal(res.lastName && res.lastName.text('normal'), last, here + 'last - ' + str)
    t.equal(res.honorific && res.honorific.text('normal'), hon, here + 'honorific - ' + str)
  })
  t.end()
})
