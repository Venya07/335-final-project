const API_BASE = "https://acenes-of-sparta.pages.dev/api/v1";

const CATEGORIES = [
   "gods",
   "creatures",
   "people",
   "places",
   "events",
   "objects",
   "sparta",
   "peoples",
   "concepts",
];

// Fetches a URL from the API and returns its "data" field.
// The API answers unknown ids with an HTML page (status 200), so a response
// that is not JSON is treated as "not found" and null is returned.
async function fetchData(apiPath) {
   const response = await fetch(`${API_BASE}${apiPath}`);
   if (response.status === 404) {
      return null;
   }
   if (!response.ok) {
      throw new Error(`The mythology API responded with status ${response.status}`);
   }

   const text = await response.text();
   try {
      return JSON.parse(text).data ?? null;
   } catch (error) {
      return null;
   }
}

async function getAllEntries() {
   return (await fetchData("/entries.json")) ?? [];
}

async function getEntriesByCategory(category) {
   return (await fetchData(`/categories/${encodeURIComponent(category)}.json`)) ?? [];
}

async function getEntry(id) {
   return await fetchData(`/entries/${encodeURIComponent(id)}.json`);
}

function sortByName(entries) {
   return [...entries].sort((a, b) => a.name.localeCompare(b.name));
}

module.exports = {
   CATEGORIES,
   getAllEntries,
   getEntriesByCategory,
   getEntry,
   sortByName,
};
