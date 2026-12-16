const express = require("express");
const Favorite = require("../models/Favorite");
const { getEntry } = require("../utils/mythApi");

const router = express.Router();

const NOTE_MAX_LENGTH = 200;

router.get("/", async (request, response, next) => {
   try {
      const favorites = await Favorite.find({}).sort({ createdAt: -1 });
      response.render("favorites", {
         title: "My Favorites",
         favorites,
         removed: request.query.removed ?? "",
      });
   } catch (error) {
      next(error);
   }
});

router.post("/", async (request, response, next) => {
   const { entryId } = request.body;
   const note = (request.body.note ?? "").trim();

   if (!entryId) {
      return response.status(400).render("error", {
         title: "Bad Request",
         message: "No entry was selected to save.",
      });
   }

   if (note.length > NOTE_MAX_LENGTH) {
      return response.status(400).render("error", {
         title: "Note Too Long",
         message: `Notes can be at most ${NOTE_MAX_LENGTH} characters (yours was ${note.length}).`,
      });
   }

   try {
      // Take the name and category from the API, not the form, so only real
      // entries can be saved.
      const entry = await getEntry(entryId);
      if (!entry) {
         return response.status(404).render("error", {
            title: "Not Found",
            message: `No entry was found with the id "${entryId}".`,
         });
      }

      // Saving an entry that is already a favorite updates its note.
      await Favorite.findOneAndUpdate(
         { entryId: entry.id },
         { entryId: entry.id, name: entry.name, category: entry.category, note },
         { upsert: true, runValidators: true }
      );
      response.redirect(`/entries/${encodeURIComponent(entry.id)}?saved=true`);
   } catch (error) {
      next(error);
   }
});

router.post("/:id/delete", async (request, response, next) => {
   try {
      const favorite = await Favorite.findOneAndDelete({ entryId: request.params.id });
      const removedName = favorite ? favorite.name : "";
      response.redirect(`/favorites?removed=${encodeURIComponent(removedName)}`);
   } catch (error) {
      next(error);
   }
});

module.exports = router;
