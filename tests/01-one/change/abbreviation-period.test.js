import test from 'tape'
import nlp from '../lib.js'
const here = '[one/change/abbreviation-period] '

// the period of 'Dr.' is part of the word, and not the end of the sentence
test('remove an abbreviation', function (t) {
  const arr = [
    ['We met Dr. Smith today.', 'dr', 'We met Smith today.'],
    ['We met Mr. Brown and Mrs. Brown.', '(mr|mrs)', 'We met Brown and Brown.'],
    ['He left Acme Inc., and moved.', 'inc', 'He left Acme, and moved.'],
    ['Hold on wait... what is it?', 'wait', 'Hold on... what is it?'],
    ['We met the Dr.', 'dr', 'We met the.'],
  ]
  arr.forEach(([str, match, want]) => {
    const doc = nlp(str)
    doc.remove(match)
    t.equal(doc.text(), want, here + str)
  })
  t.end()
})

test('replace an abbreviation', function (t) {
  const arr = [
    ['We met Dr. Smith today.', 'dr', 'Professor', 'We met Professor Smith today.'],
    ['We met Dr. Smith today.', 'dr', 'Prof.', 'We met Prof. Smith today.'],
    ['He left Acme Inc., and moved.', 'inc', 'Limited', 'He left Acme Limited, and moved.'],
    ['He lives on Main St.', 'st', 'Street', 'He lives on Main Street.'],
  ]
  arr.forEach(([str, match, input, want]) => {
    const doc = nlp(str)
    doc.match(match).replaceWith(input)
    t.equal(doc.text(), want, here + str)
  })
  t.end()
})

test('append to an abbreviation', function (t) {
  const arr = [
    ['We met Dr. Smith today.', 'dr', 'John', 'We met Dr. John Smith today.'],
    ['It is on Main St. near home.', 'st', 'West', 'It is on Main St. West near home.'],
  ]
  arr.forEach(([str, match, input, want]) => {
    const doc = nlp(str)
    doc.match(match).append(input)
    t.equal(doc.text(), want, here + str)
  })
  t.end()
})

// a quote can hold many sentences, and a list number is not a word
test('move any other period', function (t) {
  const arr = [
    ['He said "I like cats. Dogs are nice."', 'cats', 'birds', 'He said "I like birds. Dogs are nice."'],
    ['He left (he was sick. It was late.) early.', 'sick', 'ill', 'He left (he was ill. It was late.) early.'],
    ['1. First item.', '1', '2', '2. First item.'],
  ]
  arr.forEach(([str, match, input, want]) => {
    const doc = nlp(str)
    doc.match(match).replaceWith(input)
    t.equal(doc.text(), want, here + str)
  })
  const doc = nlp('He left (he was sick. It was late.) early.')
  doc.match('sick').append('today')
  t.equal(doc.text(), 'He left (he was sick today. It was late.) early.', here + 'append')
  t.end()
})
