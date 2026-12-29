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

// nlp('Test date 11/8').dates().out('array')
// // []
// let doc = nlp('Test date 11/8')
// doc.match('/^[0-9]{1,2}\\/[0-9]{1,2}$/').tag('Date')
// console.log(doc.dates().json())
// ['11/8']
// ['one one twenty one']  — ambiguous by nature, left as one value

// 1. Fixed match path pollutes Object.prototype[2] = NaN
nlp('hello world').match('[<__proto__> hello]', null, { noRegex: true })
console.log(Object.hasOwn(Object.prototype, '2'), Object.prototype[2]) // true NaN

// 2. General match path pollutes Object.prototype.length = NaN
nlp('hello world').match('[<__proto__> .+]', null, { noRegex: true })
console.log(Object.hasOwn(Object.prototype, 'length'), Object.prototype.length) // true NaN

// 3. Subsequent benign calls fail for the rest of the process lifetime
// nlp('keep it') // TypeError: Cannot read properties of undefined (reading 'has')
// nlp('hello world').lookup(['hello']) // TypeError: Cannot convert undefined or null to object
