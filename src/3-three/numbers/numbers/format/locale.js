// Share a formatter within one edit, using the runtime locale at each call.
const localeFormatter = () => {
  let formatter
  return num => {
    // The default formatter keeps up to three decimal places.
    if (Number.isInteger(num) || Number(num.toFixed(3)) === num || typeof Intl === 'undefined') {
      return num.toLocaleString()
    }
    formatter ??= new Intl.NumberFormat(undefined, { maximumSignificantDigits: 21 })
    return formatter.format(num)
  }
}

export default localeFormatter
