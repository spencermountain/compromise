import nlp = require('compromise')

const doc = nlp("she's walking")
const nestedTerm = doc.docs[0][0]
const listedTerm = doc.termList()[0]

const nestedImplicit: string | undefined = nestedTerm.implicit
const nestedMachine: string | undefined = nestedTerm.machine
const nestedRoot: string | undefined = nestedTerm.root
const listedImplicit: string | undefined = listedTerm.implicit
const listedMachine: string | undefined = listedTerm.machine
const listedRoot: string | undefined = listedTerm.root

// @ts-expect-error optional fields may be undefined
const requiredImplicit: string = nestedTerm.implicit
// @ts-expect-error optional fields may be undefined
const requiredMachine: string = nestedTerm.machine
// @ts-expect-error optional fields may be undefined
const requiredRoot: string = nestedTerm.root
// @ts-expect-error term fields are strings
const numericRoot: number | undefined = listedTerm.root

// @ts-expect-error misspelled term fields do not compile
nestedTerm.implict
// @ts-expect-error misspelled term fields do not compile
listedTerm.implict

void [
  nestedImplicit,
  nestedMachine,
  nestedRoot,
  listedImplicit,
  listedMachine,
  listedRoot,
  requiredImplicit,
  requiredMachine,
  requiredRoot,
  numericRoot,
]
