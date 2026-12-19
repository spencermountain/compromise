import nlp = require('compromise')
import one = require('compromise/one')
import two = require('compromise/two')
import three = require('compromise/three')

type One = import('compromise/view/one').default
type Two = import('compromise/view/two').default
type Three = import('compromise/view/three').default
type Sentences = import('compromise/view/three').Sentences

const twoDoc = two('the dog walks')
const twoTagged: typeof twoDoc = twoDoc.tagger()

const defaultDoc = nlp('the dog walks')
const defaultTagged: typeof defaultDoc = defaultDoc.tagger()

const threeDoc = three('the dog walks')
const threeTagged: typeof threeDoc = threeDoc.tagger()

const tokenized = nlp.tokenize('the dog walks')
const tokenizedTagged: typeof tokenized = tokenized.tagger()

const sentences = nlp('the dog walks').sentences()
const taggedSentences: Sentences = sentences.tagger()
taggedSentences.toPastTense()

declare const oneView: One
declare const twoView: Two
declare const threeView: Three

// @ts-expect-error the /one build does not install the tagger
one('the dog walks').tagger()
// @ts-expect-error the public one View does not have the tagger
oneView.tagger()

const taggedTwoView: Two = twoView.tagger()
const taggedThreeView: Three = threeView.tagger()

void [twoTagged, defaultTagged, tokenizedTagged, threeTagged, taggedSentences, taggedTwoView, taggedThreeView]
