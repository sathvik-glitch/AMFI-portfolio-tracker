const DATA_FILE = "./NAVAll.txt";
const MAX_RESULTS = 40;

const dataStatus = document.querySelector("#data-status");
const schemeCount = document.querySelector("#scheme-count");
const fundSearch = document.querySelector("#fund-search");
const results = document.querySelector("#results");
const unitsInput = document.querySelector("#units-input");
const portfolioValue = document.querySelector("#portfolio-value");
const selectedName = document.querySelector("#selected-name");
const selectedMeta = document.querySelector("#selected-meta");
const selectedNav = document.querySelector("#selected-nav");
const displayUnits = document.querySelector("#display-units");
const selectedDate = document.querySelector("#selected-date");
const selectedCode = document.querySelector("#selected-code");

let schemes = [];
let filteredSchemes = [];
let selectedScheme = null;

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

const navFormatter = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 4,
  maximumFractionDigits: 4,
});

const unitFormatter = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 4,
});

async function loadSchemes() {
  try {
    const response = await fetch(DATA_FILE, { cache: "no-store" });

    if (!response.ok) {
      throw new Error(`Unable to load ${DATA_FILE}`);
    }

    const rawText = await response.text();
    schemes = parseNavData(rawText);
    filteredSchemes = schemes.slice(0, MAX_RESULTS);

    dataStatus.textContent = "NAV data ready";
    schemeCount.textContent = `${schemes.length.toLocaleString("en-IN")} schemes loaded`;
    renderResults(filteredSchemes);
  } catch (error) {
    dataStatus.textContent = "Could not load NAV data";
    schemeCount.textContent = "";
    results.innerHTML =
      '<div class="empty-state">The NAV file could not be loaded. If you are previewing locally, run the project from a small static server or upload it to GitHub Pages.</div>';
    console.error(error);
  }
}

function parseNavData(rawText) {
  const lines = rawText.split(/\r?\n/);
  const parsedSchemes = [];

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed || !/^\d+;/.test(trimmed)) {
      continue;
    }

    const columns = trimmed.split(";");
    if (columns.length < 6) {
      continue;
    }

    const [schemeCode, isinGrowth, isinReinvestment, schemeName, navValue, date] = columns;
    const nav = Number.parseFloat(navValue);

    if (!schemeName || Number.isNaN(nav)) {
      continue;
    }

    parsedSchemes.push({
      schemeCode,
      isinGrowth,
      isinReinvestment,
      schemeName,
      nav,
      date,
      searchText: `${schemeName} ${schemeCode}`.toLowerCase(),
    });
  }

  parsedSchemes.sort((left, right) => left.schemeName.localeCompare(right.schemeName));
  return parsedSchemes;
}

function renderResults(items) {
  if (!items.length) {
    results.innerHTML =
      '<div class="empty-state">No schemes matched that search. Try a broader fund name.</div>';
    return;
  }

  results.innerHTML = items
    .map((scheme, index) => {
      const activeClass = selectedScheme?.schemeCode === scheme.schemeCode ? " active" : "";
      return `
        <button class="result-item${activeClass}" type="button" data-index="${index}">
          <span class="result-title">${escapeHtml(scheme.schemeName)}</span>
          <span class="result-subtitle">Code ${escapeHtml(scheme.schemeCode)} | NAV ${navFormatter.format(scheme.nav)} | ${escapeHtml(scheme.date)}</span>
        </button>
      `;
    })
    .join("");
}

function updateResults() {
  const query = fundSearch.value.trim().toLowerCase();

  if (!query) {
    filteredSchemes = schemes.slice(0, MAX_RESULTS);
    renderResults(filteredSchemes);
    return;
  }

  filteredSchemes = schemes
    .filter((scheme) => scheme.searchText.includes(query))
    .slice(0, MAX_RESULTS);

  renderResults(filteredSchemes);
}

function selectScheme(scheme) {
  selectedScheme = scheme;
  fundSearch.value = scheme.schemeName;
  selectedName.textContent = scheme.schemeName;
  selectedMeta.textContent = `Scheme code ${scheme.schemeCode} | NAV ${navFormatter.format(scheme.nav)} | ${scheme.date}`;
  selectedNav.textContent = `INR ${navFormatter.format(scheme.nav)}`;
  selectedDate.textContent = scheme.date;
  selectedCode.textContent = scheme.schemeCode;
  updatePortfolioValue();
  renderResults(filteredSchemes);
}

function updatePortfolioValue() {
  const units = Number.parseFloat(unitsInput.value);
  const safeUnits = Number.isFinite(units) && units >= 0 ? units : 0;
  const nav = selectedScheme?.nav ?? 0;
  const totalValue = nav * safeUnits;

  displayUnits.textContent = unitFormatter.format(safeUnits);
  portfolioValue.textContent = inrFormatter.format(totalValue);
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

fundSearch.addEventListener("input", updateResults);
unitsInput.addEventListener("input", updatePortfolioValue);

results.addEventListener("click", (event) => {
  const button = event.target.closest(".result-item");
  if (!button) {
    return;
  }

  const { index } = button.dataset;
  const scheme = filteredSchemes[Number(index)];

  if (scheme) {
    selectScheme(scheme);
  }
});

loadSchemes();
