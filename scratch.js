import nlp from './src/three.js'
import datePlugin from './plugins/dates/src/plugin.js'
nlp.extend(datePlugin)
// let result = nlp('This is a "test". Hello "World."').quotations().out('text')
// console.log(result)

// nlp.verbose()

let str = `
  - the darkest night
  - the fittest athlete
  - the briefest pause
  - the fewest votes
  - the innermost circle
  - the fattest cat`
const doc = nlp('The ratio was 1/0. A valid ratio is 1/2. Another value is 0.')
console.log(doc.numbers().json())
