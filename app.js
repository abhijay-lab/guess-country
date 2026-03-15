const LOCATIONS = [
  {
    title: "Eiffel Tower",
    region: "Paris, France",
    description: "A famous iron tower beside the Seine with wide boulevards and dense city blocks.",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Eiffel%20Tower%20from%20the%20Trocadero,%20Paris%205%20April%202015.jpg",
    imageCredit: "Wikimedia Commons",
    lat: 48.8584,
    lng: 2.2945,
  },
  {
    title: "Sydney Opera House",
    region: "Sydney, Australia",
    description: "White sail-like roofs on the harbor with water, ferries, and a huge bridge nearby.",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Sydney%20Opera%20House%20-%20Dec%202008.jpg",
    imageCredit: "Wikimedia Commons",
    lat: -33.8568,
    lng: 151.2153,
  },
  {
    title: "Christ the Redeemer",
    region: "Rio de Janeiro, Brazil",
    description: "A giant statue high above a coastal city with mountains, beaches, and a sweeping bay.",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Christ%20on%20Corcovado%20mountain.JPG",
    imageCredit: "Wikimedia Commons",
    lat: -22.9519,
    lng: -43.2105,
  },
  {
    title: "Tokyo Crossing",
    region: "Tokyo, Japan",
    description: "Packed city streets, bright signs, and one of the busiest crossings in the world.",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Shibuya%20at%20night%20%28201801%29.jpg",
    imageCredit: "Wikimedia Commons",
    lat: 35.6595,
    lng: 139.7005,
  },
  {
    title: "Golden Gate Bridge",
    region: "San Francisco, United States",
    description: "A red-orange bridge over a foggy strait with steep hills and Pacific coast air.",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Golden%20Gate%20Bridge%2C%20SF%20%28cropped%29.jpg",
    imageCredit: "Wikimedia Commons",
    lat: 37.8199,
    lng: -122.4783,
  },
  {
    title: "Pyramids of Giza",
    region: "Giza, Egypt",
    description: "Ancient stone pyramids beside a sprawling desert city and broad sandy plateau.",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/All%20Gizah%20Pyramids.jpg",
    imageCredit: "Wikimedia Commons",
    lat: 29.9792,
    lng: 31.1342,
  },
  {
    title: "Table Mountain",
    region: "Cape Town, South Africa",
    description: "A flat-topped mountain above a coastal city with ocean views and dramatic cliffs.",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Table%20Mountain%20from%20Bloubergstrand.jpg",
    imageCredit: "Wikimedia Commons",
    lat: -33.9628,
    lng: 18.4098,
  },
];

const ROUND_COUNT = 5;
const MAX_SCORE = 5000;

const state = {
  map: null,
  roundIndex: 0,
  totalScore: 0,
  currentLocation: null,
  selectedLatLng: null,
  guessMarker: null,
  answerMarker: null,
  line: null,
  usedLocations: [],
  bestRoundScore: 0,
  revealed: false,
};

const elements = {
  sceneImage: document.querySelector("#scene-image"),
  sceneRegion: document.querySelector("#scene-region"),
  sceneCredit: document.querySelector("#scene-credit"),
  sceneTitle: document.querySelector("#scene-title"),
  sceneDescription: document.querySelector("#scene-description"),
  roundLabel: document.querySelector("#round-label"),
  scoreLabel: document.querySelector("#score-label"),
  distanceLabel: document.querySelector("#distance-label"),
  roundScoreLabel: document.querySelector("#round-score-label"),
  bestLabel: document.querySelector("#best-label"),
  statusText: document.querySelector("#status-text"),
  guessButton: document.querySelector("#guess-button"),
  nextButton: document.querySelector("#next-button"),
  restartButton: document.querySelector("#restart-button"),
};

function shuffle(list) {
  return [...list].sort(() => Math.random() - 0.5);
}

function haversineDistanceKm(start, end) {
  const earthRadiusKm = 6371;
  const dLat = toRadians(end.lat - start.lat);
  const dLng = toRadians(end.lng - start.lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(start.lat)) *
      Math.cos(toRadians(end.lat)) *
      Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
}

function toRadians(value) {
  return (value * Math.PI) / 180;
}

function scoreForDistance(distanceKm) {
  return Math.max(0, Math.round(MAX_SCORE * Math.exp(-distanceKm / 2200)));
}

function initMap() {
  state.map = L.map("map", {
    worldCopyJump: true,
    zoomControl: true,
  }).setView([20, 0], 2);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap contributors",
  }).addTo(state.map);

  state.map.on("click", onMapClick);
}

function onMapClick(event) {
  if (state.revealed) {
    return;
  }

  state.selectedLatLng = event.latlng;

  if (state.guessMarker) {
    state.guessMarker.setLatLng(event.latlng);
  } else {
    state.guessMarker = L.marker(event.latlng).addTo(state.map);
  }

  elements.guessButton.disabled = false;
  elements.statusText.textContent = `Guess locked at ${event.latlng.lat.toFixed(2)}, ${event.latlng.lng.toFixed(2)}. Submit when ready.`;
}

function clearRoundLayers() {
  for (const key of ["guessMarker", "answerMarker", "line"]) {
    if (state[key]) {
      state.map.removeLayer(state[key]);
      state[key] = null;
    }
  }
}

function nextLocation() {
  if (state.usedLocations.length === 0) {
    state.usedLocations = shuffle(LOCATIONS).slice(0, ROUND_COUNT);
  }

  state.currentLocation = state.usedLocations[state.roundIndex];
  state.selectedLatLng = null;
  state.revealed = false;
  clearRoundLayers();

  const { title, region, description, imageUrl, imageCredit } = state.currentLocation;
  elements.sceneImage.src = imageUrl;
  elements.sceneTitle.textContent = title;
  elements.sceneRegion.textContent = region;
  elements.sceneCredit.textContent = imageCredit;
  elements.sceneDescription.textContent = description;
  elements.roundLabel.textContent = `${state.roundIndex + 1} / ${ROUND_COUNT}`;
  elements.scoreLabel.textContent = state.totalScore.toLocaleString();
  elements.distanceLabel.textContent = "-";
  elements.roundScoreLabel.textContent = "-";
  elements.bestLabel.textContent = state.bestRoundScore ? state.bestRoundScore.toLocaleString() : "-";
  elements.statusText.textContent = "Click somewhere on the map to make your guess.";
  elements.guessButton.disabled = true;
  elements.nextButton.disabled = true;
  elements.restartButton.classList.add("hidden");
  state.map.setView([20, 0], 2);
}

function revealGuess() {
  if (!state.selectedLatLng || state.revealed) {
    return;
  }

  const answerLatLng = {
    lat: state.currentLocation.lat,
    lng: state.currentLocation.lng,
  };
  const guessLatLng = {
    lat: state.selectedLatLng.lat,
    lng: state.selectedLatLng.lng,
  };
  const distanceKm = haversineDistanceKm(guessLatLng, answerLatLng);
  const roundScore = scoreForDistance(distanceKm);

  state.totalScore += roundScore;
  state.bestRoundScore = Math.max(state.bestRoundScore, roundScore);
  state.revealed = true;

  state.answerMarker = L.marker([answerLatLng.lat, answerLatLng.lng]).addTo(state.map);
  state.line = L.polyline(
    [
      [guessLatLng.lat, guessLatLng.lng],
      [answerLatLng.lat, answerLatLng.lng],
    ],
    {
      color: "#d55d3f",
      weight: 3,
      dashArray: "8 10",
    }
  ).addTo(state.map);

  const bounds = L.latLngBounds([
    [guessLatLng.lat, guessLatLng.lng],
    [answerLatLng.lat, answerLatLng.lng],
  ]);
  state.map.fitBounds(bounds.pad(0.6));

  elements.distanceLabel.textContent = `${Math.round(distanceKm).toLocaleString()} km`;
  elements.roundScoreLabel.textContent = roundScore.toLocaleString();
  elements.bestLabel.textContent = state.bestRoundScore.toLocaleString();
  elements.scoreLabel.textContent = state.totalScore.toLocaleString();
  elements.statusText.textContent = `Actual location: ${state.currentLocation.region}.`;
  elements.guessButton.disabled = true;
  elements.nextButton.disabled = false;

  if (state.roundIndex === ROUND_COUNT - 1) {
    elements.nextButton.disabled = true;
    elements.restartButton.classList.remove("hidden");
    elements.statusText.textContent = `Game complete. Final score: ${state.totalScore.toLocaleString()} points.`;
  }
}

function nextRound() {
  if (state.roundIndex >= ROUND_COUNT - 1) {
    return;
  }

  state.roundIndex += 1;
  nextLocation();
}

function restartGame() {
  state.roundIndex = 0;
  state.totalScore = 0;
  state.bestRoundScore = 0;
  state.usedLocations = shuffle(LOCATIONS).slice(0, ROUND_COUNT);
  nextLocation();
}

elements.guessButton.addEventListener("click", revealGuess);
elements.nextButton.addEventListener("click", nextRound);
elements.restartButton.addEventListener("click", restartGame);

initMap();
restartGame();
