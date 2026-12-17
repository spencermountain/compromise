import nlp from 'compromise'
import one from 'compromise/one'
import two from 'compromise/two'
import type { TagDefinition, TagMap, TagSet } from 'compromise/misc'

const definition: TagDefinition = {
  is: 'Noun',
  isA: 'Noun',
  not: 'Verb',
  notA: ['Adjective'],
  also: ['ProperNoun'],
  alias: null,
  aliases: [null, 'Creature'],
}
const tags: TagSet = {
  Animal: definition,
  Empty: {},
  Nullable: null,
  Undefined: undefined,
  Cleared: { is: null, not: null, also: null },
}

nlp.addTags(tags)
one.addTags({ Token: { aliases: 'Tok' } })
two.addTags({ Entity: { isA: 'Noun', notA: 'Verb', also: 'ProperNoun' } })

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

nlp.addTags(interfaceTags)
one.addTags(objectTags)
nlp.addTags(unknownTags)
nlp.addTags(anyTags)
two.addTags(new ClassTagMap())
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
// @ts-expect-error isA arrays are miscompiled as one graph key
nlp.addTags({ BadIsA: { isA: ['Noun'] } })
// @ts-expect-error not must be a string or string array
nlp.addTags({ BadNot: { not: 1 } })
// @ts-expect-error notA must be a string or string array
nlp.addTags({ BadNotA: { notA: {} } })
// @ts-expect-error also must be a string or string array
nlp.addTags({ BadAlso: { also: false } })
// @ts-expect-error alias values are validated as strings
nlp.addTags({ BadAlias: { alias: 1 } })
// @ts-expect-error alias arrays may only contain strings and null placeholders
nlp.addTags({ BadAliases: { aliases: [1] } })
// @ts-expect-error primitive definitions are ignored
nlp.addTags({ X: 1 })
// @ts-expect-error array definitions are ignored
nlp.addTags({ BadDefinition: [] })
// broad top-level objects remain compatible with the former object parameter
nlp.addTags([])
