const path = require("path");
const express = require("express");
const mongoose = require("mongoose");

require("dotenv").config({
   path: path.resolve(__dirname, ".env"),
   quiet: true,
});

const entriesRouter = require("./routes/entries");
const favoritesRouter = require("./routes/favorites");
const { CATEGORIES } = require("./utils/mythApi");

const portNumber = process.env.PORT || 3000;
const uri = process.env.MONGODB_URI;
const databaseName = "CMSC335_Final";

const app = express();
app.set("view engine", "ejs");
app.set("views", path.resolve(__dirname, "templates"));
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.resolve(__dirname, "public")));

app.get("/", (request, response) => {
   response.render("index", { title: "Home", categories: CATEGORIES });
});

app.use("/entries", entriesRouter);
app.use("/favorites", favoritesRouter);

app.use((request, response) => {
   response.status(404).render("error", {
      title: "Not Found",
      message: `The page ${request.originalUrl} does not exist.`,
   });
});

app.use((error, request, response, next) => {
   console.error(error);
   response.status(500).render("error", {
      title: "Error",
      message: error.message,
   });
});

async function startServer() {
   if (!uri) {
      console.error("MONGODB_URI is missing. Add it to the .env file.");
      process.exit(1);
   }

   try {
      await mongoose.connect(uri, { dbName: databaseName });
      console.log("Connected to MongoDB");
   } catch (error) {
      console.error(`Could not connect to MongoDB: ${error.message}`);
      process.exit(1);
   }

   const server = app.listen(portNumber, () => {
      console.log(`Web server started and running at http://localhost:${portNumber}`);
      if (process.stdin.isTTY) {
         process.stdout.write("Stop to shutdown the server: ");
      }
   });

   // Same "stop" command as the class projects; only when run from a terminal
   // (Render has no interactive stdin).
   if (process.stdin.isTTY) {
      process.stdin.setEncoding("utf8");
      process.stdin.on("readable", async () => {
         let dataInput;
         while ((dataInput = process.stdin.read()) !== null) {
            const command = dataInput.trim();
            if (command === "stop") {
               console.log("Shutting down the server");
               server.close();
               await mongoose.disconnect();
               process.exit(0);
            } else if (command !== "") {
               console.log(`Invalid command: ${command}`);
            }
            process.stdout.write("Stop to shutdown the server: ");
         }
      });
   }
}

startServer();
