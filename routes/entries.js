const express = require("express");
const Favorite = require("../models/Favorite");
const {
   CATEGORIES,
   getAllEntries,
   getEntriesByCategory,
   getEntry,
   sortByName,
} = require("../utils/mythApi");

const router = express.Router();

// ?attested=true keeps only entries attested in ancient sources.
function applyAttestedFilter(entries, request) {
   const attestedOnly = request.query.attested === "true";
   const filtered = attestedOnly
      ? entries.filter((entry) => entry.attested_in_ancient_sources)
      : entries;
   return { entries: sortByName(filtered), attestedOnly };
}

router.get("/", async (request, response, next) => {
   try {
      const allEntries = await getAllEntries();
      const { entries, attestedOnly } = applyAttestedFilter(allEntries, request);
      response.render("entries", {
         title: "All Entries",
         heading: "All Entries",
         entries,
         attestedOnly,
         formAction: "/entries",
         query: "",
         categories: CATEGORIES,
      });
   } catch (error) {
      next(error);
   }
});

router.get("/category/:category", async (request, response, next) => {
   const category = request.params.category.toLowerCase();

   if (!CATEGORIES.includes(category)) {
      return response.status(404).render("error", {
         title: "Not Found",
         message: `"${request.params.category}" is not a category.`,
      });
   }

   try {
      const categoryEntries = await getEntriesByCategory(category);
      const { entries, attestedOnly } = applyAttestedFilter(categoryEntries, request);
      response.render("entries", {
         title: category,
         heading: `Category: ${category}`,
         entries,
         attestedOnly,
         formAction: `/entries/category/${category}`,
         query: "",
         categories: CATEGORIES,
      });
   } catch (error) {
      next(error);
   }
});

// Must come before /:id so "search" is not treated as an entry id.
router.get("/search", async (request, response, next) => {
   const query = (request.query.q ?? "").trim();

   try {
      let matches = [];
      if (query !== "") {
         const allEntries = await getAllEntries();
         const lowerQuery = query.toLowerCase();
         matches = allEntries.filter((entry) =>
            entry.name.toLowerCase().includes(lowerQuery)
         );
      }
      const { entries, attestedOnly } = applyAttestedFilter(matches, request);
      response.render("search", {
         title: "Search",
         query,
         entries,
         attestedOnly,
      });
   } catch (error) {
      next(error);
   }
});

router.get("/:id", async (request, response, next) => {
   try {
      const entry = await getEntry(request.params.id);
      if (!entry) {
         return response.status(404).render("error", {
            title: "Not Found",
            message: `No entry was found with the id "${request.params.id}".`,
         });
      }

      const favorite = await Favorite.findOne({ entryId: entry.id });
      response.render("entry", {
         title: entry.name,
         entry,
         sources: Array.isArray(entry.ancient_sources) ? entry.ancient_sources : [],
         favorite,
         saved: request.query.saved === "true",
      });
   } catch (error) {
      next(error);
   }
});

module.exports = router;
