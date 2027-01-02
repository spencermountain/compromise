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

test('people: keep a hyphenated surname after a middle name', function (t) {
  const arr = [
    ['Jacob William Rees-Mogg spoke.', 'Jacob William Rees-Mogg'],
    ['Jacob W. Rees-Mogg spoke.', 'Jacob W. Rees-Mogg'],
    ['Rees-Mogg spoke.', 'Rees-Mogg'],
    // not part of the name
    ['The John William Smith-led team won.', 'John William'],
    ['John William Smith-Google signed.', 'John William'],
  ]
  arr.forEach(([str, name]) => {
    t.equal(nlp(str).people().text(), name, str)
  })
  const json = nlp('Jacob William Rees-Mogg spoke.').people().json()
  t.equal(json[0].person.lastName, 'william rees-mogg', 'both parts in lastName')
  t.equal(nlp('Smith-Paris spoke.').places().text(), 'Paris', 'second half stays a place')
  t.equal(nlp('The Johnson-era homes.').match('era').has('#Person'), false, 'lower-case second half')
  t.end()
})

test('people: surnames with more than two parts', function (t) {
  const arr = [
    ['Jacob Rees-Mogg-Brown spoke.', 'Jacob Rees-Mogg-Brown', 'rees-mogg-brown'],
    ['Mary Smith-Jones-Brown left.', 'Mary Smith-Jones-Brown', 'smith-jones-brown'],
    ['Jane Smith-Jones-Finch left.', 'Jane Smith-Jones-Finch', 'smith-jones-finch'],
    ['Mary Smith-Mogg-Brown-Jones left.', 'Mary Smith-Mogg-Brown-Jones', 'smith-mogg-brown-jones'],
  ]
  arr.forEach(([str, name, last]) => {
    const people = nlp(str).people()
    t.equal(people.text(), name, str)
    t.deepEqual(people.json().map(p => p.person.lastName), [last], 'lastName - ' + str)
  })
  const str = 'Jacob William Rees-Mogg-Brown spoke.'
  t.equal(nlp(str).people().text(), 'Jacob William Rees-Mogg-Brown', str)
  t.equal(nlp('The Rees-Mogg-led talks.').match('led').has('#Person'), false, 'lower-case third part')
  t.end()
})
