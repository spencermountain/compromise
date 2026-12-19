import nlp from './src/three.js'
// let result = nlp('This is a "test". Hello "World."').quotations().out('text')
// console.log(result)

nlp.verbose()

let str = `
  - the darkest night
  - the fittest athlete
  - the briefest pause
  - the fewest votes
  - the innermost circle
  - the fattest cat`

str = ` the darkest night`
nlp(str).debug()
