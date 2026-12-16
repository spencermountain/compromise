import nlp from './src/three.js'
// let result = nlp('This is a "test". Hello "World."').quotations().out('text')
// console.log(result)

// nlp.verbose()
// nlp('the only painting').debug()

nlp('1000000.5').numbers().toText().debug()
// a match in the middle of a sentence
