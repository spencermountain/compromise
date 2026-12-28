const sets = new WeakMap()
const empty = new Set()

// Normalization replaces these arrays when plugins rebuild the tag graph.
const getTagSet = (tags) => {
  if (!tags || tags.length === 0) {
    return empty
  }
  let set = sets.get(tags)
  if (!set) {
    set = new Set(tags)
    sets.set(tags, set)
  }
  return set
}

const titleCase = str => str.charAt(0).toUpperCase() + str.substring(1)

// strip the '#', then follow any alias
// unknown names are titlecased, as the match-parser does with '#noun'
export const resolveTag = (tag, aliases) => {
  tag = tag.replace(/^#/, '')
  return aliases?.[tag] || aliases?.[titleCase(tag)] || titleCase(tag)
}

export default getTagSet
