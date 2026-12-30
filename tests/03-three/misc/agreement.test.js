import test from 'tape'
import nlp from '../lib.js'
const here = '[three/misc/agreement] '

// every transform keeps the punctuation and case around the words it changes, the same way
const check = (t, arr, label) => {
  arr.forEach(([input, sel, method, want]) => {
    const doc = nlp(input)
    doc[sel]()[method]()
    t.equal(doc.text(), want, here + label + ' ' + sel + '.' + method + ': ' + input)
  })
}

test('brackets survive every transform', function (t) {
  check(t, [
    ['she saw the (dog) today', 'nouns', 'toPlural', 'she saw the (dogs) today'],
    ['she saw the (dogs) today', 'nouns', 'toSingular', 'she saw the (dog) today'],
    ['he (walks) home', 'verbs', 'toPastTense', 'he (walked) home'],
    ['he (walked) home', 'verbs', 'toFutureTense', 'he (will walk) home'],
    ['he (walked) home', 'verbs', 'toGerund', 'he (is walking) home'],
    ['he (walked) home', 'verbs', 'toPastParticiple', 'he (has walked) home'],
    ['he (walked) home', 'verbs', 'toNegative', 'he (did not walk) home'],
    ['he (did not walk) home', 'verbs', 'toPositive', 'he (walked) home'],
    ['(he walked home)', 'sentences', 'toFutureTense', '(he will walk home)'],
    ['(he walked home)', 'sentences', 'toNegative', '(he did not walk home)'],
    ['the (quick) fox', 'adjectives', 'toComparative', 'the (quicker) fox'],
    ['the (quick) fox', 'adjectives', 'toAdverb', 'the (quickly) fox'],
    ['the (quicker) fox', 'adjectives', 'toRoot', 'the (quick) fox'],
    ['I have (two) dogs', 'numbers', 'toNumber', 'I have (2) dogs'],
    // a bare numeral in brackets is one word, like a list marker
    ['I have (2) dogs', 'numbers', 'toText', 'I have (two) dogs'],
    ['I have (2 dogs) here', 'numbers', 'toText', 'I have (two dogs) here'],
    ['see item (2) now', 'numbers', 'toOrdinal', 'see item (2nd) now'],
    ['I have (2000) dogs', 'numbers', 'toLocaleString', 'I have (2,000) dogs'],
    ['I have (2) dogs', 'numbers', 'increment', 'I have (3) dogs'],
    ['I have (two) dogs', 'numbers', 'increment', 'I have (three) dogs'],
    ['I have (2 dogs) here', 'numbers', 'decrement', 'I have (1 dog) here'],
    ['it cost ($5) today', 'money', 'toText', 'it cost (five dollars) today'],
    ['eat (1/2) of it', 'fractions', 'toDecimal', 'eat (0.5) of it'],
    ['eat (1/2) of it', 'fractions', 'toText', 'eat (one half) of it'],
    ['eat (50%) of it', 'percentages', 'toFraction', 'eat (50/100) of it'],
    ["(he's) home", 'contractions', 'expand', '(he is) home'],
    ['the (FBI) agent', 'acronyms', 'addPeriods', 'the (F.B.I.) agent'],
    ["the (dog's) bowl", 'possessives', 'strip', 'the (dog) bowl'],
    ['he said ("hello") loudly', 'quotations', 'strip', 'he said (hello) loudly'],
  ], 'brackets')
  t.end()
})

test('quotes survive every transform', function (t) {
  check(t, [
    // a closing single quote is not a possessive apostrophe
    ["she saw the 'dog' there", 'nouns', 'toPlural', "she saw the 'dogs' there"],
    ["she saw the 'dogs' there", 'nouns', 'toSingular', "she saw the 'dog' there"],
    ['the "big dog" ran', 'nouns', 'toPlural', 'the "big dogs" ran'],
    ["the dogs' bowls are here", 'nouns', 'toPlural', "the dogs' bowls are here"],
    ['he "walks" home', 'verbs', 'toPastTense', 'he "walked" home'],
    ["he 'walked' home", 'verbs', 'toGerund', "he 'is walking' home"],
    ['he "walked" home', 'verbs', 'toNegative', 'he "did not walk" home'],
    ['the "quick" fox', 'adjectives', 'toSuperlative', 'the "quickest" fox'],
    ['I have "2" dogs', 'numbers', 'toText', 'I have "two" dogs'],
    ["I have '2' dogs", 'numbers', 'toOrdinal', "I have '2nd' dog"],
    ['it cost "$5" today', 'money', 'toText', 'it cost "five dollars" today'],
    ['"he\'s" home', 'contractions', 'expand', '"he is" home'],
    ["the 'dog's' bowl", 'possessives', 'strip', "the 'dog' bowl"],
  ], 'quotes')
  t.end()
})

test('trailing punctuation survives every transform', function (t) {
  check(t, [
    ['she saw the dog, today', 'nouns', 'toPlural', 'she saw the dogs, today'],
    ['she saw the dogs.', 'nouns', 'toSingular', 'she saw the dog.'],
    ['did she see the dogs?', 'nouns', 'toSingular', 'did she see the dog?'],
    ['he walks, then runs', 'verbs', 'toPastTense', 'he walked, then ran'],
    ['he walked!', 'verbs', 'toFutureTense', 'he will walk!'],
    ['he walked?', 'verbs', 'toGerund', 'he is walking?'],
    ['he walked.', 'verbs', 'toNegative', 'he did not walk.'],
    ['he walked, then ran', 'verbs', 'toPastParticiple', 'he has walked, then has run'],
    ['the quick, brown fox', 'adjectives', 'toComparative', 'the quicker, browner fox'],
    ['I have 2, maybe 3', 'numbers', 'toText', 'I have two, maybe three'],
    ['I have 2!', 'numbers', 'toOrdinal', 'I have 2nd!'],
    ['I have 2.', 'numbers', 'increment', 'I have 3.'],
    ['it cost $5, I think', 'money', 'toText', 'it cost five dollars, I think'],
    ['eat 1/2, then stop', 'fractions', 'toDecimal', 'eat 0.5, then stop'],
    ["he's, well, home", 'contractions', 'expand', 'he is, well, home'],
    ['the FBI, and more', 'acronyms', 'addPeriods', 'the F.B.I., and more'],
    ["the dog's, and more", 'possessives', 'strip', 'the dog, and more'],
  ], 'punctuation')
  t.end()
})

test('the case of a changed first word survives', function (t) {
  check(t, [
    // a sentence capital moves to the new first word
    ['Dogs bark loudly', 'nouns', 'toSingular', 'A dog barks loudly'],
    ['Dog barks loudly', 'nouns', 'toPlural', 'Dogs bark loudly'],
    ['Walked to work', 'verbs', 'toPresentTense', 'Walks to work'],
    ['Walked to work', 'verbs', 'toGerund', 'Is walking to work'],
    ['Did not walk to work', 'verbs', 'toPositive', 'Walked to work'],
    ['He walked to work', 'sentences', 'toFutureTense', 'He will walk to work'],
    ['Quick foxes run', 'adjectives', 'toComparative', 'Quicker foxes run'],
    ['Quicker foxes run', 'adjectives', 'toRoot', 'Quick foxes run'],
    ['Two dogs ran', 'numbers', 'toNumber', '2 dogs ran'],
    ['Two dogs ran', 'numbers', 'increment', 'Three dogs ran'],
    ['Two dogs ran', 'numbers', 'decrement', 'One dog ran'],
    ['2 dogs ran', 'numbers', 'toText', 'two dogs ran'],
    ["He's home", 'contractions', 'expand', 'He is home'],
    ["'Tis the season", 'contractions', 'expand', 'It is the season'],
    ["Dog's bowl fell", 'possessives', 'strip', 'Dog bowl fell'],
    // a title keeps its capitals
    ['Walked To Work', 'verbs', 'toFutureTense', 'Will Walk To Work'],
    ['Walked To Work', 'verbs', 'toNegative', 'Did not Walk To Work'],
    ['He Walked To Work', 'sentences', 'toNegative', 'He did not Walk To Work'],
    // shouting is shouted back
    ['WALKED TO WORK', 'verbs', 'toFutureTense', 'WILL WALK TO WORK'],
    ['WALKED TO WORK', 'verbs', 'toGerund', 'IS WALKING TO WORK'],
    ['WALKED TO WORK', 'verbs', 'toNegative', 'DID NOT WALK TO WORK'],
    ['DID NOT WALK TO WORK', 'verbs', 'toPositive', 'WALKED TO WORK'],
    ['HE WALKED TO WORK', 'sentences', 'toFutureTense', 'HE WILL WALK TO WORK'],
    ['HE WALKED TO WORK', 'sentences', 'toNegative', 'HE DID NOT WALK TO WORK'],
    ['I WALK HOME', 'verbs', 'toFutureTense', 'I WILL WALK HOME'],
    ['QUICK FOXES RUN', 'adjectives', 'toSuperlative', 'QUICKEST FOXES RUN'],
    ['TWO DOGS RAN', 'numbers', 'increment', 'THREE DOGS RAN'],
    ["HE'S HOME", 'contractions', 'expand', 'HE IS HOME'],
    // one loud word is emphasis, not shouting
    ['I TAKE the bus', 'verbs', 'toPastParticiple', 'I have TAKEN the bus'],
    ['NASA launched it', 'verbs', 'toFutureTense', 'NASA will launch it'],
    ['Hello Spencer, how are you', 'verbs', 'toPastTense', 'Hello Spencer, how were you'],
  ], 'case')
  t.end()
})
