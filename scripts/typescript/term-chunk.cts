import nlp = require('compromise')

const doc = nlp('really not')
const term = doc.docs[0][0]
const chunk: string | null | undefined = term.chunk

term.chunk = null
if (term.chunk === null) {
  const emptyChunk: null = term.chunk
  void emptyChunk
}

// @ts-expect-error chunks are strings or null
term.chunk = 42

void chunk
