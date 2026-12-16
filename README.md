# Myths of Sparta

**Submitted by:** Venya Goyal (DIRECTORY_ID)

**Group Members:** Venya Goyal (DIRECTORY_ID)

**App Description:** Browse, search and filter Greek mythology and Sparta entries (gods, creatures, heroes, places and more) from an external API, and save favorites with personal notes to MongoDB.

**YouTube Video Link:** YOUTUBE_LINK

**APIs:** Acenes of Sparta API ([https://acenes-of-sparta.pages.dev/api/v1/entries.json](https://acenes-of-sparta.pages.dev/api/v1/entries.json))

**Contact Email:** CONTACT_EMAIL

**Deployed App Link:** RENDER_LINK

---

CMSC335 final project. A Node.js / Express / EJS web app for browsing Greek
mythology and Sparta entries from a free external API, with a MongoDB-backed
"My Favorites" list.

## Features

1. Home page introducing Greek mythology and Sparta, with links to all nine categories and a search bar
2. Browse all entries, or browse by category (`gods`, `creatures`, `people`, `places`, `events`, `objects`, `sparta`, `peoples`, `concepts`)
3. Search entries by name (the API has no search endpoint, so the server fetches `entries.json` and filters it)
4. Entry detail page: name, pronunciation, summary, description and ancient sources
5. "Attested only" filter (`?attested=true`) on browse, category and search pages
6. Save an entry to favorites with an optional note (max 200 characters); saving again updates the note
7. Remove favorites

## Tech

- Node.js 18+ (uses the built-in `fetch`)
- Express 5 with two routers (`routes/entries.js`, `routes/favorites.js`)
- EJS templates with partials (`templates/`)
- MongoDB Atlas through Mongoose (`models/Favorite.js`)
- CSS in `public/css/style.css` (background-color, color, font-size) with the Google Font Cinzel for headings

## External API

[Acenes of Sparta API](https://acenes-of-sparta.pages.dev/api/v1/entries.json) (free, no key)

| Endpoint | Used for |
| --- | --- |
| `/api/v1/entries.json` | Browse all, search |
| `/api/v1/entries/{id}.json` | Entry detail, validating favorites |
| `/api/v1/categories/{category}.json` | Category pages |

## Routes

| Method | Path | Description |
| --- | --- | --- |
| GET | `/` | Home page |
| GET | `/entries` | All entries (`?attested=true` to filter) |
| GET | `/entries/category/:category` | Entries in one category |
| GET | `/entries/search?q=` | Search by name |
| GET | `/entries/:id` | Entry detail and Save to Favorites form |
| GET | `/favorites` | List saved favorites |
| POST | `/favorites` | Save (or update) a favorite |
| POST | `/favorites/:id/delete` | Remove a favorite |

## Project structure

```
app.js                 Express app, MongoDB connection, 404 and error handlers
routes/entries.js      Browse, category, search, detail
routes/favorites.js    List, save, remove favorites
models/Favorite.js     Mongoose model ("favorites" collection)
utils/mythApi.js       fetch helpers for the external API
templates/             EJS views
templates/partials/    header, footer, entry card, entry list, attested filter
public/css/style.css   Percy Jackson blue and gold theme
```

## Running locally

1. Install dependencies:
   ```
   npm install
   ```
2. Create a `.env` file in the project folder (see `.env.example`):
   ```
   MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/
   PORT=3000
   ```
3. Start the server:
   ```
   npm start
   ```
4. Open http://localhost:3000. Type `stop` in the terminal to shut the server down.

## Deploying to Render

1. Push the project to GitHub (`.env` is in `.gitignore` and is not committed).
2. In MongoDB Atlas, under **Network Access**, allow `0.0.0.0/0` so Render can connect.
3. On Render, create a **Web Service** from the repository:
   - Build command: `npm install`
   - Start command: `npm start`
4. Add the environment variable `MONGODB_URI` in Render's **Environment** tab. Render sets `PORT` itself.

## Edge cases handled

- Missing pronunciation shows "Not available"; an empty sources list shows "No ancient sources listed."
- Unknown entry ids and categories show a 404 page; unknown routes show a 404 page.
- API or database failures are caught with try/catch and shown on an error page.
- Empty search, no search results, and an empty favorites list each show a message.
- Notes longer than 200 characters are rejected; only real API entries can be saved.
