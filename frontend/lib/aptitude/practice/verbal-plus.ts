// Upgraded Verbal Ability content.
//  1. Synonyms / antonyms / vocabulary-in-context are generated from ONE curated table of antonym pairs, so every distractor has
//     the same part of speech as the answer and never sits in the same "family" (so it can't be a hidden near-synonym).
//  2. One-word substitution uses distractors of the same kind (person / thing / quality).
//  3. New, harder questions for the lessons that matter most in placement tests (all hand-checked).
import { rng, type Level, type Rng } from "./core";

export interface BankQ { level: Level; q: string; o: string[]; e: string } // o[0] is correct

// ───────────────────────── vocabulary table ─────────────────────────
interface Side { words: string[]; gloss: string; sentence?: [string, string] } // sentence: [text, the word used in it]
interface Pair { pos: "adj" | "verb" | "noun"; family: string; tier: 1 | 2 | 3; a: Side; b: Side }

const PAIRS: Pair[] = [
  // ── tier 1 ──
  { pos: "adj", family: "extent", tier: 1, a: { words: ["huge", "enormous", "gigantic", "immense"], gloss: "extremely large", sentence: ["The company moved into an enormous warehouse near the port.", "enormous"] }, b: { words: ["tiny", "miniature", "minuscule", "diminutive"], gloss: "extremely small", sentence: ["She wore a miniature camera pinned to her collar.", "miniature"] } },
  { pos: "adj", family: "speed", tier: 1, a: { words: ["rapid", "swift", "speedy", "brisk"], gloss: "moving or happening fast", sentence: ["The patient made a rapid recovery after the operation.", "rapid"] }, b: { words: ["slow", "sluggish", "unhurried", "leisurely"], gloss: "moving or happening without speed", sentence: ["The sluggish response from customer support frustrated everyone.", "sluggish"] } },
  { pos: "adj", family: "emotion", tier: 1, a: { words: ["joyful", "cheerful", "delighted", "elated"], gloss: "feeling or showing great happiness", sentence: ["The villagers were delighted when the rains finally arrived.", "delighted"] }, b: { words: ["gloomy", "miserable", "sorrowful", "dejected"], gloss: "unhappy and low in spirits", sentence: ["He felt dejected after missing the last train home.", "dejected"] } },
  { pos: "adj", family: "courage", tier: 1, a: { words: ["brave", "courageous", "fearless", "valiant"], gloss: "ready to face danger or pain", sentence: ["The valiant firefighter went back into the burning house.", "valiant"] }, b: { words: ["timid", "cowardly", "fearful", "fainthearted"], gloss: "lacking courage", sentence: ["The timid puppy hid behind the sofa during the storm.", "timid"] } },
  { pos: "adj", family: "age", tier: 1, a: { words: ["ancient", "antique", "age-old", "archaic"], gloss: "belonging to a very distant past", sentence: ["Archaeologists found an ancient coin near the riverbank.", "ancient"] }, b: { words: ["modern", "contemporary", "up-to-date", "current"], gloss: "of the present time; not old-fashioned", sentence: ["The museum displays contemporary art from young painters.", "contemporary"] } },
  { pos: "adj", family: "effort", tier: 1, a: { words: ["diligent", "industrious", "hard-working", "assiduous"], gloss: "showing steady, careful effort", sentence: ["Her diligent preparation over six months paid off.", "diligent"] }, b: { words: ["lazy", "idle", "indolent", "slothful"], gloss: "unwilling to work or make an effort", sentence: ["The indolent clerk left every task for the next day.", "indolent"] } },
  { pos: "adj", family: "extent", tier: 1, a: { words: ["abundant", "plentiful", "ample", "copious"], gloss: "existing in large quantities", sentence: ["The valley is known for its abundant rainfall.", "abundant"] }, b: { words: ["scarce", "meagre", "sparse", "insufficient"], gloss: "not enough; in short supply", sentence: ["Fresh water became scarce during the long drought.", "scarce"] } },
  { pos: "adj", family: "strength", tier: 1, a: { words: ["sturdy", "robust", "durable", "solid"], gloss: "strongly built and not easily broken", sentence: ["He bought a sturdy bag that survived years of travel.", "sturdy"] }, b: { words: ["fragile", "delicate", "brittle", "flimsy"], gloss: "easily broken or damaged", sentence: ["Pack the glassware carefully because it is fragile.", "fragile"] } },
  { pos: "adj", family: "calm", tier: 1, a: { words: ["calm", "serene", "placid", "tranquil"], gloss: "peaceful and untroubled", sentence: ["The lake looked serene in the early morning light.", "serene"] }, b: { words: ["agitated", "restless", "turbulent", "frantic"], gloss: "disturbed, anxious or not calm", sentence: ["The agitated crowd pushed towards the gate.", "agitated"] } },
  { pos: "adj", family: "disposition", tier: 1, a: { words: ["friendly", "amicable", "cordial", "genial"], gloss: "kind, pleasant and welcoming", sentence: ["The two companies reached an amicable settlement.", "amicable"] }, b: { words: ["hostile", "unfriendly", "antagonistic", "belligerent"], gloss: "showing opposition or dislike", sentence: ["The new manager faced a hostile reception from the staff.", "hostile"] } },
  { pos: "adj", family: "disposition", tier: 1, a: { words: ["kind", "benevolent", "compassionate", "charitable"], gloss: "caring and generous towards others", sentence: ["The benevolent trust funds scholarships for poor students.", "benevolent"] }, b: { words: ["cruel", "malevolent", "callous", "heartless"], gloss: "causing pain or showing no concern for others", sentence: ["It was callous to laugh at his misfortune.", "callous"] } },
  { pos: "adj", family: "social", tier: 1, a: { words: ["sociable", "gregarious", "outgoing", "convivial"], gloss: "fond of being with other people", sentence: ["A gregarious host, she knew every guest by name.", "gregarious"] }, b: { words: ["reclusive", "solitary", "withdrawn", "unsociable"], gloss: "avoiding other people", sentence: ["The reclusive author rarely left her cottage.", "reclusive"] } },
  // ── tier 2 ──
  { pos: "adj", family: "openness", tier: 2, a: { words: ["lucid", "clear", "transparent", "explicit"], gloss: "easy to understand", sentence: ["The professor gave a lucid explanation of a difficult theory.", "lucid"] }, b: { words: ["vague", "obscure", "ambiguous", "murky"], gloss: "unclear or open to more than one meaning", sentence: ["The instructions were so ambiguous that everyone read them differently.", "ambiguous"] } },
  { pos: "adj", family: "prudence", tier: 2, a: { words: ["careful", "meticulous", "painstaking", "thorough"], gloss: "showing great attention to detail", sentence: ["The editor's meticulous checking caught every error.", "meticulous"] }, b: { words: ["careless", "negligent", "sloppy", "slapdash"], gloss: "not paying enough attention", sentence: ["Negligent maintenance led to the accident.", "negligent"] } },
  { pos: "adj", family: "money", tier: 2, a: { words: ["generous", "magnanimous", "liberal", "open-handed"], gloss: "willing to give more than is expected", sentence: ["A magnanimous donor paid for the entire hospital wing.", "magnanimous"] }, b: { words: ["stingy", "miserly", "parsimonious", "niggardly"], gloss: "unwilling to spend or give", sentence: ["The miserly landlord refused to repair the roof.", "miserly"] } },
  { pos: "adj", family: "money", tier: 2, a: { words: ["frugal", "thrifty", "economical", "sparing"], gloss: "careful about spending money", sentence: ["Her frugal habits let her save half her salary.", "frugal"] }, b: { words: ["extravagant", "wasteful", "profligate", "spendthrift"], gloss: "spending more than is sensible", sentence: ["The extravagant party cost more than his yearly savings.", "extravagant"] } },
  { pos: "adj", family: "prudence", tier: 2, a: { words: ["wise", "prudent", "sensible", "judicious"], gloss: "showing good judgement", sentence: ["It was prudent to keep some money aside for emergencies.", "prudent"] }, b: { words: ["foolish", "reckless", "rash", "imprudent"], gloss: "acting without thinking about the risks", sentence: ["The reckless driver overtook on a sharp bend.", "reckless"] } },
  { pos: "adj", family: "temper", tier: 2, a: { words: ["stubborn", "obstinate", "headstrong", "unyielding"], gloss: "refusing to change one's mind", sentence: ["The obstinate negotiator refused every compromise.", "obstinate"] }, b: { words: ["flexible", "adaptable", "pliant", "accommodating"], gloss: "willing to change or adjust", sentence: ["Her flexible schedule allowed her to attend the workshop.", "flexible"] } },
  { pos: "adj", family: "money", tier: 2, a: { words: ["wealthy", "affluent", "prosperous", "rich"], gloss: "having a lot of money", sentence: ["The affluent suburb has several private clubs.", "affluent"] }, b: { words: ["poor", "impoverished", "destitute", "needy"], gloss: "having very little money", sentence: ["The charity supports impoverished families in the hills.", "impoverished"] } },
  { pos: "adj", family: "extent", tier: 2, a: { words: ["permanent", "lasting", "enduring", "perpetual"], gloss: "continuing for a very long time or for ever", sentence: ["The scholarship had an enduring effect on her career.", "enduring"] }, b: { words: ["temporary", "fleeting", "ephemeral", "transient"], gloss: "lasting only a short time", sentence: ["Fame can be ephemeral, fading as quickly as it came.", "ephemeral"] } },
  { pos: "adj", family: "speech", tier: 2, a: { words: ["verbose", "wordy", "long-winded", "rambling"], gloss: "using more words than are needed", sentence: ["His verbose report ran to forty pages for a simple finding.", "verbose"] }, b: { words: ["concise", "brief", "terse", "laconic"], gloss: "using few words to say a lot", sentence: ["His laconic reply ended the discussion.", "laconic"] } },
  { pos: "adj", family: "harm", tier: 2, a: { words: ["harmless", "innocuous", "benign", "safe"], gloss: "not able or likely to cause harm", sentence: ["The innocuous remark was taken the wrong way.", "innocuous"] }, b: { words: ["harmful", "noxious", "detrimental", "destructive"], gloss: "causing damage or injury", sentence: ["Excess sugar is detrimental to children's health.", "detrimental"] } },
  { pos: "adj", family: "pragmatism", tier: 2, a: { words: ["practical", "pragmatic", "realistic", "down-to-earth"], gloss: "dealing with things sensibly and in a realistic way", sentence: ["A pragmatic manager, she chose the cheaper plan that actually worked.", "pragmatic"] }, b: { words: ["idealistic", "visionary", "utopian", "unrealistic"], gloss: "guided by lofty hopes rather than realities", sentence: ["Their utopian plan ignored the cost of running the school.", "utopian"] } },
  { pos: "adj", family: "openness", tier: 2, a: { words: ["candid", "frank", "forthright", "outspoken"], gloss: "open and honest in speech", sentence: ["In a candid interview, the minister admitted the mistake.", "candid"] }, b: { words: ["evasive", "secretive", "guarded", "reticent"], gloss: "avoiding giving direct or full information", sentence: ["The witness was evasive about where he had been that night.", "evasive"] } },
  // ── tier 3 ──
  { pos: "verb", family: "making", tier: 3, a: { words: ["begin", "commence", "initiate", "launch"], gloss: "to start", sentence: ["The ceremony will commence at nine sharp.", "commence"] }, b: { words: ["end", "conclude", "terminate", "cease"], gloss: "to stop or finish", sentence: ["The company decided to terminate the contract early.", "terminate"] } },
  { pos: "verb", family: "relief", tier: 3, a: { words: ["lessen", "mitigate", "alleviate", "diminish"], gloss: "to make less severe or smaller", sentence: ["New drainage will alleviate the flooding in the area.", "alleviate"] }, b: { words: ["worsen", "exacerbate", "aggravate", "inflame"], gloss: "to make a bad situation worse", sentence: ["Delaying treatment may exacerbate the illness.", "exacerbate"] } },
  { pos: "verb", family: "approval", tier: 3, a: { words: ["praise", "applaud", "commend", "extol"], gloss: "to express warm approval of", sentence: ["The coach was quick to commend the team's effort.", "commend"] }, b: { words: ["criticise", "condemn", "denounce", "censure"], gloss: "to express strong disapproval of", sentence: ["Leaders were quick to denounce the attack.", "denounce"] } },
  { pos: "verb", family: "assistance", tier: 3, a: { words: ["assist", "aid", "support", "facilitate"], gloss: "to help or make easier", sentence: ["New software will facilitate faster billing.", "facilitate"] }, b: { words: ["hinder", "obstruct", "impede", "thwart"], gloss: "to make progress difficult", sentence: ["Fallen trees will impede the rescue teams.", "impede"] } },
  { pos: "verb", family: "concealment", tier: 3, a: { words: ["conceal", "hide", "camouflage", "shroud"], gloss: "to keep out of sight or knowledge", sentence: ["He tried to conceal his disappointment.", "conceal"] }, b: { words: ["reveal", "disclose", "divulge", "expose"], gloss: "to make something known", sentence: ["The report will disclose all the costs involved.", "disclose"] } },
  { pos: "verb", family: "approval", tier: 3, a: { words: ["agree", "concur", "consent", "assent"], gloss: "to share an opinion or accept a proposal", sentence: ["Most members concur that the plan is sound.", "concur"] }, b: { words: ["disagree", "dissent", "object", "protest"], gloss: "to hold or state a different opinion", sentence: ["Two of the judges chose to dissent from the verdict.", "dissent"] } },
  { pos: "verb", family: "approval", tier: 3, a: { words: ["accept", "welcome", "embrace", "adopt"], gloss: "to receive or take up willingly", sentence: ["The village will embrace the new technology quickly.", "embrace"] }, b: { words: ["reject", "decline", "refuse", "spurn"], gloss: "to refuse to accept", sentence: ["She would spurn every offer of help.", "spurn"] } },
  { pos: "verb", family: "assistance", tier: 3, a: { words: ["strengthen", "reinforce", "fortify", "bolster"], gloss: "to make stronger", sentence: ["Workers will reinforce the old bridge before the monsoon.", "reinforce"] }, b: { words: ["weaken", "undermine", "erode", "sap"], gloss: "to make weaker or less effective", sentence: ["Constant criticism can undermine a child's confidence.", "undermine"] } },
  { pos: "verb", family: "making", tier: 3, a: { words: ["create", "build", "construct", "manufacture"], gloss: "to make or put together", sentence: ["Engineers will construct the new flyover within two years.", "construct"] }, b: { words: ["destroy", "demolish", "ruin", "wreck"], gloss: "to damage so badly that it no longer exists", sentence: ["Workers will demolish the old cinema next month.", "demolish"] } },
  { pos: "noun", family: "rivalry", tier: 3, a: { words: ["enemy", "foe", "adversary", "opponent"], gloss: "a person who is against another", sentence: ["The champion greeted his old adversary before the final.", "adversary"] }, b: { words: ["friend", "ally", "companion", "comrade"], gloss: "a person who supports or stays close to another", sentence: ["A trusted ally stood by him throughout the inquiry.", "ally"] } },
  { pos: "noun", family: "outcome", tier: 3, a: { words: ["victory", "triumph", "win", "conquest"], gloss: "the act or result of winning", sentence: ["The team celebrated its triumph with a parade.", "triumph"] }, b: { words: ["defeat", "loss", "failure", "downfall"], gloss: "the act or result of losing", sentence: ["The narrow defeat taught the players an important lesson.", "defeat"] } },
  { pos: "noun", family: "merit", tier: 3, a: { words: ["advantage", "benefit", "merit", "asset"], gloss: "something helpful or favourable", sentence: ["Knowing two languages is a real asset in this job.", "asset"] }, b: { words: ["drawback", "disadvantage", "handicap", "shortcoming"], gloss: "something that causes difficulty", sentence: ["Poor connectivity is a major drawback of living there.", "drawback"] } },
  { pos: "adj", family: "extent", tier: 3, a: { words: ["ubiquitous", "omnipresent", "widespread", "pervasive"], gloss: "present or found everywhere", sentence: ["Smartphones are ubiquitous on city streets.", "ubiquitous"] }, b: { words: ["rare", "uncommon", "infrequent", "sporadic"], gloss: "not often found or happening", sentence: ["Snowfall is rare in this part of the country.", "rare"] } },
  { pos: "adj", family: "perfection", tier: 3, a: { words: ["flawless", "impeccable", "immaculate", "perfect"], gloss: "without any fault", sentence: ["Her impeccable manners impressed the interviewers.", "impeccable"] }, b: { words: ["faulty", "defective", "flawed", "imperfect"], gloss: "having a fault or weakness", sentence: ["The defective brakes were replaced before the trip.", "defective"] } },
  { pos: "adj", family: "enthusiasm", tier: 3, a: { words: ["eager", "zealous", "enthusiastic", "keen"], gloss: "very interested and full of energy", sentence: ["A zealous volunteer, he never missed a camp.", "zealous"] }, b: { words: ["apathetic", "indifferent", "unenthusiastic", "lukewarm"], gloss: "showing no interest or concern", sentence: ["Voters were apathetic and barely a third turned up.", "apathetic"] } },
];

const sides = (p: Pair) => [{ s: p.a, o: p.b }, { s: p.b, o: p.a }];
const pickFrom = <T,>(r: Rng, xs: T[], n: number) => r.shuffle(xs).slice(0, n);

/** Three distractors of the same part of speech from other families; `own` is one extra plausible one (an antonym or a synonym). */
function distractors(r: Rng, pair: Pair, own: string, avoid: Set<string>): string[] {
  const pool: string[] = [];
  for (const p of PAIRS) if (p.pos === pair.pos && p.family !== pair.family) for (const x of sides(p)) pool.push(...x.s.words);
  const out = [own];
  for (const w of r.shuffle(pool)) { if (out.length === 3) break; if (!avoid.has(w) && !out.includes(w)) out.push(w); }
  return out;
}
const tierLevel = (t: number): Level => (t === 1 ? "Easy" : t === 2 ? "Medium" : "Hard");

function vocabBank(kind: "syn" | "ant" | "ctx", count: number): BankQ[] {
  const r = rng(`verbal-vocab-${kind}`);
  const all = PAIRS.flatMap((p) => sides(p).map((x) => ({ p, ...x })));
  const eligible = kind === "ctx" ? all.filter((x) => x.s.sentence) : all;
  const out: BankQ[] = [];
  for (const tier of [1, 2, 3] as const) {
    const chosen = pickFrom(r, eligible.filter((x) => x.p.tier === tier), Math.round(count / 3));
    for (const { p, s, o } of chosen) {
      if (kind === "syn") {
        const t = r.int(0, 3), a = (t + 1 + r.int(0, 2)) % 4, target = s.words[t], ans = s.words[a], anti = o.words[r.int(0, 3)];
        const wrong = distractors(r, p, anti, new Set([target, ans, ...s.words]));
        out.push({ level: tierLevel(tier), q: `Choose the word closest in meaning to '${target.toUpperCase()}'.`, o: [ans, ...wrong], e: `'${target}' means ${s.gloss}. '${ans}' means the same; '${anti}' is its opposite.` });
      } else if (kind === "ant") {
        const t = r.int(0, 3), k = r.int(0, 3), target = s.words[t], ans = o.words[k], syn = s.words[(t + 1 + r.int(0, 2)) % 4];
        const wrong = distractors(r, p, syn, new Set([target, ans, ...o.words]));
        out.push({ level: tierLevel(tier), q: `Choose the word opposite in meaning to '${target.toUpperCase()}'.`, o: [ans, ...wrong], e: `'${target}' means ${s.gloss}; '${ans}' means the opposite (${o.gloss}). '${syn}' is a synonym, not an antonym.` });
      } else {
        const [text, word] = s.sentence!, others = s.words.filter((w) => w !== word), ans = others[r.int(0, others.length - 1)], anti = o.words[r.int(0, 3)];
        const wrong = distractors(r, p, anti, new Set([word, ans, ...s.words]));
        out.push({ level: tierLevel(tier), q: `"${text}" Here '${word}' most nearly means…`, o: [ans, ...wrong], e: `In this sentence '${word}' means ${s.gloss}, so '${ans}' fits; '${anti}' means the opposite.` });
      }
    }
  }
  return out;
}

export const vocabSyn = vocabBank("syn", 30);
export const vocabAnt = vocabBank("ant", 30);
export const vocabCtx = vocabBank("ctx", 27);

// ───────────────────────── one-word substitution ─────────────────────────
const KIND: Record<string, "person" | "thing" | "quality"> = {
  bibliophile: "person", illiterate: "person", somnambulist: "person", optimist: "person", atheist: "person", polyglot: "person", vegan: "person", misanthrope: "person", novice: "person",
  acrophobia: "thing", epitaph: "thing", panacea: "thing", aviary: "thing", regicide: "thing", autobiography: "thing", psychology: "thing", fleet: "thing", bibliography: "thing", antonym: "thing", herbivores: "thing", democracy: "thing", oligarchy: "thing",
  invisible: "quality", incorrigible: "quality", edible: "quality", inevitable: "quality", illegible: "quality", clandestine: "quality", transient: "quality", extempore: "quality",
};
export function oneWordBank(items: [string, string][]): BankQ[] {
  const r = rng("verbal-oneword");
  return items.map(([phrase, word], i) => {
    const same = items.map((x) => x[1]).filter((w) => w !== word && KIND[w] === KIND[word]);
    const wrong = r.shuffle(same).slice(0, 3);
    return { level: i < items.length / 3 ? "Easy" : i < (2 * items.length) / 3 ? "Medium" : "Hard", q: `One word for: "${phrase}"`, o: [word, ...wrong], e: `${phrase}: ${word}.` };
  });
}

// ───────────────────────── new, harder questions ─────────────────────────
const err = (parts: [string, string, string], ans: "(a)" | "(b)" | "(c)" | "(d)", why: string, level: Level = "Hard"): BankQ => ({
  level, q: `Find the part with the error: (a) ${parts[0]} / (b) ${parts[1]} / (c) ${parts[2]} / (d) no error`,
  o: [ans, ...(["(a)", "(b)", "(c)", "(d)"] as const).filter((x) => x !== ans)], e: why,
});
const imp = (sentence: string, ans: string, wrong: string[], why: string, level: Level = "Hard"): BankQ => ({ level, q: `Improve the part in capitals: '${sentence}'`, o: [ans, ...wrong], e: why });
const fill = (q: string, ans: string, wrong: string[], why: string, level: Level = "Hard"): BankQ => ({ level, q, o: [ans, ...wrong], e: why });
const idiom = (sentence: string, phrase: string, ans: string, wrong: string[], why: string, level: Level = "Hard"): BankQ => ({ level, q: `"${sentence}" Here the phrase "${phrase}" means…`, o: [ans, ...wrong], e: why });

export const verbalAdd: Record<string, BankQ[]> = {
  "spotting-errors": [
    err(["Despite of", "the heavy rain", "the match was held"], "(a)", "'Despite' is never followed by 'of'; say 'despite the heavy rain' or 'in spite of'."),
    err(["The principal as well as", "the teachers", "are present"], "(c)", "With 'as well as', the verb agrees with the FIRST subject (the principal), so 'is present'."),
    err(["He suggested me", "to take", "a taxi"], "(a)", "'Suggest' is not followed by 'me to…'; say 'He advised me to take a taxi' or 'suggested that I take a taxi'."),
    err(["Everyone of the", "students was", "given a certificate"], "(a)", "Use 'Each of the students' (or 'Every one'); 'everyone of' is incorrect.", "Medium"),
    err(["Hardly had he", "entered the room", "than the lights went out"], "(c)", "'Hardly' pairs with 'when', not 'than': 'Hardly had he entered… when the lights went out'."),
    err(["She is the", "taller of the three", "sisters in the family"], "(b)", "Comparing three or more needs the superlative: 'the tallest of the three'."),
    err(["If he will come", "tomorrow, I will", "give him the book"], "(a)", "After 'if' in a future condition use the present tense: 'If he comes tomorrow'."),
    err(["The man whom", "I thought was honest", "cheated me"], "(a)", "'I thought' is parenthetical; 'who' is the subject of 'was honest', so 'The man who I thought was honest'."),
    err(["Rahul is as", "taller as", "his brother"], "(b)", "'as … as' takes the plain adjective: 'as tall as'.", "Medium"),
    err(["Please lend me", "your book so that I", "may read it"], "(d)", "The sentence is correct.", "Medium"),
    err(["The cost of", "living have risen", "sharply this year"], "(b)", "The subject is 'cost' (singular), so 'has risen'.", "Medium"),
    err(["He is senior", "to me by", "three years"], "(d)", "'Senior to … by three years' is correct.", "Medium"),
  ],
  "sentence-improvement": [
    imp("She told me that she WILL COME the next day.", "would come", ["No improvement", "had come", "is coming"], "In reported speech after 'told' (past), 'will' becomes 'would'."),
    imp("He has been AWARDED WITH a medal.", "awarded", ["No improvement", "awarded for", "given with"], "'Award' takes the prize directly: 'has been awarded a medal'."),
    imp("The teacher, along with her students, ARE going on a trip.", "is going", ["No improvement", "were going", "have gone"], "'Along with' does not make the subject plural; the subject is 'teacher', so 'is going'."),
    imp("I would rather stay at home THAN TO GO out.", "than go", ["No improvement", "than going", "then go"], "'Would rather … than' is followed by the bare infinitive: 'than go'."),
    imp("She DOES NOT HAVE NO idea about it.", "has no idea", ["No improvement", "have no idea", "is not having no idea"], "Avoid the double negative: 'has no idea'."),
    imp("He prefers walking THAN driving.", "to driving", ["No improvement", "from driving", "over driving than"], "'Prefer' takes 'to': 'prefers walking to driving'.", "Medium"),
    imp("Neither Ram nor his friends WAS present.", "were", ["No improvement", "has been", "is"], "With 'neither … nor', the verb agrees with the nearer subject ('friends'), so 'were'."),
    imp("The boy was so tired that HE COULD HARDLY NOT WALK.", "he could hardly walk", ["No improvement", "he could not hardly walk", "hardly could not walk"], "'Hardly' already carries a negative meaning; do not add 'not'."),
    imp("A number of problems HAS arisen.", "have arisen", ["No improvement", "is arising", "had arise"], "'A number of' takes a plural verb: 'have arisen'."),
  ],
  "fill-in-the-blanks": [
    fill("Her speech was so ___ that the audience listened in complete silence.", "captivating", ["monotonous", "trivial", "hesitant"], "Silence from a listening audience suggests an engaging, 'captivating' speech."),
    fill("The scientist's theory was ___ by years of careful experiments.", "corroborated", ["contradicted", "ignored", "exaggerated"], "'Corroborated' means supported or confirmed by evidence."),
    fill("Heavy traffic ___ our journey by almost two hours.", "delayed", ["hastened", "completed", "shortened"], "Traffic delays a journey; the other verbs would make it quicker."),
    fill("He was too ___ to admit his mistake, even when everyone knew he was wrong.", "proud", ["humble", "careless", "grateful"], "Refusing to admit an obvious mistake shows pride.", "Medium"),
    fill("The manager asked the team to ___ the deadline, which was only a week away.", "meet", ["catch", "hold", "touch"], "The collocation is 'meet a deadline'.", "Medium"),
    fill("The old bridge is in a ___ condition and may collapse.", "dilapidated", ["magnificent", "spacious", "durable"], "'Dilapidated' means in a state of disrepair."),
    fill("The new employee was ___ about taking on extra work because he feared failing.", "apprehensive", ["enthusiastic", "indifferent", "delighted"], "Fear of failing makes him anxious: 'apprehensive'."),
    fill("Her ___ remarks hurt everyone in the room, though she claimed she was only joking.", "insensitive", ["polite", "gracious", "cautious"], "Remarks that hurt people show a lack of sensitivity."),
    fill("The detective's ___ observation of the crime scene revealed a vital clue.", "meticulous", ["casual", "hurried", "careless"], "A careful, detailed search finds clues: 'meticulous'."),
    fill("Rising prices have ___ the purchasing power of ordinary families.", "eroded", ["enhanced", "doubled", "stabilised"], "Rising prices reduce what money can buy; 'eroded' means gradually reduced."),
  ],
  "idioms-and-phrases": [
    idiom("After weeks of silence, her call finally broke the ice between the two rivals.", "broke the ice", "eased the tension and got them talking", ["ended the rivalry permanently", "froze the conversation", "paid the bill"], "To break the ice is to ease awkwardness at the start of a conversation."),
    idiom("The manager told us to hit the road before the traffic built up.", "hit the road", "set off on a journey", ["repair the road", "stop for the day", "ask for directions"], "To hit the road means to begin travelling.", "Medium"),
    idiom("Don't count your chickens before they hatch; the contract isn't signed yet.", "count your chickens before they hatch", "assume success before it is certain", ["save money for later", "feed animals properly", "plan carefully for the future"], "It warns against relying on a result that has not happened yet."),
    idiom("She was on cloud nine after receiving the scholarship letter.", "on cloud nine", "extremely happy", ["badly confused", "very tired", "travelling by air"], "To be on cloud nine is to feel delighted.", "Medium"),
    idiom("He let the opportunity slip through his fingers by delaying the application.", "slip through his fingers", "was lost through carelessness", ["was grabbed firmly", "was shared with others", "was never offered"], "The phrase means losing a chance that was within reach."),
    idiom("The new hires were thrown in at the deep end on their first day.", "thrown in at the deep end", "given a difficult task with little preparation", ["given a swimming lesson", "welcomed warmly", "sent home early"], "It means being made to face a hard situation without help."),
    idiom("The two companies finally buried the hatchet after years of lawsuits.", "buried the hatchet", "ended their quarrel and made peace", ["hid evidence from the court", "started a new dispute", "sold their weapons"], "To bury the hatchet means to stop fighting and make peace."),
    idiom("Pulling an all-nighter before the exam is rarely a good idea.", "pulling an all-nighter", "staying awake the whole night to work", ["sleeping through the exam", "waking up early", "studying only at night once a week"], "An all-nighter is a night spent working without sleep.", "Medium"),
    idiom("He kept beating about the bush instead of telling us the result.", "beating about the bush", "avoiding the main point", ["searching for lost items", "speaking very loudly", "telling the whole truth"], "It means talking around a subject without getting to the point."),
    idiom("Passing the audition was a walk in the park for her.", "a walk in the park", "something very easy", ["a relaxing holiday", "a risky adventure", "an unpleasant surprise"], "The idiom describes a task that needs little effort.", "Medium"),
  ],
};

// extra reading passage (appended to reading-comprehension)
export const RC_REMOTE: [string, [string, string, string[], string][]] = [
  "Remote work, once a rare perk, has become routine for many professionals. Supporters point to savings on commuting and the freedom to organise the day around deep, uninterrupted work. Critics, however, worry about isolation and about how easily the boundary between home and office dissolves. Surveys suggest the happiest workers are those whose companies set clear expectations: when to be online, how to report progress, and when to disconnect. In other words, the location matters less than the structure around it.",
  [
    ["What is the main idea of the passage?", "The success of remote work depends more on structure than on location.", ["Remote work is always better than office work.", "Commuting is the main problem in modern work.", "Companies should ban remote work."], "The final sentence states it: location matters less than structure."],
    ["According to the passage, what do critics of remote work worry about?", "Isolation and the blurring of home and office life", ["Lower salaries", "Poor internet connections", "Longer commutes"], "The passage says critics worry about isolation and a dissolving boundary between home and office."],
    ["Which statement would the author most likely agree with?", "Remote staff are likelier to be unhappy where expectations are vague.", ["Every employee should work from home.", "Clear expectations are unnecessary in an office.", "Working alone is always more productive."], "The surveys favour companies that set clear expectations, so vague ones would likely fare worse."],
    ["The word 'dissolves' in the passage most nearly means…", "fades away", ["melts in water", "is cleaned", "becomes louder"], "Here the boundary between home and office gradually disappears."],
    ["Which of the following is NOT mentioned as a benefit of remote work?", "Higher salaries", ["Savings on commuting", "Freedom to organise the day", "Uninterrupted deep work"], "Pay is never discussed; the other three are named as benefits."],
    ["The tone of the passage is best described as…", "balanced", ["alarmed", "mocking", "nostalgic"], "It presents both supporters and critics before drawing a measured conclusion."],
  ],
];
