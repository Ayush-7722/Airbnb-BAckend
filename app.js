const path = require("path");
const express = require("express");
const session = require("express-session");
const MongoDBStore = require("connect-mongodb-session")(session);
const mongoose = require("mongoose");

const storeRouter = require("./routes/storeRouter");
const hostRouter = require("./routes/hostRouter");
const authRouter = require("./routes/authRouter");
const rootDir = require("./utils/pathUtil");
const errorsController = require("./controllers/errors");

const MONGO_DB_URL =
  "mongodb+srv://airbnb:airbnb@airbnb.sswr0uf.mongodb.net/airbnb?retryWrites=true&w=majority&appName=airbnb";

const app = express();

const store = new MongoDBStore({
  uri: MONGO_DB_URL,
  collection: "sessions",
});

// View Engine
app.set("view engine", "ejs");
app.set("views", "views");

// Middlewares
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    secret: "mysecretkey",
    resave: false,
    saveUninitialized: false,
    store: store,
  })
);

app.use((req, res, next) => {
  req.isLoggedIn = req.session.isLoggedIn || false;
  res.locals.isLoggedIn = req.isLoggedIn;
  next();
});
// Static Files
app.use(express.static(path.join(rootDir, "public")));

// Routes
app.use(authRouter);
app.use(storeRouter);

app.use(
  "/host",
  (req, res, next) => {
    if (req.isLoggedIn) {
      return next();
    }
    return res.redirect("/login");
  },
  hostRouter
);

// 404
app.use(errorsController.pageNotFound);

const PORT = 3008;

// MongoDB Connection
mongoose
  .connect(MONGO_DB_URL)
  .then(() => {
    console.log("Connected to MongoDB");

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.log("Database Error:", err);
  });