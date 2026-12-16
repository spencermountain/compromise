import nlp from './src/three.js'
// let result = nlp('This is a "test". Hello "World."').quotations().out('text')
// console.log(result)

// nlp.verbose()
// nlp('the only painting').debug()

// nlp('one billionth').numbers().toCardinal().debug()
// a match in the middle of a sentence
const fmt = m => `[${m.text()}]`
nlp('The red cat sleeps.').match('red cat').wrap({ cat: fmt })
// actual:   TypeError: Cannot read properties of undefined (reading 'post')
// expected: 'red [cat] '
