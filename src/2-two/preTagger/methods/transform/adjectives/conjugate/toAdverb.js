import doRules from './lib.js'

const suffixes = [
  null,
  {
    y: 'ily'
  },
  {
    ly: 'ly',//unchanged
    ic: 'ically',
    ay: 'ayly',
    ey: 'eyly',
    oy: 'oyly',
  },
  {
    ial: 'ially',
    ual: 'ually',
    tle: 'tly',
    ble: 'bly',
    ple: 'ply',
    dle: 'dly',
    gle: 'gly',
    kle: 'kly',
    cey: 'cily',//pricey
    gey: 'gily',//cagey
    ill: 'illy',
    oll: 'olly',
    ull: 'ully',
    ary: 'arily',
  },
  {},
  {},
  {},
]

const exceptions = {
  whole: 'wholly',
  true: 'truly',
  due: 'duly',
  undue: 'unduly',
  eerie: 'eerily',
  sly: 'slyly',
  wry: 'wryly',
  gay: 'gaily',
  small: 'smally',
  ill: 'illy',
  good: 'well',
  public: 'publicly',
  special: 'especially',
}

// a lot of adjectives *don't really* have a adverb
// 'roomy' -> 'roomily'
// but here, conjugate what it would be, if it made sense to
const toAdverb = function (str) {
  if (Object.hasOwn(exceptions, str)) {
    return exceptions[str]
  }
  let adv = doRules(str, suffixes)
  if (!adv) {
    adv = str + 'ly'
  }
  // only return this if it exists in lexicon?
  // console.log(model.one.lexicon[adv])
  return adv
}
export default toAdverb
// console.log(toAdverb('unsightly'))