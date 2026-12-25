export default [
  [/^([dlpt])ies$/i, '$1ie'],//lies, ties
  [/([^v])ies$/i, '$1y'],
  [/(ise)s$/i, '$1'],//promises
  [/(kn|^l|[^o]l|w)ives$/i, '$1ife'],//lives, knives, wives
  [/^((?:e|(?:our|them|your)?se)l)ves$/i, '$1f'],
  [/((?:ca|ha|she|wo)l|lea|loa|shea|thie)ves$/i, '$1f'],//wolves, bookshelves
  [/((?:^|back|belly|ear|head|heart|stomach|tooth)ache|cache|(?:cl|n|qu)iche|avalanche|creche|douche|mo?ustache)s$/i, '$1'],//headaches, not beaches
  [/^(dwar|handkerchie|hoo|scar|whar)ves$/i, '$1f'],
  [/(antenn|formul|nebul|vertebr|vit)ae$/i, '$1a'],
  [/(octop|vir|radi|nucle|fung|cact|stimul)(i)$/i, '$1us'],
  [/(buffal|tomat|tornad)(oes)$/i, '$1o'],

  [/(thes)es$/i, '$1is'],//hypotheses, syntheses
  [/(tz)es$/i, '$1'],//waltzes, blitzes
  [/(ious)es$/i, '$1'],//geniouses
  [/(ause|ease|eese|ouse|ose|..ase)s$/i, '$1'],//causes, diseases, cheeses, houses, roses
  [/(..[aeiu]s)es$/i, '$1'],
  [/(vert|ind|cort)(ices)$/i, '$1ex'],
  [/(matr|append)(ices)$/i, '$1ix'],
  [/^(can|ob|tipt|[fhtw])oes$/i, '$1oe'],//toes, canoes
  [/([xo]|ch|ss|sh)es$/i, '$1'],
  [/men$/i, 'man'],
  [/(n)ews$/i, '$1ews'],
  [/([ti])a$/i, '$1um'],
  [/([^aeiouy]|qu)ies$/i, '$1y'],
  [/(s)eries$/i, '$1eries'],
  [/(m)ovies$/i, '$1ovie'],
  [/(cris|ax|test)es$/i, '$1is'],
  [/(alias|status)es$/i, '$1'],
  [/(ss)$/i, '$1'],
  [/(ic)s$/i, '$1'],
  [/s$/i, ''],
]
