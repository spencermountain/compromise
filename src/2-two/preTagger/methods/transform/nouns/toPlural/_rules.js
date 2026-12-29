/** patterns for turning 'bus' to 'buses'*/
const suffixes = {
  a: [
    [/(antenn|formul|nebul|vertebr|vit)a$/i, '$1ae'],
    // 'cafeterias', but not 'bacterias'
    [/((?:cafet|pizz)eria|^aria|(?:encycloped|hern|maf|magnol|man|milit|petun|phob|sequo|top)ia)$/i, '$1s'],
    [/ia$/i, 'ia'],
  ],
  e: [
    [/(kn|l|w)ife$/i, '$1ives'],
    [/(hive)$/i, '$1s'],
    // 'woodlouse', but not 'blouse'
    [/(^l|dl|m)ouse$/i, '$1ice'],
    [/^([ml])ice$/i, '$1ice'],
  ],
  f: [
    [/^(dwar|handkerchie|hoo|scar|whar)f$/i, '$1ves'],
    [/^((?:e|(?:our|them|your)?se)l)f$/i, '$1ves'],
    // 'shelf', and 'bookshelf'
    [/((?:ca|ha|she|wo)l|lea|loa|shea|thie)f$/i, '$1ves'],
  ],
  // a hard 'ch', like 'monarch'
  h: [[/((?:hier|mon|olig|[mp]atri)arch|eunuch|loch|tech)$/i, '$1s']],
  i: [[/(octop|vir)i$/i, '$1i']],
  m: [[/([ti])um$/i, '$1a']],
  n: [
    [/^(oxen)$/i, '$1'],
    // 'policeman' -> 'policemen', but 'human' -> 'humans'
    [/^(?!.*(?:brah|ca[iy]|ger|hu|nor|otto|pull|ro|sha|talis)man$)(.*)man$/i, '$1men'],
  ],
  o: [[/(al|ad|at|er|et|ed)o$/i, '$1oes']],
  s: [
    [/(ax|test)is$/i, '$1es'],
    [/(alias|status)$/i, '$1es'],
    [/sis$/i, 'ses'],
    [/(bu)s$/i, '$1ses'],
    [/(octop|vir|radi|nucle|fung|cact|stimul)us$/i, '$1i'],
  ],
  x: [
    [/(matr|vert|ind|cort)(ix|ex)$/i, '$1ices'],
    [/^(ox)$/i, '$1en'],
  ],
  y: [[/([^aeiouy]|qu)y$/i, '$1ies']],
  z: [[/(quiz)$/i, '$1zes']],
}
export default suffixes
