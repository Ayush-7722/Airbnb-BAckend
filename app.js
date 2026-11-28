require("dotenv").config();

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

// ================= Environment Variables =================

const MONGO_DB_URL = process.env.MONGO_DB_URL;
const SESSION_SECRET = process.env.SESSION_SECRET;
const PORT = process.env.PORT || 3008;

if (!MONGO_DB_URL) {
  throw new Error(
    "MONGO_DB_URL is missing. Check your .env file."
  );
}

if (!SESSION_SECRET) {
  throw new Error(
    "SESSION_SECRET is missing. Check your .env file."
  );
}

// ================= Express App =================

const app = express();

// ================= Session Store =================

const store = new MongoDBStore({
  uri: MONGO_DB_URL,
  collection: "sessions",
});

store.on("error", (error) => {
  console.error("Session store error:", error.message);
});

// ================= View Engine =================

app.set("view engine", "ejs");
app.set("views", path.join(rootDir, "views"));

// ================= Upload Folder =================

const uploadPath = path.join(rootDir, "public", "uploads");

if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

// ================= Multer Configuration =================

function randomString(length = 16) {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

  let result = "";

  for (let i = 0; i < length; i++) {
    result += chars.charAt(
      Math.floor(Math.random() * chars.length)
    );
  }

  return result;
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadPath);
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname);
    cb(null, `${randomString()}${extension}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  if (allowedTypes.includes(file.mimetype)) {
    return cb(null, true);
  }

  return cb(
    new Error("Only JPEG, PNG, and WebP images are allowed.")
  );
};

const upload = multer({
  storage,
  fileFilter,
});

// ================= General Middleware =================

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(upload.single("photo"));

// Serve files inside public/.
app.use(express.static(path.join(rootDir, "public")));

// Serve uploaded images using /uploads/<filename>.
app.use("/uploads", express.static(uploadPath));

// ================= Session Middleware =================

app.use(
  session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 1000 * 60 * 60 * 24 * 7,
    },
  })
);

// ================= Login State =================

app.use((req, res, next) => {
  req.isLoggedIn = Boolean(req.session.isLoggedIn);
  res.locals.isLoggedIn = req.isLoggedIn;
  next();
});

// ================= Routes =================

// Authentication routes
app.use(authRouter);

// Store/listing routes
app.use(storeRouter);

// Host routes: require login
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

// ================= Error Handling =================

app.use((err, req, res, next) => {
  console.error("Application error:", err.message);

  if (err instanceof multer.MulterError) {
    return res.status(400).send("File upload failed.");
  }

  if (
    err.message ===
    "Only JPEG, PNG, and WebP images are allowed."
  ) {
    return res.status(400).send(err.message);
  }

  next(err);
});

// 404 handler
app.use(errorsController.pageNotFound);

// ================= Database Connection =================

async function startServer() {
  try {
    await mongoose.connect(MONGO_DB_URL);

    console.log("Connected to MongoDB");

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error(
      "MongoDB connection failed:",
      error.message
    );

    process.exit(1);
  }
}

startServer();
