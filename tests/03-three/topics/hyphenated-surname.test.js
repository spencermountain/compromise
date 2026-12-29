import test from 'tape'
import nlp from '../lib.js'

test('people: keep a hyphenated surname in the selected name', function (t) {
  const people = nlp('Jane Jones-Finch met Alice Smith-Jones.').people()
  t.equal(people.parse()[0].lastName.text(), 'Jones-Finch', 'the second part need not have a LastName tag')
  const surnames = people.json().map(p => p.person.lastName)
  t.deepEqual(surnames, ['jones-finch', 'smith-jones'], 'keep the join and drop the period')
  t.equal(nlp('Jane Smith').people().json()[0].person.lastName, 'smith', 'plain surname')
  t.end()
})
