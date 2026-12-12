// A small Multinomial Naive Bayes text classifier, written from scratch.
// It learns word frequencies per category from TRAINING_DATA and predicts
// the most likely category for a new complaint, with a confidence score.

const STOP_WORDS = new Set(
  (
    "a an the is are was were be been am i me my we our you your he she it its they them " +
    "this that these those of in on at to for from by with and or but not no so very too " +
    "since has have had do does did can could will would should please there here also all " +
    "any some just only than then into about over under again still due as if when while " +
    "coming going getting near many every one hai hain ho mein me ka ki ke ko se aur bhi nahi raha rahi rahe tha thi"
  ).split(" ")
);

// Words with the same meaning are mapped to one token, so the model generalises better.
const SYNONYMS = {
  wifi: "wifi", "wi-fi": "wifi", net: "internet", network: "internet", router: "wifi",
  bulb: "light", tubelight: "light", lights: "light", lamp: "light",
  pani: "water", washroom: "toilet", bathroom: "toilet", toilets: "toilet", restroom: "toilet",
  khana: "food", meal: "food", meals: "food",
  ganda: "dirty", safai: "clean", cleaned: "clean", cleaning: "clean",
  pc: "computer", pcs: "computer", computers: "computer", systems: "computer", system: "computer",
  stolen: "theft", steal: "theft", stole: "theft",
};

export function tokenize(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/wi-fi/g, "wifi")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w))
    .map((w) => SYNONYMS[w] || stem(w));
}

// Very light stemming: "leaking" -> "leak", "lights" -> "light", "broken" stays.
function stem(word) {
  if (word.length > 6 && word.endsWith("ing")) return word.slice(0, -3);
  if (word.length > 4 && word.endsWith("ed")) return word.slice(0, -2);
  if (word.length > 3 && word.endsWith("s") && !word.endsWith("ss")) return word.slice(0, -1);
  return word;
}

export class NaiveBayesClassifier {
  constructor() {
    this.wordCounts = {}; // category -> { word: count }
    this.totalWords = {}; // category -> number of words
    this.docCounts = {}; // category -> number of training docs
    this.vocabulary = new Set();
    this.totalDocs = 0;
  }

  train(examples) {
    for (const [text, category] of examples) {
      const tokens = tokenize(text);
      this.docCounts[category] = (this.docCounts[category] || 0) + 1;
      this.wordCounts[category] ||= {};
      this.totalWords[category] ||= 0;
      for (const t of tokens) {
        this.wordCounts[category][t] = (this.wordCounts[category][t] || 0) + 1;
        this.totalWords[category] += 1;
        this.vocabulary.add(t);
      }
      this.totalDocs += 1;
    }
    return this;
  }

  // Returns [{ category, probability }] sorted from most to least likely.
  predict(text) {
    const tokens = tokenize(text);
    const V = this.vocabulary.size;
    const scores = Object.keys(this.docCounts).map((category) => {
      // log P(category) + sum of log P(word | category), with Laplace (+1) smoothing
      let logProb = Math.log(this.docCounts[category] / this.totalDocs);
      for (const t of tokens) {
        const count = this.wordCounts[category][t] || 0;
        logProb += Math.log((count + 1) / (this.totalWords[category] + V));
      }
      return { category, logProb };
    });

    // Convert log scores to probabilities (softmax) so they add up to 1.
    // Naive Bayes is known to be over-confident, so we "soften" the scores with a
    // temperature that grows with text length (probability calibration).
    const T = 1 + 0.1 * tokens.length;
    const max = Math.max(...scores.map((s) => s.logProb));
    const exps = scores.map((s) => Math.exp((s.logProb - max) / T));
    const sum = exps.reduce((a, b) => a + b, 0);
    return scores
      .map((s, i) => ({ category: s.category, probability: exps[i] / sum }))
      .sort((a, b) => b.probability - a.probability);
  }

  // How many words of the text the model has seen during training.
  knownWordCount(text) {
    return tokenize(text).filter((t) => this.vocabulary.has(t)).length;
  }
}
