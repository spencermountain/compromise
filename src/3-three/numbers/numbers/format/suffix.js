const prefixes = {
  '¢': 'cents',
  $: 'dollars',
  '£': 'pounds',
  '¥': 'yen',
  '€': 'euros',
  '₡': 'colón',
  '฿': 'baht',
  '₭': 'kip',
  '₩': 'won',
  '₹': 'rupees',
  '₽': 'ruble',
  '₺': 'liras',
}
const suffixes = {
  '%': 'percent',
  '¢': 'cents',
  // s: 'seconds',
  // cm: 'centimetres',
  // km: 'kilometres',
  // ft: 'feet',
  '°': 'degrees'
}

// every word written for a symbol - 'dollars', 'dollar'
const symbolWords = Object.values({ ...prefixes, ...suffixes }).flatMap(str => [str, str.replace(/s$/, '')])

const addSuffix = function (obj) {
  const res = {
    suffix: '',
    prefix: obj.prefix,
  }
  // $5 to 'five dollars'
  if (Object.hasOwn(prefixes, obj.prefix)) {
    res.suffix += ' ' + prefixes[obj.prefix]
    res.prefix = ''
  }
  // 5% to 'five percent'
  if (Object.hasOwn(suffixes, obj.suffix)) {
    res.suffix += ' ' + suffixes[obj.suffix]
  }
  if (res.suffix && obj.num === 1) {
    res.suffix = res.suffix.replace(/s$/, '')
  }
  if (res.suffix && /^(cad|usd)$/i.test(obj.suffix)) {
    res.suffix += ' ' + obj.suffix.toUpperCase()
  }
  // misc other suffixes
  if (!res.suffix && obj.suffix) {
    res.suffix += ' ' + obj.suffix
  }
  return res
}

export { symbolWords }
export default addSuffix