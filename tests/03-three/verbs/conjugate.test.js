import test from 'tape'
import nlp from '../lib.js'
const here = '[three/verbs/conjugate] '

const arr = [
  {
    Infinitive: 'kidnap',
    PresentTense: 'kidnaps',
    Gerund: 'kidnapping',
    PastTense: 'kidnapped',
  },
  {
    Infinitive: 'rivet',
    PresentTense: 'rivets',
    Gerund: 'riveting',
    PastTense: 'riveted',
  },
  {
    Infinitive: 'pivot',
    PresentTense: 'pivots',
    Gerund: 'pivoting',
    PastTense: 'pivoted',
  },
  {
    Infinitive: 'outfit',
    PresentTense: 'outfits',
    Gerund: 'outfitting',
    PastTense: 'outfitted',
  },
  {
    Infinitive: 'catalog',
    PresentTense: 'catalogs',
    Gerund: 'cataloging',
    PastTense: 'cataloged',
  },
  {
    Infinitive: 'allow',
    PresentTense: 'allows',
    Gerund: 'allowing',
    PastTense: 'allowed',
  },
  {
    Infinitive: 'vow',
    PresentTense: 'vows',
    Gerund: 'vowing',
    PastTense: 'vowed',
  },
  {
    Infinitive: 'grow',
    PresentTense: 'grows',
    Gerund: 'growing',
    PastTense: 'grew',
  },
  {
    Infinitive: 'overthrow',
    PresentTense: 'overthrows',
    Gerund: 'overthrowing',
    PastTense: 'overthrew',
  },
  {
    Infinitive: 'guide',
    PresentTense: 'guides',
    Gerund: 'guiding',
    PastTense: 'guided',
  },
  {
    Infinitive: 'swallow',
    PresentTense: 'swallows',
    Gerund: 'swallowing',
    PastTense: 'swallowed',
  },
  {
    Infinitive: 'convolute',
    PresentTense: 'convolutes',
    Gerund: 'convoluting',
    PastTense: 'convoluted',
  },
  {
    PresentTense: 'presents',
    Gerund: 'presenting',
    PastTense: 'presented',
    Infinitive: 'present',
  },
  {
    PresentTense: 'angulates',
    Gerund: 'angulating',
    PastTense: 'angulated',
    Infinitive: 'angulate',
  },
  {
    PresentTense: 'conjures',
    Gerund: 'conjuring',
    PastTense: 'conjured',
    Infinitive: 'conjure',
  },
  {
    PresentTense: 'denounces',
    Gerund: 'denouncing',
    PastTense: 'denounced',
    Infinitive: 'denounce',
  },
  {
    PresentTense: 'watches',
    Gerund: 'watching',
    PastTense: 'watched',
    Infinitive: 'watch',
  },
  {
    PresentTense: 'tingles',
    Gerund: 'tingling',
    PastTense: 'tingled',
    Infinitive: 'tingle',
  },
  {
    PresentTense: 'mortises',
    Gerund: 'mortising',
    PastTense: 'mortised',
    Infinitive: 'mortise',
  },
  {
    PresentTense: 'disguises',
    Gerund: 'disguising',
    PastTense: 'disguised',
    Infinitive: 'disguise',
  },
  {
    Infinitive: 'effect',
    Gerund: 'effecting',
    PastTense: 'effected',
    PresentTense: 'effects',
  },
  {
    Infinitive: 'want',
    Gerund: 'wanting',
    PastTense: 'wanted',
    PresentTense: 'wants',
  },
  {
    Infinitive: 'power',
    Gerund: 'powering',
    PastTense: 'powered',
    PresentTense: 'powers',
  },
  {
    Infinitive: 'overcompensate',
    PresentTense: 'overcompensates',
    PastTense: 'overcompensated',
    Gerund: 'overcompensating',
  },
  {
    Infinitive: 'ice',
    PresentTense: 'ices',
    PastTense: 'iced',
    Gerund: 'icing',
  },
  {
    Infinitive: 'buy',
    PresentTense: 'buys',
    PastTense: 'bought',
    Gerund: 'buying',
  },
  {
    Infinitive: 'flower',
    PresentTense: 'flowers',
    PastTense: 'flowered',
    Gerund: 'flowering',
  },
  {
    Infinitive: 'rage',
    PresentTense: 'rages',
    PastTense: 'raged',
    Gerund: 'raging',
  },
  {
    Infinitive: 'drive',
    PresentTense: 'drives',
    PastTense: 'drove',
    Gerund: 'driving',
  },
  {
    Infinitive: 'foul',
    PresentTense: 'fouls',
    PastTense: 'fouled',
    Gerund: 'fouling',
  },
  {
    Infinitive: 'overthrow',
    PresentTense: 'overthrows',
    Gerund: 'overthrowing',
    PastTense: 'overthrew',
  },
  {
    Infinitive: 'aim',
    PresentTense: 'aims',
    PastTense: 'aimed',
    Gerund: 'aiming',
  },
  {
    PresentTense: 'unifies',
    Gerund: 'unifying',
    PastTense: 'unified',
    Infinitive: 'unify',
  },
  // {
  //   PresentTense: 'addresses',
  //   Gerund: 'addressing',
  //   PastTense: 'addressed',
  //   Infinitive: 'address',
  // },
  {
    Infinitive: 'bumble',
    PresentTense: 'bumbles',
    PastTense: 'bumbled',
    Gerund: 'bumbling',
  },
  {
    Infinitive: 'snipe',
    PresentTense: 'snipes',
    PastTense: 'sniped',
    Gerund: 'sniping',
  },
  {
    PresentTense: 'relishes',
    Gerund: 'relishing',
    PastTense: 'relished',
    Infinitive: 'relish',
  },
  {
    Infinitive: 'lengthen',
    Gerund: 'lengthening',
    PastTense: 'lengthened',
    PresentTense: 'lengthens',
  },
  {
    Infinitive: 'farm',
    PresentTense: 'farms',
    PastTense: 'farmed',
    Gerund: 'farming',
  },
  {
    Infinitive: 'develop',
    PresentTense: 'develops',
    PastTense: 'developed',
    Gerund: 'developing',
  },
  {
    Infinitive: 'study',
    PresentTense: 'studies',
    PastTense: 'studied',
    Gerund: 'studying',
  },
  {
    Infinitive: 'criticise',
    PresentTense: 'criticises',
    PastTense: 'criticised',
    Gerund: 'criticising',
  },
  {
    Infinitive: 'speak',
    PresentTense: 'speaks',
    PastTense: 'spoke',
    Gerund: 'speaking',
  },
  {
    Infinitive: 'fuzz',
    PresentTense: 'fuzzes',
    PastTense: 'fuzzed',
    Gerund: 'fuzzing',
  },
  {
    Infinitive: 'invest',
    PresentTense: 'invests',
    PastTense: 'invested',
    Gerund: 'investing',
  },
  {
    Infinitive: 'shed',
    PresentTense: 'sheds',
    PastTense: 'shed',
    Gerund: 'shedding',
  },
  {
    Infinitive: 'ace',
    PresentTense: 'aces',
    PastTense: 'aced',
    Gerund: 'acing',
  },
  {
    Infinitive: 'egg',
    PresentTense: 'eggs',
    PastTense: 'egged',
    Gerund: 'egging',
  },
  {
    Infinitive: 'sit in',
    PresentTense: 'sits in',
    PastTense: 'sat in',
    Gerund: 'sitting in',
  },
  {
    Infinitive: 'walk',
    PresentTense: 'walks',
    PastTense: 'walked',
    Gerund: 'walking',
  },
  {
    Infinitive: 'jump',
    PresentTense: 'jumps',
    PastTense: 'jumped',
    Gerund: 'jumping',
  },
  {
    Infinitive: 'laugh',
    PresentTense: 'laughs',
    PastTense: 'laughed',
    Gerund: 'laughing',
  },
  {
    Infinitive: 'listen',
    PresentTense: 'listens',
    PastTense: 'listened',
    Gerund: 'listening',
  },
  {
    Infinitive: 'hope',
    PresentTense: 'hopes',
    PastTense: 'hoped',
    Gerund: 'hoping',
  },
  {
    Infinitive: 'bake',
    PresentTense: 'bakes',
    PastTense: 'baked',
    Gerund: 'baking',
  },
  {
    Infinitive: 'smile',
    PresentTense: 'smiles',
    PastTense: 'smiled',
    Gerund: 'smiling',
  },
  {
    Infinitive: 'dance',
    PresentTense: 'dances',
    PastTense: 'danced',
    Gerund: 'dancing',
  },
  {
    Infinitive: 'carry',
    PresentTense: 'carries',
    PastTense: 'carried',
    Gerund: 'carrying',
  },
  {
    Infinitive: 'try',
    PresentTense: 'tries',
    PastTense: 'tried',
    Gerund: 'trying',
  },
  {
    Infinitive: 'worry',
    PresentTense: 'worries',
    PastTense: 'worried',
    Gerund: 'worrying',
  },
  {
    Infinitive: 'hurry',
    PresentTense: 'hurries',
    PastTense: 'hurried',
    Gerund: 'hurrying',
  },
  {
    Infinitive: 'play',
    PresentTense: 'plays',
    PastTense: 'played',
    Gerund: 'playing',
  },
  {
    Infinitive: 'enjoy',
    PresentTense: 'enjoys',
    PastTense: 'enjoyed',
    Gerund: 'enjoying',
  },
  {
    Infinitive: 'obey',
    PresentTense: 'obeys',
    PastTense: 'obeyed',
    Gerund: 'obeying',
  },
  {
    Infinitive: 'wash',
    PresentTense: 'washes',
    PastTense: 'washed',
    Gerund: 'washing',
  },
  {
    Infinitive: 'kiss',
    PresentTense: 'kisses',
    PastTense: 'kissed',
    Gerund: 'kissing',
  },
  {
    Infinitive: 'fix',
    PresentTense: 'fixes',
    PastTense: 'fixed',
    Gerund: 'fixing',
  },
  {
    Infinitive: 'stop',
    PresentTense: 'stops',
    PastTense: 'stopped',
    Gerund: 'stopping',
  },
  {
    Infinitive: 'plan',
    PresentTense: 'plans',
    PastTense: 'planned',
    Gerund: 'planning',
  },
  {
    Infinitive: 'rub',
    PresentTense: 'rubs',
    PastTense: 'rubbed',
    Gerund: 'rubbing',
  },
  {
    Infinitive: 'admit',
    PresentTense: 'admits',
    PastTense: 'admitted',
    Gerund: 'admitting',
  },
  {
    Infinitive: 'prefer',
    PresentTense: 'prefers',
    PastTense: 'preferred',
    Gerund: 'preferring',
  },
  {
    Infinitive: 'go',
    PresentTense: 'goes',
    PastTense: 'went',
    Gerund: 'going',
  },
  {
    Infinitive: 'eat',
    PresentTense: 'eats',
    PastTense: 'ate',
    Gerund: 'eating',
  },
  {
    Infinitive: 'write',
    PresentTense: 'writes',
    PastTense: 'wrote',
    Gerund: 'writing',
  },
  {
    Infinitive: 'bring',
    PresentTense: 'brings',
    PastTense: 'brought',
    Gerund: 'bringing',
  },
  {
    Infinitive: 'catch',
    PresentTense: 'catches',
    PastTense: 'caught',
    Gerund: 'catching',
  },
  {
    Infinitive: 'choose',
    PresentTense: 'chooses',
    PastTense: 'chose',
    Gerund: 'choosing',
  },
  {
    Infinitive: 'teach',
    PresentTense: 'teaches',
    PastTense: 'taught',
    Gerund: 'teaching',
  },
  {
    Infinitive: 'run',
    PresentTense: 'runs',
    PastTense: 'ran',
    Gerund: 'running',
  },
  {
    Infinitive: 'swim',
    PresentTense: 'swims',
    PastTense: 'swam',
    Gerund: 'swimming',
  },
  {
    Infinitive: 'begin',
    PresentTense: 'begins',
    PastTense: 'began',
    Gerund: 'beginning',
  },
  {
    Infinitive: 'forget',
    PresentTense: 'forgets',
    PastTense: 'forgot',
    Gerund: 'forgetting',
  },
  {
    Infinitive: 'take',
    PresentTense: 'takes',
    PastTense: 'took',
    Gerund: 'taking',
  },
  {
    Infinitive: 'give',
    PresentTense: 'gives',
    PastTense: 'gave',
    Gerund: 'giving',
  },
  {
    Infinitive: 'feel',
    PresentTense: 'feels',
    PastTense: 'felt',
    Gerund: 'feeling',
  },
  {
    Infinitive: 'sleep',
    PresentTense: 'sleeps',
    PastTense: 'slept',
    Gerund: 'sleeping',
  },
  {
    Infinitive: 'cut',
    PresentTense: 'cuts',
    PastTense: 'cut',
    Gerund: 'cutting',
  },
  {
    Infinitive: 'put',
    PresentTense: 'puts',
    PastTense: 'put',
    Gerund: 'putting',
  },
  {
    Infinitive: 'read',
    PresentTense: 'reads',
    PastTense: 'read',
    Gerund: 'reading',
  },
  {
    Infinitive: 'take off',
    PresentTense: 'takes off',
    PastTense: 'took off',
    Gerund: 'taking off',
    Participle: 'taken off',
  },
  {
    Infinitive: 'give up',
    PresentTense: 'gives up',
    PastTense: 'gave up',
    Gerund: 'giving up',
    Participle: 'given up',
  },
  {
    Infinitive: 'bring back',
    PresentTense: 'brings back',
    PastTense: 'brought back',
    Gerund: 'bringing back',
  },
  {
    Infinitive: 'carry on',
    PresentTense: 'carries on',
    PastTense: 'carried on',
    Gerund: 'carrying on',
  },
  {
    Infinitive: 'open',
    PresentTense: 'opens',
    PastTense: 'opened',
    Gerund: 'opening',
  },
  {
    Infinitive: 'visit',
    PresentTense: 'visits',
    PastTense: 'visited',
    Gerund: 'visiting',
  },
  {
    Infinitive: 'offer',
    PresentTense: 'offers',
    PastTense: 'offered',
    Gerund: 'offering',
  },
  {
    Infinitive: 'repair',
    PresentTense: 'repairs',
    PastTense: 'repaired',
    Gerund: 'repairing',
  },
  {
    Infinitive: 'close',
    PresentTense: 'closes',
    PastTense: 'closed',
    Gerund: 'closing',
  },
  {
    Infinitive: 'save',
    PresentTense: 'saves',
    PastTense: 'saved',
    Gerund: 'saving',
  },
  {
    Infinitive: 'agree',
    PresentTense: 'agrees',
    PastTense: 'agreed',
    Gerund: 'agreeing',
  },
  {
    Infinitive: 'dye',
    PresentTense: 'dyes',
    PastTense: 'dyed',
    Gerund: 'dyeing',
  },
  {
    Infinitive: 'copy',
    PresentTense: 'copies',
    PastTense: 'copied',
    Gerund: 'copying',
  },
  {
    Infinitive: 'reply',
    PresentTense: 'replies',
    PastTense: 'replied',
    Gerund: 'replying',
  },
  {
    Infinitive: 'deny',
    PresentTense: 'denies',
    PastTense: 'denied',
    Gerund: 'denying',
  },
  {
    Infinitive: 'destroy',
    PresentTense: 'destroys',
    PastTense: 'destroyed',
    Gerund: 'destroying',
  },
  {
    Infinitive: 'push',
    PresentTense: 'pushes',
    PastTense: 'pushed',
    Gerund: 'pushing',
  },
  {
    Infinitive: 'mix',
    PresentTense: 'mixes',
    PastTense: 'mixed',
    Gerund: 'mixing',
  },
  {
    Infinitive: 'pass',
    PresentTense: 'passes',
    PastTense: 'passed',
    Gerund: 'passing',
  },
  {
    Infinitive: 'reach',
    PresentTense: 'reaches',
    PastTense: 'reached',
    Gerund: 'reaching',
  },
  {
    Infinitive: 'clap',
    PresentTense: 'claps',
    PastTense: 'clapped',
    Gerund: 'clapping',
  },
  {
    Infinitive: 'drag',
    PresentTense: 'drags',
    PastTense: 'dragged',
    Gerund: 'dragging',
  },
  {
    Infinitive: 'commit',
    PresentTense: 'commits',
    PastTense: 'committed',
    Gerund: 'committing',
  },
  {
    Infinitive: 'occur',
    PresentTense: 'occurs',
    PastTense: 'occurred',
    Gerund: 'occurring',
  },
  {
    Infinitive: 'break',
    PresentTense: 'breaks',
    PastTense: 'broke',
    Gerund: 'breaking',
    Participle: 'broken',
  },
  {
    Infinitive: 'steal',
    PresentTense: 'steals',
    PastTense: 'stole',
    Gerund: 'stealing',
    Participle: 'stolen',
  },
  {
    Infinitive: 'freeze',
    PresentTense: 'freezes',
    PastTense: 'froze',
    Gerund: 'freezing',
    Participle: 'frozen',
  },
  {
    Infinitive: 'ride',
    PresentTense: 'rides',
    PastTense: 'rode',
    Gerund: 'riding',
    Participle: 'ridden',
  },
  {
    Infinitive: 'rise',
    PresentTense: 'rises',
    PastTense: 'rose',
    Gerund: 'rising',
    Participle: 'risen',
  },
  {
    Infinitive: 'fall',
    PresentTense: 'falls',
    PastTense: 'fell',
    Gerund: 'falling',
    Participle: 'fallen',
  },
  {
    Infinitive: 'draw',
    PresentTense: 'draws',
    PastTense: 'drew',
    Gerund: 'drawing',
    Participle: 'drawn',
  },
  {
    Infinitive: 'throw',
    PresentTense: 'throws',
    PastTense: 'threw',
    Gerund: 'throwing',
    Participle: 'thrown',
  },
  {
    Infinitive: 'fly',
    PresentTense: 'flies',
    PastTense: 'flew',
    Gerund: 'flying',
    Participle: 'flown',
  },
  {
    Infinitive: 'know',
    PresentTense: 'knows',
    PastTense: 'knew',
    Gerund: 'knowing',
    Participle: 'known',
  },
  {
    Infinitive: 'keep',
    PresentTense: 'keeps',
    PastTense: 'kept',
    Gerund: 'keeping',
  },
  {
    Infinitive: 'leave',
    PresentTense: 'leaves',
    PastTense: 'left',
    Gerund: 'leaving',
  },
  {
    Infinitive: 'build',
    PresentTense: 'builds',
    PastTense: 'built',
    Gerund: 'building',
  },
  {
    Infinitive: 'send',
    PresentTense: 'sends',
    PastTense: 'sent',
    Gerund: 'sending',
  },
  {
    Infinitive: 'sell',
    PresentTense: 'sells',
    PastTense: 'sold',
    Gerund: 'selling',
  },
  {
    Infinitive: 'hit',
    PresentTense: 'hits',
    PastTense: 'hit',
    Gerund: 'hitting',
  },
  {
    Infinitive: 'shut',
    PresentTense: 'shuts',
    PastTense: 'shut',
    Gerund: 'shutting',
  },
  {
    Infinitive: 'break down',
    PresentTense: 'breaks down',
    PastTense: 'broke down',
    Gerund: 'breaking down',
  },
  {
    Infinitive: 'throw away',
    PresentTense: 'throws away',
    PastTense: 'threw away',
    Gerund: 'throwing away',
  },
  {
    Infinitive: 'keep up',
    PresentTense: 'keeps up',
    PastTense: 'kept up',
    Gerund: 'keeping up',
  },
  {
    Infinitive: 'budget',
    PresentTense: 'budgets',
    PastTense: 'budgeted',
    Gerund: 'budgeting',
  },
  {
    Infinitive: 'string',
    PresentTense: 'strings',
    PastTense: 'strung',
    Gerund: 'stringing',
  },
  {
    Infinitive: 'summarise',
    PresentTense: 'summarises',
    PastTense: 'summarised',
    Gerund: 'summarising',
  },
  {
    Infinitive: 'quiz',
    PresentTense: 'quizzes',
    PastTense: 'quizzed',
    Gerund: 'quizzing',
  },
  {
    Infinitive: 'overhear',
    PresentTense: 'overhears',
    PastTense: 'overheard',
    Gerund: 'overhearing',
  },
  {
    Infinitive: 'condone',
    PresentTense: 'condones',
    PastTense: 'condoned',
    Gerund: 'condoning',
  },
  {
    Infinitive: 'panic',
    PresentTense: 'panics',
    PastTense: 'panicked',
    Gerund: 'panicking',
  },
  {
    Infinitive: 'rhyme',
    PresentTense: 'rhymes',
    PastTense: 'rhymed',
    Gerund: 'rhyming',
  },
  {
    Infinitive: 'bang',
    PresentTense: 'bangs',
    PastTense: 'banged',
    Gerund: 'banging',
  },
  {
    Infinitive: 'wake',
    PresentTense: 'wakes',
    PastTense: 'woke',
    Gerund: 'waking',
  },
  {
    Infinitive: 'misspell',
    PresentTense: 'misspells',
    PastTense: 'misspelled',
    Gerund: 'misspelling',
  },
  {
    Infinitive: 'sip',
    PresentTense: 'sips',
    PastTense: 'sipped',
    Gerund: 'sipping',
  },
  {
    Infinitive: 'pet',
    PresentTense: 'pets',
    PastTense: 'petted',
    Gerund: 'petting',
  },
  {
    Infinitive: 'trek',
    PresentTense: 'treks',
    PastTense: 'trekked',
    Gerund: 'trekking',
  },
  {
    Infinitive: 'gut',
    PresentTense: 'guts',
    PastTense: 'gutted',
    Gerund: 'gutting',
  },
  {
    Infinitive: 'demean',
    PresentTense: 'demeans',
    PastTense: 'demeaned',
    Gerund: 'demeaning',
  },
  {
    Infinitive: 'accost',
    PresentTense: 'accosts',
    PastTense: 'accosted',
    Gerund: 'accosting',
  },
  {
    Infinitive: 'mishear',
    PresentTense: 'mishears',
    PastTense: 'misheard',
    Gerund: 'mishearing',
  },
  {
    Infinitive: 'mislay',
    PresentTense: 'mislays',
    PastTense: 'mislaid',
    Gerund: 'mislaying',
  },
  {
    Infinitive: 'tread',
    PresentTense: 'treads',
    PastTense: 'trod',
    Gerund: 'treading',
  },
  {
    Infinitive: 'wet',
    PresentTense: 'wets',
    PastTense: 'wet',
    Gerund: 'wetting',
  },
  {
    Infinitive: 'abet',
    PresentTense: 'abets',
    PastTense: 'abetted',
    Gerund: 'abetting',
  },
  {
    Infinitive: 'abhor',
    PresentTense: 'abhors',
    PastTense: 'abhorred',
    Gerund: 'abhorring',
  },
  {
    Infinitive: 'outwit',
    PresentTense: 'outwits',
    PastTense: 'outwitted',
    Gerund: 'outwitting',
  },
  {
    Infinitive: 'strut',
    PresentTense: 'struts',
    PastTense: 'strutted',
    Gerund: 'strutting',
  },
  {
    Infinitive: 'jut',
    PresentTense: 'juts',
    PastTense: 'jutted',
    Gerund: 'jutting',
  },
  {
    Infinitive: 'overspend',
    PresentTense: 'overspends',
    PastTense: 'overspent',
    Gerund: 'overspending',
  }
]
test('gerund spelling:', function (t) {
  const cases = [
    ['frolic', 'frolicking'],
    ['retrofit', 'retrofitting'],
  ]
  cases.forEach(([inf, gerund]) => {
    const found = nlp(inf).tag('Infinitive').verbs().conjugate()[0] || {}
    t.equal(found.Gerund, gerund, here + inf)
  })
  t.end()
})

test('conjugation:', function (t) {
  const test_conjugation = function (inf, o, form, original) {
    const msg = 'from ' + original + ' to ' + form + ':  [' + o[original] + '] -> [' + inf[form] + ']'
    t.equal(inf[form], o[form], here + msg)
  }

  arr.forEach(function (o) {
    const forms = ['Infinitive', 'PastTense', 'PresentTense']//'Gerund'
    for (let i = 0; i < forms.length; i++) {
      const from = forms[i]
      const doc = nlp(o[from])
      // coerce 'ice', 'left' into verb
      if (!doc.has('#Verb')) {
        doc.tag(from)
      }
      const inf = doc.verbs().conjugate()[0] || {}
      test_conjugation(inf, o, 'Infinitive', from)
      test_conjugation(inf, o, 'PastTense', from)
      test_conjugation(inf, o, 'PresentTense', from)
      test_conjugation(inf, o, 'Gerund', from)
    }
  })
  t.end()
})

// 'programmed' can be from 'programme', too
test('program:', function (t) {
  const doc = nlp('he programs robots')
  doc.verbs().toGerund()
  t.equal(doc.text(), 'he is programming robots', here + 'gerund')
  t.end()
})
