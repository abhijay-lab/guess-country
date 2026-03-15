const COUNTRIES = [
  { name: "Japan", flag: "🇯🇵", fact: "An island nation in East Asia made up of four main islands." },
  { name: "Brazil", flag: "🇧🇷", fact: "The largest country in South America and home to the Amazon rainforest." },
  { name: "Canada", flag: "🇨🇦", fact: "The world's second-largest country by land area." },
  { name: "Kenya", flag: "🇰🇪", fact: "An East African country known for savannas, wildlife, and the Great Rift Valley." },
  { name: "India", flag: "🇮🇳", fact: "The world's most populous country, located in South Asia." },
  { name: "France", flag: "🇫🇷", fact: "A Western European country with Paris as its capital." },
  { name: "Mexico", flag: "🇲🇽", fact: "A North American country bordered by the United States and the Pacific Ocean." },
  { name: "South Korea", flag: "🇰🇷", fact: "A high-tech country on the southern half of the Korean Peninsula." },
  { name: "Nigeria", flag: "🇳🇬", fact: "Africa's most populous country, located on the Gulf of Guinea." },
  { name: "Germany", flag: "🇩🇪", fact: "A central European country known for engineering and historic cities." },
  { name: "Argentina", flag: "🇦🇷", fact: "A large South American country stretching from subtropical north to Patagonia." },
  { name: "Australia", flag: "🇦🇺", fact: "A country and continent surrounded by the Indian and Pacific oceans." },
  { name: "Egypt", flag: "🇪🇬", fact: "A transcontinental country linking North Africa and the Middle East." },
  { name: "Sweden", flag: "🇸🇪", fact: "A Nordic country in northern Europe known for thousands of coastal islands." },
  { name: "Turkey", flag: "🇹🇷", fact: "A country spanning southeastern Europe and western Asia." },
  { name: "Thailand", flag: "🇹🇭", fact: "A Southeast Asian country known for tropical beaches and Bangkok." },
];

const ROUND_COUNT = 10;
const OPTION_COUNT = 4;
const POINTS_PER_CORRECT = 100;
const STREAK_BONUS = 25;

const state = {
  roundIndex: 0,
  score: 0,
  streak: 0,
  bestScore: 0,
  roundPool: [],
  currentCountry: null,
  answered: false,
};

const elements = {
  roundLabel: document.querySelector("#round-label"),
  scoreLabel: document.querySelector("#score-label"),
  streakLabel: document.querySelector("#streak-label"),
  bestLabel: document.querySelector("#best-label"),
  flagDisplay: document.querySelector("#flag-display"),
  factText: document.querySelector("#fact-text"),
  statusText: document.querySelector("#status-text"),
  options: document.querySelector("#options"),
  nextButton: document.querySelector("#next-button"),
  restartButton: document.querySelector("#restart-button"),
};

function shuffle(list) {
  const copy = [...list];

  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }

  return copy;
}

function startGame() {
  state.roundIndex = 0;
  state.score = 0;
  state.streak = 0;
  state.answered = false;
  state.roundPool = shuffle(COUNTRIES).slice(0, ROUND_COUNT);
  elements.restartButton.classList.add("hidden");
  elements.nextButton.disabled = true;
  renderRound();
}

function renderRound() {
  state.currentCountry = state.roundPool[state.roundIndex];
  state.answered = false;

  elements.roundLabel.textContent = `${state.roundIndex + 1} / ${ROUND_COUNT}`;
  elements.scoreLabel.textContent = state.score.toLocaleString();
  elements.streakLabel.textContent = state.streak.toLocaleString();
  elements.bestLabel.textContent = state.bestScore.toLocaleString();
  elements.flagDisplay.textContent = state.currentCountry.flag;
  elements.factText.textContent = "Answer to reveal a quick country fact.";
  elements.statusText.textContent = "Choose the country that matches this flag.";
  elements.nextButton.disabled = true;

  const options = buildOptions(state.currentCountry);
  renderOptions(options);
}

function buildOptions(correctCountry) {
  const distractors = shuffle(
    COUNTRIES.filter((country) => country.name !== correctCountry.name)
  ).slice(0, OPTION_COUNT - 1);

  return shuffle([correctCountry, ...distractors]);
}

function renderOptions(options) {
  elements.options.replaceChildren(
    ...options.map((option) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "option-button";
      button.textContent = option.name;
      button.addEventListener("click", () => handleAnswer(option, button));
      return button;
    })
  );
}

function handleAnswer(selectedCountry, selectedButton) {
  if (state.answered) {
    return;
  }

  state.answered = true;
  const isCorrect = selectedCountry.name === state.currentCountry.name;
  const roundPoints = isCorrect ? POINTS_PER_CORRECT + state.streak * STREAK_BONUS : 0;

  if (isCorrect) {
    state.score += roundPoints;
    state.streak += 1;
    elements.statusText.textContent = `Correct. ${selectedCountry.name} earns ${roundPoints} points.`;
    selectedButton.classList.add("correct");
  } else {
    state.streak = 0;
    elements.statusText.textContent = `Not this time. The correct answer was ${state.currentCountry.name}.`;
    selectedButton.classList.add("wrong");
  }

  state.bestScore = Math.max(state.bestScore, state.score);
  elements.scoreLabel.textContent = state.score.toLocaleString();
  elements.streakLabel.textContent = state.streak.toLocaleString();
  elements.bestLabel.textContent = state.bestScore.toLocaleString();
  elements.factText.textContent = state.currentCountry.fact;

  for (const button of elements.options.querySelectorAll(".option-button")) {
    button.disabled = true;

    if (button.textContent === state.currentCountry.name) {
      button.classList.add("correct");
    }
  }

  if (state.roundIndex === ROUND_COUNT - 1) {
    elements.statusText.textContent = `Game complete. Final score: ${state.score.toLocaleString()} points.`;
    elements.restartButton.classList.remove("hidden");
    elements.nextButton.disabled = true;
    return;
  }

  elements.nextButton.disabled = false;
}

function nextRound() {
  if (!state.answered || state.roundIndex >= ROUND_COUNT - 1) {
    return;
  }

  state.roundIndex += 1;
  renderRound();
}

elements.nextButton.addEventListener("click", nextRound);
elements.restartButton.addEventListener("click", startGame);

startGame();
