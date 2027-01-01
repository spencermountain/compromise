// Preserve each selected segment as an n-gram boundary.
// The hidden words of a contraction have no text - "didn't" is one word, not two.
const tokenize = doc => doc.docs.map(terms => terms.map(term => term.normal).filter(str => str))

export default tokenize
