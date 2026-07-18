exports.getLogin = (req, res) => {
  res.render("auth/login", {
    pageTitle: "Login",
    currentPage: "login",
    isLoggedIn: req.isLoggedIn,
  });
};

exports.postLogin = (req, res) => {
  console.log(req.body);

  req.session.isLoggedIn = true;

  req.session.save((err) => {
    if (err) {
      console.log(err);
    }
    res.redirect("/");
  });
};

exports.postLogout = (req, res) => {
  req.session.destroy((err) => {
      console.log(err);
      res.redirect("/login");
  });
};