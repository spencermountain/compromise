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
    ['(Going home)', 'verbs', 'toPastTense', '(Went home)'],
    ['(Going home)', 'verbs', 'toPastParticiple', '(Has gone home)'],
    ['(Going home)', 'verbs', 'toNegative', '(Does not go home)'],
    ['the (quick) fox', 'adjectives', 'toComparative', 'the (quicker) fox'],
    ['the (quick) fox', 'adjectives', 'toAdverb', 'the (quickly) fox'],
    ['the (quicker) fox', 'adjectives', 'toRoot', 'the (quick) fox'],
    ['I have (two) dogs', 'numbers', 'toNumber', 'I have (2) dogs'],
    ['[two] dogs ran', 'numbers', 'toNumber', '[2] dogs ran'],
    // a bare numeral in brackets is one word, like a list marker
    ['I have (2) dogs', 'numbers', 'toText', 'I have (two) dogs'],
    ['I have (2 dogs) here', 'numbers', 'toText', 'I have (two dogs) here'],
    ['see item (2) now', 'numbers', 'toOrdinal', 'see item (2nd) now'],
    ['I have (2000) dogs', 'numbers', 'toLocaleString', 'I have (2,000) dogs'],
    ['I have (2) dogs', 'numbers', 'increment', 'I have (3) dogs'],
    ['I have (two) dogs', 'numbers', 'increment', 'I have (three) dogs'],
    ['(2 dogs) ran', 'numbers', 'increment', '(3 dogs) ran'],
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
    ['she saw the ‘dog’ there', 'nouns', 'toPlural', 'she saw the ‘dogs’ there'],
    ['"the dogs\' bowls" are here', 'nouns', 'toPlural', '"the dogs\' bowls" are here'],
    ['the "big dog" ran', 'nouns', 'toPlural', 'the "big dogs" ran'],
    ["the dogs' bowls are here", 'nouns', 'toPlural', "the dogs' bowls are here"],
    ['I like "dogs", and cats.', 'nouns', 'toSingular', 'I like "a dog", and a cat.'],
    ['he "walks" home', 'verbs', 'toPastTense', 'he "walked" home'],
    ['he "walked" home', 'verbs', 'toPresentTense', 'he "walks" home'],
    ["he 'walked' home", 'verbs', 'toGerund', "he 'is walking' home"],
    ['he "walked" home', 'verbs', 'toNegative', 'he "did not walk" home'],
    ['she "sells" seashells.', 'verbs', 'toPastTense', 'she "sold" seashells.'],
    ['the "quick" fox', 'adjectives', 'toSuperlative', 'the "quickest" fox'],
    ['a "quick" fox', 'adjectives', 'toComparative', 'a "quicker" fox'],
    ['I have "2" dogs', 'numbers', 'toText', 'I have "two" dogs'],
    ['"2 dogs" ran', 'numbers', 'toText', '"two dogs" ran'],
    ["I have '2' dogs", 'numbers', 'toOrdinal', "I have '2nd' dog"],
    ['it cost "$5" today', 'money', 'toText', 'it cost "five dollars" today'],
    ['"he\'s" home', 'contractions', 'expand', '"he is" home'],
    ["the 'dog's' bowl", 'possessives', 'strip', "the 'dog' bowl"],
  ], 'quotes')
  // any quote form is a pair - its words leave with it
  const doc = nlp('he walked “very” slowly')
  doc.match('very').remove()
  t.equal(doc.text(), 'he walked slowly', here + 'curly quotes leave with their word')
  t.equal(nlp('he said «hello» loudly').quotations().strip().all().text(), 'he said hello loudly', here + 'angle quotes strip')
  t.end()
})

test('a quoted word is its own verb phrase', function (t) {
  const arr = [
    ['he said "walk" to me', ['said', '"walk"']],
    ['he said "stop walking" to me', ['said', '"stop walking"']],
    ['he "is walking" home', ['"is walking"']],
    ['he will "walk" again', ['will "walk" again']],
    ['he said walk to me', ['said walk']],
  ]
  arr.forEach(([str, want]) => {
    t.deepEqual(nlp(str).verbs().out('array'), want, here + 'verbs: ' + str)
  })
  t.end()
})

test('trailing punctuation survives every transform', function (t) {
  check(t, [
    ['she saw the dog, today', 'nouns', 'toPlural', 'she saw the dogs, today'],
    ['she saw the dogs.', 'nouns', 'toSingular', 'she saw the dog.'],
    ['did she see the dogs?', 'nouns', 'toSingular', 'did she see the dog?'],
    ['well-fed dogs', 'nouns', 'toSingular', 'well-fed dog'],
    ['he walks, then runs', 'verbs', 'toPastTense', 'he walked, then ran'],
    ['he walked, then ran', 'verbs', 'toPresentTense', 'he walks, then runs'],
    ['he walked!', 'verbs', 'toFutureTense', 'he will walk!'],
    ['he walked!', 'verbs', 'toGerund', 'he is walking!'],
    ['he walked?', 'verbs', 'toGerund', 'he is walking?'],
    ['he walked.', 'verbs', 'toNegative', 'he did not walk.'],
    ['he walked, then ran', 'verbs', 'toPastParticiple', 'he has walked, then has run'],
    ['the quick, brown fox', 'adjectives', 'toComparative', 'the quicker, browner fox'],
    ['the quick, brown fox', 'adjectives', 'toAdverb', 'the quickly, brownly fox'],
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
    ["Isn't he happy?", 'verbs', 'toPastTense', "Wasn't he happy?"],
    ['Walked to work', 'verbs', 'toPresentTense', 'Walks to work'],
    ['Walked to work', 'verbs', 'toGerund', 'Is walking to work'],
    ['Did not walk to work', 'verbs', 'toPositive', 'Walked to work'],
    ['He walked to work', 'sentences', 'toFutureTense', 'He will walk to work'],
    ['Quick foxes run', 'adjectives', 'toComparative', 'Quicker foxes run'],
    ['Quicker foxes run', 'adjectives', 'toRoot', 'Quick foxes run'],
    ['Quick', 'adjectives', 'toSuperlative', 'Quickest'],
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
    ['Two Dogs ran', 'numbers', 'toNumber', '2 Dogs ran'],
    // shouting is shouted back
    ['IS HE HAPPY?', 'verbs', 'toPastTense', 'WAS HE HAPPY?'],
    ['WILL HE WALK?', 'verbs', 'toPastTense', 'DID HE WALK?'],
    ['WALKED TO WORK', 'verbs', 'toFutureTense', 'WILL WALK TO WORK'],
    ['WALKED TO WORK', 'verbs', 'toGerund', 'IS WALKING TO WORK'],
    ['WALKED TO WORK', 'verbs', 'toNegative', 'DID NOT WALK TO WORK'],
    ['DID NOT WALK TO WORK', 'verbs', 'toPositive', 'WALKED TO WORK'],
    ['HE WALKED TO WORK', 'sentences', 'toFutureTense', 'HE WILL WALK TO WORK'],
    ['HE WALKED TO WORK', 'sentences', 'toNegative', 'HE DID NOT WALK TO WORK'],
    ['HE WALKED HOME', 'verbs', 'toPresentTense', 'HE WALKS HOME'],
    ['I WALK HOME', 'verbs', 'toFutureTense', 'I WILL WALK HOME'],
    ['QUICK FOXES RUN', 'adjectives', 'toSuperlative', 'QUICKEST FOXES RUN'],
    ['THE DOGS BARKED', 'nouns', 'toSingular', 'THE DOG BARKED'],
    ['TWO DOGS RAN', 'numbers', 'increment', 'THREE DOGS RAN'],
    ["HE'S HOME", 'contractions', 'expand', 'HE IS HOME'],
    // one loud word is emphasis, not shouting
    ['I TAKE the bus', 'verbs', 'toPastParticiple', 'I have TAKEN the bus'],
    ['NASA launched it', 'verbs', 'toFutureTense', 'NASA will launch it'],
    ['Hello Spencer, how are you', 'verbs', 'toPastTense', 'Hello Spencer, how were you'],
  ], 'case')
  t.end()
})

test('the case of a changed word survives', function (t) {
  check(t, [
    ['He WALKS fast.', 'verbs', 'toPastTense', 'He WALKED fast.'],
    ['He WALKS fast.', 'verbs', 'toFutureTense', 'He will WALK fast.'],
    ['He WALKS fast.', 'verbs', 'toGerund', 'He is WALKING fast.'],
    ['He WALKS fast.', 'verbs', 'toPastParticiple', 'He has WALKED fast.'],
    ['He WALKS fast.', 'verbs', 'toInfinitive', 'He WALK fast.'],
    ['He WALKS fast.', 'verbs', 'toNegative', 'He does not WALK fast.'],
    // phrasal verbs
    ['Dogs Look After Kids', 'verbs', 'toPastTense', 'Dogs Looked After Kids'],
    ['Dogs Look After Kids', 'verbs', 'toGerund', 'Dogs are Looking After Kids'],
    ['Dogs Look After Kids', 'verbs', 'toFutureTense', 'Dogs will Look After Kids'],
    ['Dogs Look After Kids', 'verbs', 'toPastParticiple', 'Dogs have Looked After Kids'],
    ['Dogs Look After Kids', 'verbs', 'toNegative', 'Dogs do not Look After Kids'],
    ['the QUICK fox', 'adjectives', 'toSuperlative', 'the QUICKEST fox'],
    ['the QUICK fox', 'adjectives', 'toComparative', 'the QUICKER fox'],
    ['The Dogs barked', 'nouns', 'toSingular', 'The Dog barked'],
    ['Sports Cars are fast.', 'nouns', 'toSingular', 'Sports Car is fast.'],
    ['I have 2 DOGS.', 'numbers', 'decrement', 'I have 1 DOG.'],
    ['I bought THREE DOGS', 'numbers', 'toNumber', 'I bought 3 DOGS'],
    ['I bought THREE DOGS', 'numbers', 'increment', 'I bought FOUR DOGS'],
    ['TWENTY-ONE dogs', 'numbers', 'increment', 'TWENTY-TWO dogs'],
    // an all-caps noun is not an acronym to pluralize again
    ['I have 2 CATS here', 'numbers', 'increment', 'I have 3 CATS here'],
    ['I have 2 DOGS', 'numbers', 'decrement', 'I have 1 DOG'],
    ['three APIs', 'numbers', 'increment', 'four APIs'],
    ['two CDs', 'numbers', 'increment', 'three CDs'],
    ['one bus', 'numbers', 'increment', 'two buses'],
  ], 'case')
  t.end()
})

// [input, past, past-participle, negative]
test('capitalized verbs conjugate like lower-case ones', function (t) {
  const arr = [
    // a verb at the start of a sentence
    ['Having fun.', 'Had fun.', 'Has had fun.', 'Does not have fun.'],
    ['Going home early.', 'Went home early.', 'Has gone home early.', 'Does not go home early.'],
    ['Taking the bus home.', 'Took the bus home.', 'Has taken the bus home.', 'Does not take the bus home.'],
    ['Went home early.', 'Went home early.', 'Has gone home early.', 'Did not go home early.'],
    ['Giving up now.', 'Gave up now.', 'Has given up now.', 'Does not give up now.'],
    ['Walking home.', 'Walked home.', 'Has walked home.', 'Does not walk home.'],
    // upper-case
    ['I TAKE the bus.', 'I TOOK the bus.', 'I have TAKEN the bus.', 'I do not TAKE the bus.'],
    ['They WALK home.', 'They WALKED home.', 'They have WALKED home.', 'They do not WALK home.'],
    ['I WAKE UP EARLY.', 'I WOKE UP EARLY.', 'I HAVE WOKEN UP EARLY.', 'I DO NOT WAKE UP EARLY.'],
    // title-case
    ['The Dogs Go Home.', 'The Dogs Went Home.', 'The Dogs have Gone Home.', 'The Dogs do not Go Home.'],
    ['The Dogs Walk Home.', 'The Dogs Walked Home.', 'The Dogs have Walked Home.', 'The Dogs do not Walk Home.'],
    ['Parents Look After The Kids.', 'Parents Looked After The Kids.', 'Parents have Looked After The Kids.', 'Parents do not Look After The Kids.'],
    // lower-case is unchanged
    ['we go home.', 'we went home.', 'we have gone home.', 'we do not go home.'],
  ]
  const methods = ['toPastTense', 'toPastParticiple', 'toNegative']
  arr.forEach(([input, ...wants]) => {
    methods.forEach((method, i) => {
      const doc = nlp(input)
      doc.verbs()[method]()
      t.equal(doc.text(), wants[i], here + method + ': ' + input)
    })
  })
  t.end()
})

test('the word transforms accept any case', function (t) {
  const { model, methods } = nlp('x').world
  const { noun, verb, adjective } = methods.two.transform
  t.equal(noun.toPlural('MOUSE', model), 'mice', here + 'toPlural')
  t.equal(noun.toSingular('Mice', model), 'mouse', here + 'toSingular')
  t.equal(adjective.toComparative('Good', model), 'better', here + 'toComparative')
  t.equal(adjective.toAdverb('Quick', model), 'quickly', here + 'toAdverb')
  t.equal(adjective.fromAdverb('Quickly', model), 'quick', here + 'fromAdverb')
  t.equal(verb.conjugate('Walk', model).FutureTense, 'will walk', here + 'conjugate')
  t.equal(verb.toInfinitive('Walked', model), 'walk', here + 'toInfinitive')
  t.equal(verb.toInfinitive('Is', model), 'be', here + 'toInfinitive copula')
  t.end()
})
