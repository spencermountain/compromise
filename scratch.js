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

nlp('Test date 11/8').dates().out('array')
// []
let doc = nlp('Test date 11/8')
doc.match('/^[0-9]{1,2}\\/[0-9]{1,2}$/').tag('Date')
console.log(doc.dates().json())
// ['11/8']
// ['one one twenty one']  — ambiguous by nature, left as one value
