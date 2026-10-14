const path = require("path");
const fs = require("fs");
const express = require("express");
const session = require("express-session");
const MongoDBStore = require("connect-mongodb-session")(session);
const mongoose = require("mongoose");
const multer = require("multer");

const storeRouter = require("./routes/storeRouter");
const hostRouter = require("./routes/hostRouter");
const authRouter = require("./routes/authRouter");
const rootDir = require("./utils/pathUtil");
const errorsController = require("./controllers/errors");

const MONGO_DB_URL =
  process.env.MONGO_DB_URL ||
  "mongodb+srv://airbnb:airbnb@airbnb.sswr0uf.mongodb.net/airbnb?retryWrites=true&w=majority&appName=airbnb";

const app = express();

// ================= Session Store =================
const store = new MongoDBStore({
  uri: MONGO_DB_URL,
  collection: "sessions",
});

// ================= View Engine =================
app.set("view engine", "ejs");
app.set("views", "views");

// ================= Upload Folder =================
const uploadPath = path.join(rootDir, "public", "uploads");

if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

// ================= Random Filename =================
function randomString(length = 10) {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

  let result = "";

  for (let i = 0; i < length; i++) {
    result += chars.charAt(
      Math.floor(Math.random() * chars.length)
    );
  }

  return result;
}

// ================= Multer Storage =================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadPath);
  },

  filename: (req, file, cb) => {
    cb(null, `${randomString()}_${file.originalname}`);
  },
});

// ================= File Filter =================
const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(null, false);
  }
};

// ================= Middlewares =================
app.use(express.urlencoded({ extended: true }));
app.use("/favourites/uploads", express.static(path.join(rootDir, 'uploads')));

app.use(
  multer({
    storage,
    fileFilter,
  }).single("photo")
);

// Serve everything inside public folder
app.use(express.static(path.join(rootDir, "public")));

// Optional (also serves uploads directly)
app.use(
  "/uploads",
  express.static(path.join(rootDir, "public", "uploads"))
);

app.use(
  session({
    secret: process.env.SESSION_SECRET || "mysecretkey",
    resave: false,
    saveUninitialized: false,
    store,
  })
);

app.use((req, res, next) => {
  req.isLoggedIn = req.session.isLoggedIn || false;
  res.locals.isLoggedIn = req.isLoggedIn;
  next();
});

// ================= Routes =================
app.use(authRouter);
app.use(storeRouter);

app.use(
  "/host",
  (req, res, next) => {
    if (req.isLoggedIn) {
      return next();
    }
    res.redirect("/login");
  },
  hostRouter
);

// ================= 404 =================
app.use(errorsController.pageNotFound);

// ================= MongoDB =================
const PORT = process.env.PORT || 3008;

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
    process.exit(1);
  });