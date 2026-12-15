const makeFastOr = list => {
  const set = new Set(list)
  Object.defineProperty(set, 'toJSON', {
    value: () => Array.from(set),
  })
  return set
}

const hasFastOr = (fastOr, str) => {
  if (Array.isArray(fastOr)) {
    return fastOr.includes(str)
  }
  return fastOr.has(str)
}

export { makeFastOr, hasFastOr }
