const { check, validationResult } = require("express-validator");
const User = require("../models/user");
bcrypt = require("bcryptjs");
// GET LOGIN
exports.getLogin = (req, res) => {
  res.render("auth/login", {
    pageTitle: "Login",
    currentPage: "login",
    isLoggedIn: req.isLoggedIn,
  });
};

// GET SIGNUP
exports.getSignup = (req, res) => {
  res.render("auth/Signup", {
    pageTitle: "Signup",
    currentPage: "signup",
    isLoggedIn: req.isLoggedIn,
    errorMessages: [],
    oldInput: {},
  });
};

// POST SIGNUP
exports.postSignup = [
  check("firstName")
    .trim()
    .isLength({ min: 2 })
    .withMessage("First Name should be at least 2 characters long")
    .matches(/^[A-Za-z\s]+$/)
    .withMessage("First Name should contain only alphabets"),

  check("lastName")
    .trim()
    .matches(/^[A-Za-z\s]*$/)
    .withMessage("Last Name should contain only alphabets"),

  check("email")
    .isEmail()
    .withMessage("Please enter a valid email")
    .normalizeEmail(),

  check("password")
    .isLength({ min: 6 })
    .withMessage("Password should be at least 6 characters long"),

  check("confirmPassword").custom((value, { req }) => {
    if (value !== req.body.password) {
      throw new Error("Passwords do not match");
    }
    return true;
  }),

  check("userType")
    .notEmpty()
    .withMessage("Please select a user type")
    .isIn(["guest", "host"])
    .withMessage("Invalid user type"),

  (req, res) => {
    const errors = validationResult(req);

    const {
      firstName,
      lastName,
      email,
      password,
      userType,
    } = req.body;

    if (!errors.isEmpty()) {
      return res.status(422).render("auth/Signup", {
        pageTitle: "Signup",
        currentPage: "signup",
        isLoggedIn: req.isLoggedIn,
        errorMessages: errors.array().map((err) => err.msg),
        oldInput: req.body,
      });
    }
   bcrypt.hash(password, 12)
  .then((hashedPassword) => {
    const user = new User({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      userType,
    });

    return user.save();
  })
  .then(() => {
    res.redirect("/login");
  })
  .catch((err) => {
    return res.status(422).render("auth/Signup", {
      pageTitle: "Signup",
      currentPage: "signup",
      isLoggedIn: req.isLoggedIn,
      errorMessages: [err.message],
      oldInput: req.body,
    });
  });
}];

    


// POST LOGIN
exports.postLogin = (req, res) => {
  req.session.isLoggedIn = true;

  req.session.save((err) => {
    if (err) {
      console.log(err);
    }

    res.redirect("/");
  });
};

// POST LOGOUT
exports.postLogout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.log(err);
    }

    res.redirect("/login");
  });
};