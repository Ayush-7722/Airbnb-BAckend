const Home = require("../models/home");

// ADD HOME PAGE
exports.getAddHome = (req, res, next) => {
  res.render("host/edit-home", {
    pageTitle: "Add Home to airbnb",
    currentPage: "addHome",
    editing: false,
    isLoggedIn: req.isLoggedIn || false,
    user : req.session.user ,
  });
};


// EDIT HOME PAGE
exports.getEditHome = (req, res, next) => {
  const homeId = req.params.homeId;
  const editing = req.query.editing === "true";

  Home.findById(homeId)
    .then((home) => {

      if (!home) {
        console.log("Home not found for editing.");
        return res.redirect("/host/host-home-list");
      }

      res.render("host/edit-home", {
        home: home,
        pageTitle: "Edit your Home",
        currentPage: "host-homes",
        editing: editing,
        isLoggedIn: req.isLoggedIn || false,
        user : req.session.user ,
      });

    })
    .catch(err => console.log(err));
};


// HOST HOMES LIST
exports.getHostHomes = (req, res, next) => {
  Home.find()
    .then((registeredHomes) => {
      res.render("host/host-home-list", {
        registeredHomes: registeredHomes,
        pageTitle: "Host Homes List",
        currentPage: "host-homes",
        isLoggedIn: req.isLoggedIn || false,
        user : req.session.user ,
      });
    })
    .catch(err => console.log(err));
};


// ADD HOME
exports.postAddHome = (req, res, next) => {
  const { houseName, price, location, rating, photoUrl, description } = req.body;

  const home = new Home({
    houseName,
    price,
    location,
    rating,
    photoUrl,
    description
  });

  home.save()
    .then((result) => {
      console.log("home added successfully",result);
      res.redirect("/host/host-home-list");
    })
    .catch(err => console.log(err));
};


exports.postEditHome = (req, res, next) => {
  const {
    id,
    houseName,
    price,
    location,
    rating,
    photoUrl,
    description
  } = req.body;

  Home.findById(id)
    .then((home) => {
      if (!home) {
        console.log("Home not found");
        return res.redirect("/host/host-home-list");
      }

      home.houseName = houseName;
      home.price = price;
      home.location = location;
      home.rating = rating;
      home.photoUrl = photoUrl;
      home.description = description;

      return home.save();
    })
    .then((result) => {
      console.log("Home updated ", result);
      console.log(req.body);

      res.redirect("/host/host-home-list");
    })
    .catch((err) => {
      console.log("Error while updating ", err);
      res.redirect("/host/host-home-list");
    });
};

// DELETE HOME
exports.postDeleteHome = (req, res, next) => {
  const homeId = req.params.homeId;

  console.log("Came to delete ", homeId);

  Home.findByIdAndDelete(homeId)
    .then(() => {
      res.redirect("/host/host-home-list");
    })
    .catch(err => console.log(err));
};
