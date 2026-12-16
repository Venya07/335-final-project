const mongoose = require("mongoose");

const favoriteSchema = new mongoose.Schema(
   {
      entryId: { type: String, required: true, unique: true },
      name: { type: String, required: true },
      category: { type: String },
      note: { type: String, trim: true, maxlength: 200, default: "" },
   },
   { timestamps: true }
);

module.exports = mongoose.model("Favorite", favoriteSchema, "favorites");
