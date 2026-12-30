# Lexicon and word models

Run `pnpm run pack` after changing the data. It regenerates:

- `src/2-two/_built/lexicon.js`: the lexicon, packed with efrt.
- `src/2-two/_built/conjugations.js`: the suffix-thumb transformation models.
- `src/shared/lexicon/_built.js`: the proper nouns, for other languages.

Then run `pnpm test`. Packing validates source data before writing any output;
invalid entries and duplicate words or transformation inputs are errors.

## Lexicon ownership

Each word belongs to one source list in `lexicon/`. Use the appropriate switch
list for ambiguous words; for example, a word that can be a person or a common
noun belongs in `lexicon/switches/person-noun.js`.

Words must be nonempty, lowercase, and trimmed. The source validator rejects
punctuation and reserved characters (`.,0-9;!:|¦-`); efrt's strict validation also
checks that the words can be packed. Special spellings and explicit multi-tag
entries live in `src/2-two/preTagger/model/lexicon/misc.js` instead. Do not repeat
ordinary packed words there: loading the packed data would overwrite them.

Frozen phrases have an additional role: their tags are protected during parsing.
Their canonical definitions live in
`src/2-two/preTagger/model/lexicon/frozenLex.js`:

- `shared` supplies both the frozen and regular lexicons. These phrases can also
  seed plurals or conjugations; do not repeat them in `data/lexicon/` lists.
- The remaining entries supply only the frozen lexicon. Moving one into `shared`
  can introduce new derived forms, so it is a behavior change.

Startup expansion derives plurals, conjugations, comparatives, and superlatives
from selected tags. Phrasal verbs also supply their root verbs and conjugations.
A word matching a suffix heuristic is not necessarily redundant: its explicit
entry may be needed by expansion or by the conjugator's participle checks.

`scripts/pack.js` fixes the existing tag-group order because expansion currently
uses first-generated-form precedence. Preserve that order when changing the
packing format, and compare expanded lexicon values as well as parsed sentences.

## Transformation pairs

Each file in `pairs/` defines one directional mapping. Inputs must be unique;
outputs may repeat (for example, `learned` and `learnt` both map to `learn`).
Empty pairs and reserved suffix-thumb characters (`~|:,{}0-9`) are rejected.

The first form listed for a root is the one `conjugate()` generates, so order
matters when a root has two spellings of a form:

- American spelling comes first: `traveled` before `travelled`, `labeling`
  before `labelling`. Both spellings are parsed.
- `enrolled`, `fulfilling`, `instilled`, and `distilled` recover the single-l
  roots `enrol`, `fulfil`, `instil`, and `distil`. The suffix rules handle the
  double-l spellings, but not the other way around, so these roots stay British.
- `witty` derives `wit`; `wittiness` is not a competing row.

`Plural.js` (plural → singular) and `Adverb.js` (adverb → adjective) replace the
old regex rules and hand-written tables, so they also carry the regular patterns:

- Every suffix family lists several real words (`wolves`, `shelves`, `halves`),
  or the learner picks the wrong rule for words it has not seen.
- An invariant noun is paired with itself only when it needs to be (`series`,
  which would otherwise lose its -s); nouns in `lexicon/nouns/uncountables.js`
  are handled before the model. Each invariant gets a few regular neighbours
  (`beers`/`beer` beside `deer`), or its shape spreads to unseen words.
- An adjective that already ends in -ly is its own adverb; that one check lives
  in `toAdverb.js`, because the model cannot learn a rule that changes nothing.

The learner previously kept the first row for a repeated input. Do not express
alternatives with duplicate inputs: choose and document a canonical mapping.
