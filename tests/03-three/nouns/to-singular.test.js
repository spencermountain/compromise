import test from 'tape'
import nlp from '../lib.js'
const here = '[three/nouns/to-singular] '

test('toSingular:', function (t) {
  const arr = [
    // ["Joneses", "Jones"],
    ['miniseries', 'miniseries'],
    ['subspecies', 'subspecies'],
    ['miseries', 'misery'],
    ['brownies', 'brownie'],
    ['smoothies', 'smoothie'],
    ['prairies', 'prairie'],
    ['neckties', 'necktie'],
    ['horseshoes', 'horseshoe'],
    ['emphases', 'emphasis'],

    ['agents', 'agent'],
    ['aircraft', 'aircraft'],
    ['airports', 'airport'],
    ['analyses', 'analysis'],
    ['anchors', 'anchor'],
    ['anchovies', 'anchovy'],
    ['apples', 'apple'],
    ['apricots', 'apricot'],
    ['bags', 'bag'],
    ['balls', 'ball'],
    ['bananas', 'banana'],
    ['barracks', 'barracks'],
    ['bases', 'base'],
    ['bass', 'bass'],
    ['bats', 'bat'],
    ['bears', 'bear'],
    ['beds', 'bed'],
    ['bells', 'bell'],
    ['bicycles', 'bicycle'],
    ['bison', 'bison'],
    ['blankets', 'blanket'],
    ['blocks', 'block'],
    ['boats', 'boat'],
    ['bonuses', 'bonus'],
    ['books', 'book'],
    ['bottles', 'bottle'],
    ['bricks', 'brick'],
    ['brooms', 'broom'],
    ['bubbles', 'bubble'],
    ['bunnies', 'bunny'],
    ['buses', 'bus'],
    ['butterflies', 'butterfly'],
    ['buttons', 'button'],
    ['cacti', 'cactus'],
    ['cakes', 'cake'],
    ['calves', 'calf'],
    ['campuses', 'campus'],
    ['candles', 'candle'],
    ['capes', 'cape'],
    ['carrots', 'carrot'],
    ['cars', 'car'],
    ['cases', 'case'],
    ['cats', 'cat'],
    ['causes', 'cause'],
    ['chairs', 'chair'],
    ['cheese', 'cheese'],
    ['cheetahs', 'cheetah'],
    ['chickens', 'chicken'],
    ['children', 'child'],
    ['clauses', 'clause'],
    ['clocks', 'clock'],
    ['clouds', 'cloud'],
    ['cookies', 'cookie'],
    ['cords', 'cord'],
    ['cowboys', 'cowboy'],
    ['cows', 'cow'],
    ['crabs', 'crab'],
    ['crayons', 'crayon'],
    ['crises', 'crisis'],
    ['cupcakes', 'cupcake'],
    ['decreases', 'decrease'],
    ['deer', 'deer'],
    ['desks', 'desk'],
    ['dinosaurs', 'dinosaur'],
    ['diseases', 'disease'],
    ['dogs', 'dog'],
    ['donuts', 'donut'],
    ['doorways', 'doorway'],
    ['ducks', 'duck'],
    ['eagles', 'eagle'],
    ['embryos', 'embryo'],
    ['eyebrows', 'eyebrow'],
    ['fans', 'fan'],
    ['fences', 'fence'],
    ['fishes', 'fish'],
    ['fountains', 'fountain'],
    ['fowl', 'fowl'],
    ['foxes', 'fox'],
    ['frames', 'frame'],
    ['frescos', 'fresco'],
    ['fungi', 'fungus'],
    ['geese', 'goose'],
    ['ghettos', 'ghetto'],
    ['glasses', 'glass'],
    ['gloves', 'glove'],
    ['grapes', 'grape'],
    ['groceries', 'grocery'],
    ['guns', 'gun'],
    ['halos', 'halo'],
    ['hammers', 'hammer'],
    ['hens', 'hen'],
    ['hippos', 'hippo'],
    ['his excuses', 'his excuse'],
    ['hooves', 'hoof'],
    ['houses', 'house'],
    ['increases', 'increase'],
    ['jackets', 'jacket'],
    ['kangaroos', 'kangaroo'],
    ['keys', 'key'],
    ['kilos', 'kilo'],
    ['kimonos', 'kimono'],
    ['kites', 'kite'],
    ['kittens', 'kitten'],
    ['knives', 'knife'],
    ['laptops', 'laptop'],
    ['lice', 'louse'],
    ['lizards', 'lizard'],
    ['loaves', 'loaf'],
    ['locks', 'lock'],
    ['logos', 'logo'],
    ['lollipops', 'lollipop'],
    ['mangos', 'mango'],
    ['mannequins', 'mannequin'],
    ['masks', 'mask'],
    ['mementos', 'memento'],
    ['memos', 'memo'],
    ['men', 'man'],
    ['mice', 'mouse'],
    ['mirrors', 'mirror'],
    ['monitors', 'monitor'],
    ['monkeys', 'monkey'],
    ['mottos', 'motto'],
    ['mountains', 'mountain'],
    ['mugs', 'mug'],
    ['music', 'music'],
    ['needles', 'needle'],
    ['nerds', 'nerd'],
    ['nuclei', 'nucleus'],
    ['oafs', 'oaf'],
    ['oceans', 'ocean'],
    ['olives', 'olive'],
    ['oranges', 'orange'],
    ['owls', 'owl'],
    ['paintings', 'painting'],
    ['parentheses', 'parenthesis'],
    ['pearls', 'pearl'],
    ['penguins', 'penguin'],
    ['pens', 'pen'],
    ['people', 'person'],
    ['phenomena', 'phenomenon'],
    ['photos', 'photo'],
    ['phrases', 'phrase'],
    ['pianos', 'piano'],
    ['pies', 'pie'],
    ['pigs', 'pig'],
    ['pillars', 'pillar'],
    ['pillows', 'pillow'],
    ['pimentos', 'pimento'],
    ['plants', 'plant'],
    ['plates', 'plate'],
    ['pleases', 'please'],
    ['ponchos', 'poncho'],
    ['posters', 'poster'],
    ['prognoses', 'prognosis'],
    ['psychoses', 'psychosis'],
    ['pros', 'pro'],
    ['puzzles', 'puzzle'],
    ['quintuplets', 'quintuplet'],
    ['rabbits', 'rabbit'],
    ['reeds', 'reed'],
    ['releases', 'release'],
    ['rivers', 'river'],
    ['robots', 'robot'],
    ['rocks', 'rock'],
    ['roofs', 'roof'],
    ['roses', 'rose'],
    ['symbioses', 'symbiosis'],
    ['osmoses', 'osmosis'],
    ['metamorphoses', 'metamorphosis'],
    ['apotheoses', 'apotheosis'],
    ['tuberculoses', 'tuberculosis'],
    ['scolioses', 'scoliosis'],
    ['scarves', 'scarf'],
    ['seeds', 'seed'],
    ['sharks', 'shark'],
    ['sheep', 'sheep'],
    ['shoes', 'shoe'],
    ['snails', 'snail'],
    ['sofas', 'sofa'],
    ['sombreros', 'sombrero'],
    ['spiders', 'spider'],
    ['spoons', 'spoon'],
    ['spouses', 'spouse'],
    ['stairs', 'stair'],
    ['sticks', 'stick'],
    ['surpluses', 'surplus'],
    ['swords', 'sword'],
    ['syllabi', 'syllabus'],
    ['synopses', 'synopsis'],
    ['tables', 'table'],
    ['tacos', 'taco'],
    ['teapots', 'teapot'],
    ['teeth', 'tooth'],
    ['tents', 'tent'],
    ['the focuses', 'the focus'],
    ['the geniouses', 'the genious'],
    ['theses', 'thesis'],
    ['tigers', 'tiger'],
    ['tomatoes', 'tomato'],
    ['tornados', 'tornado'],
    ['torsos', 'torso'],
    ['tosses', 'toss'],
    ['toys', 'toy'],
    ['trees', 'tree'],
    ['tuxedos', 'tuxedo'],
    ['uses', 'use'],
    ['viruses', 'virus'],
    ['walruses', 'walrus'],
    ['whales', 'whale'],
    ['wishes', 'wish'],
    ['wives', 'wife'],
    ['wolves', 'wolf'],
    ['women', 'woman'],
    ['worrywarts', 'worrywart'],
    ['xylophones', 'xylophone'],
    ['zebras', 'zebra'],
    [`ireland potatoes`, 'ireland potato'],
    [`irish potatoes`, 'irish potato'],
    [`john's potatoes`, `john's potato`],
    ['toes', 'toe'],
    ['canoes', 'canoe'],
    ['foes', 'foe'],
    ['oboes', 'oboe'],
    ['lies', 'lie'],
    ['ties', 'tie'],
    ['lives', 'life'],
    ['hypotheses', 'hypothesis'],
    ['syntheses', 'synthesis'],
    ['waltzes', 'waltz'],
    ['blitzes', 'blitz'],
    ['lenses', 'lens'],
    ['atlases', 'atlas'],
    ['canvases', 'canvas'],
    ['aliases', 'alias'],
    ['irises', 'iris'],
    ['oases', 'oasis'],
    ['bacteria', 'bacterium'],
    ['strata', 'stratum'],
    ['errata', 'erratum'],
    ['symposia', 'symposium'],
    ['millennia', 'millennium'],
    ['aquaria', 'aquarium'],
    ['planetaria', 'planetarium'],
    ['honoraria', 'honorarium'],
    ['ultimata', 'ultimatum'],
    ['desiderata', 'desideratum'],
    ['buzzes', 'buzz'],
    ['fezzes', 'fez'],
    // ['Isley Brothers members', 'Isley Brothers member'],
    // ['mayors of chicago', 'mayor of chicago'],
    //test that sungular.singularize()==singular..
  ]
  arr.forEach(function (a) {
    let doc = nlp(a[0])
    doc.tag('Noun').compute('chunks')
    let str = doc.nouns().toSingular().text()
    t.equal(str, a[1], here + '[toSingular] ' + a[0])

    doc = nlp(a[1])
    doc.tag('Noun').compute('chunks')
    str = doc.nouns().toPlural().text()
    t.equal(str, a[0], here + '[toPlural] ' + a[0])

    // doc = nlp(a[0])
    // doc.tag('Noun').compute('chunks')
    // str = doc.nouns().toPlural().text()
    // t.equal(str, a[0], here + '[stay-plural] ' + a[0])

  })
  t.end()
})

test('toSingular - longer:', function (t) {
  const arr = [
    [`my fingers looked green afterwards`, `my finger looked green afterwards`],
    [`other person`, 'other person'],
    [`other people`, 'other person'],
    [`he cut two cheeses`, 'he cut two cheese'],
    [`she stubbed her toes`, 'she stubbed her toe'],
    // [`other people's kids`, 'other person\'s kid'],
    // [`the women's room`, 'the women\'s room'],
  ]
  arr.forEach(function (a) {
    const doc = nlp(a[0])
    doc.compute('chunks')
    doc.nouns().toSingular()
    t.equal(doc.text(), a[1], here + '[longer] ' + a[0])
  })
  t.end()
})
test('toSingular - keeps case:', function (t) {
  const arr = [
    [`Those are Great Danes`, `Those are Great Dane`],
    [`The Children played`, `The Child played`],
    [`I saw Mice`, `I saw Mouse`],
    [`I saw MICE`, `I saw a MOUSE`],
  ]
  arr.forEach(function (a) {
    const doc = nlp(a[0])
    doc.nouns().toSingular()
    t.equal(doc.text(), a[1], here + '[case] ' + a[0])
  })
  t.end()
})

test('toSingular - adds an article:', function (t) {
  const arr = [
    // bare plurals get one
    [`She sells seashells by the seashore.`, `She sells a seashell by the seashore.`],
    [`he likes big red apples`, `he likes a big red apple`],
    [`she ate oranges`, `she ate an orange`],
    [`we waited for hours`, `we waited for an hour`],
    [`they wore uniforms`, `they wore a uniform`],
    // before any adjectives
    [`she met honest men`, `she met an honest man`],
    [`he has really old cars`, `he has a really old car`],
    // at the start of a sentence
    [`Seashells wash up here`, `A seashell washes up here`],
    // a proper noun doesn't take one
    [`he likes Toronto restaurants`, `he likes a Toronto restaurant`],
    [`he hired FBI agents`, `he hired an FBI agent`],
    [`she met NASA officials`, `she met a NASA official`],
    [`she met Canadians`, `she met Canadian`],
    // these already have one
    [`my old dogs bark`, `my old dog barks`],
    [`the very big dogs ran`, `the very big dog ran`],
    [`the dogs ran`, `the dog ran`],
    [`these dogs bark`, `this dog barks`],
    [`no dogs allowed`, `no dog allowed`],
    [`all dogs bark`, `all dog barks`],
    [`i saw two dogs`, `i saw two dog`],
    // fragments are left alone
    [`seashells`, `seashell`],
  ]
  arr.forEach(function (a) {
    const doc = nlp(a[0])
    doc.nouns().toSingular()
    t.equal(doc.text(), a[1], here + '[article] ' + a[0])
  })
  // opt-out
  const doc = nlp('She sells seashells by the seashore.')
  doc.nouns().toSingular({ agree: false })
  t.equal(doc.text(), 'She sells seashell by the seashore.', here + 'agree:false')
  t.end()
})

// these have another plural, too - 'vortexes'
test('toSingular one-way:', function (t) {
  const arr = [
    ['many biases', 'many bias'],
    ['many vortices', 'many vortex'],
    ['many codices', 'many codex'],
  ]
  arr.forEach(([str, want]) => {
    const doc = nlp(str)
    doc.nouns().toSingular()
    t.equal(doc.text(), want, here + str)
  })
  t.end()
})
