const { check, validationResult } = require("express-validator");
const bcrypt = require("bcryptjs");
const User = require("../models/user");

// =================== GET LOGIN ===================
exports.getLogin = (req, res) => {
  res.render("auth/login", {
    pageTitle: "Login",
    currentPage: "login",
    isLoggedIn: req.session.isLoggedIn || false,
    errorMessages: [],
    oldInput: {},
    user:{},
  });
};

// =================== GET SIGNUP ===================
exports.getSignup = (req, res) => {
  res.render("auth/signup", {
    pageTitle: "Signup",
    currentPage: "signup",
    isLoggedIn: req.session.isLoggedIn || false,
    errorMessages: [],
    oldInput: {firstName: "", lastName: "", email: "", password: "", confirmPassword: "", userType: ""},
    user:{},
    
  });
};

// =================== POST SIGNUP ===================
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
    .isIn(["guest", "host"])
    .withMessage("Please select a valid user type"),

  async (req, res) => {
    const errors = validationResult(req);

    const {
      firstName,
      lastName,
      email,
      password,
      userType,
    } = req.body;

    if (!errors.isEmpty()) {
      return res.status(422).render("auth/signup", {
        pageTitle: "Signup",
        currentPage: "signup",
        isLoggedIn: false,
        errorMessages: errors.array().map(err => err.msg),
        oldInput: {email},
        user:{},
        
      });
    }

    try {
      const existingUser = await User.findOne({ email });

      if (existingUser) {
        return res.status(422).render("auth/signup", {
          pageTitle: "Signup",
          currentPage: "signup",
          isLoggedIn: false,
          errorMessages: ["Email already exists"],
          oldInput: req.body,
          user:{},
          
        });
      }

      const hashedPassword = await bcrypt.hash(password, 12);

      const user = new User({
        firstName,
        lastName,
        email,
        password: hashedPassword,
        userType,
      });

      await user.save();

      res.redirect("/login");
    } catch (err) {
      console.log(err);

      res.status(500).render("auth/signup", {
        pageTitle: "Signup",
        currentPage: "signup",
        isLoggedIn: false,
        errorMessages: ["Something went wrong."],
        oldInput: req.body,
        user:{},
      });
    }
  },
];

// =================== POST LOGIN ===================
exports.postLogin = async (req, res) => {
  const { email, password } = req.body;

  try {
    // Find user by email
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(422).render("auth/login", {
        pageTitle: "Login",
        currentPage: "login",
        isLoggedIn: false,
        errorMessages: ["Invalid email or password"],
        oldInput: req.body,
      });
    }

    // Compare entered password with hashed password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(422).render("auth/login", {
        pageTitle: "Login",
        currentPage: "login",
        isLoggedIn: false,
        errorMessages: ["Invalid email or password"],
        oldInput: req.body,
      });
    }

    // Store login information in session
    req.session.isLoggedIn = true;
    req.session.user = user; 
    await req.session.save(); // Ensure session is saved before redirecting

    // Don't store the whole Mongoose document  
    req.session.user = {
      _id: user._id.toString(),
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      userType: user.userType,
    };

    req.session.save((err) => {
      if (err) {
        console.log(err);
        return res.redirect("/login");
      }

      res.redirect("/");
    });

  } catch (err) {
    console.log(err);

    return res.status(500).render("auth/login", {
      pageTitle: "Login",
      currentPage: "login",
      isLoggedIn: false,
      errorMessages: ["Something went wrong. Please try again."],
      oldInput: req.body,
    });
  }
};

// =================== LOGOUT ===================
exports.postLogout = (req, res) => {
  req.session.destroy(err => {
    if (err) {
      console.log(err);
    }
    res.redirect("/login");
  });
};