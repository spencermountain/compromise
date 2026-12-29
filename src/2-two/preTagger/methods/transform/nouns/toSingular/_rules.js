// nouns that already end in 'ie'
const ie = 'baddie|beanie|birdie|boogie|bookie|brownie|budgie|collie|coterie|cutie|foodie|freebie|genie|goalie|groupie|hippie|homie|hoodie|hottie|junkie|laddie|lassie|magpie|menagerie|necktie|newbie|nightie|oldie|pixie|potpie|prairie|preemie|quickie|reverie|roadie|rotisserie|selfie|smoothie|softie|sortie|sweetie|talkie|techie|veggie|yuppie'

export default [
  [/((?:^|docu|mini|sub|web)series|species)$/i, '$1'],//miniseries, subspecies
  [new RegExp(`(${ie})s$`, 'i'), '$1'],
  [/^([dlpt])ies$/i, '$1ie'],//lies, ties
  [/([^v])ies$/i, '$1y'],
  [/(chrysal|ib|mant|opol|pelv|pen|portcull|probosc|trell)ises$/i, '$1is'],//metropolises
  [/(ise)s$/i, '$1'],//promises
  [/(crevasse|diocese|^finesse|impasse|masseuse|mousse|posse|psyche|recluse)s$/i, '$1'],
  [/(kn|^l|[^o]l|w)ives$/i, '$1ife'],//lives, knives, wives
  [/^((?:e|(?:our|them|your)?se)l)ves$/i, '$1f'],
  [/((?:ca|ha|she|wo)l|lea|loa|shea|thie)ves$/i, '$1f'],//wolves, bookshelves
  [/((?:^|back|belly|ear|head|heart|stomach|tooth)ache|cache|(?:cl|n|qu)iche|avalanche|creche|douche|mo?ustache)s$/i, '$1'],//headaches, not beaches
  [/^(dwar|handkerchie|hoo|scar|whar)ves$/i, '$1f'],
  [/(antenn|formul|nebul|vertebr|vit)ae$/i, '$1a'],
  [/(octop|vir|radi|nucle|fung|cact|stimul)(i)$/i, '$1us'],
  [/(buffal|tomat|tornad)(oes)$/i, '$1o'],

  [/(emphas|hypnos|thes|psychos|symbios|osmos|metamorphos|apotheos|tuberculos|scolios)es$/i, '$1is'],//hypotheses, psychoses, not roses
  [/(bias)es$/i, '$1'],
  [/(tz)es$/i, '$1'],//waltzes, blitzes
  [/(ious)es$/i, '$1'],//geniouses
  [/(ause|ease|eese|ouse|ose|..ase)s$/i, '$1'],//causes, diseases, cheeses, houses, roses
  [/(..[aeiu]s)es$/i, '$1'],
  [/(ap|cod|cort|ind|vert|vort)(ices)$/i, '$1ex'],
  [/(matr|append)(ices)$/i, '$1ix'],
  [/^(can|ob|tipt|[fhtw])oes$/i, '$1oe'],//toes, canoes
  [/(shoe)s$/i, '$1'],//horseshoes
  [/([xo]|ch|ss|sh)es$/i, '$1'],
  [/men$/i, 'man'],
  [/(n)ews$/i, '$1ews'],
  [/([ti])a$/i, '$1um'],
  [/([^aeiouy]|qu)ies$/i, '$1y'],
  [/(m)ovies$/i, '$1ovie'],
  [/(cris|ax|test)es$/i, '$1is'],
  [/(alias|status)es$/i, '$1'],
  [/(ss)$/i, '$1'],
  [/(ic)s$/i, '$1'],
  [/s$/i, ''],
]
