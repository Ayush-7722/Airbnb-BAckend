const express = require("express");
const path = require("path");
const mongoose = require("mongoose");

const storeRouter = require("./routes/storeRouter");
const hostRouter = require("./routes/hostRouter");
const rootDir = require("./utils/pathUtil");
const errorsController = require("./controllers/errors");

const app = express();

// View engine
app.set("view engine", "ejs");
app.set("views", "views");

// Middlewares
app.use(express.urlencoded({ extended: true }));

// Routes
app.use(storeRouter);
app.use("/host", hostRouter);

// Static files
app.use(express.static(path.join(rootDir, "public")));

// 404 handler
app.use(errorsController.pageNotFound);

const PORT = 3008;

// MongoDB Connection
mongoose
  .connect(
    "mongodb+srv://airbnb:airbnb@airbnb.sswr0uf.mongodb.net/airbnb?retryWrites=true&w=majority&appName=airbnb"
  )
  .then(() => {
    console.log("Connected to MongoDB");

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.log("Error while connecting to database:", err);
  });