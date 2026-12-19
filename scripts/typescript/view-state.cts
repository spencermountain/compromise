import one = require('compromise/one')
import two = require('compromise/two')
import nlp = require('compromise')
import type View from 'compromise/view/one'
import type { Nouns } from 'compromise/view/three'

const oneDoc = one('one')
const oneHardened: typeof oneDoc = oneDoc.harden()
const oneSoftened: typeof oneDoc = oneDoc.soften()
const twoDoc = two('two')
const twoHardened: typeof twoDoc = twoDoc.harden()
const twoSoftened: typeof twoDoc = twoDoc.soften()
const threeDoc = nlp('three')
const threeHardened: typeof threeDoc = threeDoc.harden()
const threeSoftened: typeof threeDoc = threeDoc.soften()

const frozen: View = threeDoc.freeze().isFrozen()
const nouns = nlp('two dogs').nouns()
const hardenedNouns: Nouns = nouns.harden()
const softenedNouns: Nouns = nouns.soften()
const frozenNouns: View = nouns.freeze().isFrozen()

// isFrozen() is built on match() and returns a base View
// @ts-expect-error
frozenNouns.toPlural()

void [oneHardened, oneSoftened, twoHardened, twoSoftened, threeHardened, threeSoftened]
void [frozen, hardenedNouns, softenedNouns, frozenNouns]
