import nlp = require('compromise')
import type { TagDefinition, TagMap, TagSet } from 'compromise/misc'

const definition: TagDefinition = {
  isA: 'Noun',
  notA: ['Verb'],
  aliases: [null, 'CommonJsTag'],
}
const tags: TagSet = { CommonJsTag: definition, Empty: {}, Nullable: null }

interface InterfaceDefinition {
  isA?: string
}
interface InterfaceTagMap {
  InterfaceTag: InterfaceDefinition
}
const interfaceDefinition: InterfaceDefinition = { isA: 'Noun' }
const interfaceTags: InterfaceTagMap = { InterfaceTag: interfaceDefinition }
const objectTags: object = interfaceTags
const unknownTags: Record<string, unknown> = { UnknownTag: { isA: 'Noun' } }
const anyTags: any = { AnyTag: { isA: 'Noun' } }
class ClassTagMap {
  ClassTag = { isA: 'Noun' }

  describe() {
    return ''
  }
}
const checkedTags: TagMap<InterfaceTagMap> = interfaceTags

nlp.addTags(tags)
nlp.addTags(interfaceTags)
nlp.addTags(objectTags)
nlp.addTags(unknownTags)
nlp.addTags(anyTags)
nlp.addTags(new ClassTagMap())
nlp.addTags(checkedTags)

// @ts-expect-error a definition with no known key is ignored
nlp.addTags({ X: { isa: 'Noun' } })
// A typo next to a valid key is not caught.
nlp.addTags({ TypoBesideValid: { isA: 'Noun', isa: 'Noun' } })
// @ts-expect-error children is ignored, but must contain strings
nlp.addTags({ BadChildren: { children: 5 } })
// @ts-expect-error null does not clear deprecated isA
nlp.addTags({ BadIsANull: { isA: null } })
// @ts-expect-error null does not clear deprecated notA
nlp.addTags({ BadNotANull: { notA: null } })
// @ts-expect-error is must name one parent
nlp.addTags({ X: { is: 1 } })
// @ts-expect-error primitive definitions are ignored
nlp.addTags({ X: 1 })
