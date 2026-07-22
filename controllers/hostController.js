const fs = require("fs");
const path = require("path");
const Home = require("../models/home");

// ADD HOME PAGE
exports.getAddHome = (req, res, next) => {
  res.render("host/edit-home", {
    pageTitle: "Add Home to Airbnb",
    currentPage: "addHome",
    editing: false,
    isLoggedIn: req.isLoggedIn || false,
    user: req.session.user,
  });
};

// EDIT HOME PAGE
exports.getEditHome = (req, res, next) => {
  const homeId = req.params.homeId;
  const editing = req.query.editing === "true";

  Home.findById(homeId)
    .then((home) => {
      if (!home) {
        console.log("Home not found.");
        return res.redirect("/host/host-home-list");
      }

      res.render("host/edit-home", {
        home,
        pageTitle: "Edit Home",
        currentPage: "host-homes",
        editing,
        isLoggedIn: req.isLoggedIn || false,
        user: req.session.user,
      });
    })
    .catch((err) => console.log(err));
};

// HOST HOME LIST
exports.getHostHomes = (req, res, next) => {
  Home.find()
    .then((registeredHomes) => {
      res.render("host/host-home-list", {
        registeredHomes,
        pageTitle: "Host Homes",
        currentPage: "host-homes",
        isLoggedIn: req.isLoggedIn || false,
        user: req.session.user,
      });
    })
    .catch((err) => console.log(err));
};

// ADD HOME
exports.postAddHome = (req, res, next) => {
  console.log("BODY:", req.body);
  console.log("FILE:", req.file);

  if (req.file) {
    console.log("Uploaded Path:", req.file.path);
    console.log("Uploaded Filename:", req.file.filename);
  } else {
    console.log("No file uploaded");
  }

  const { houseName, price, location, rating, description } = req.body;

  const home = new Home({
    houseName,
    price,
    location,
    rating,
    description,
    photo: req.file ? "/uploads/" + req.file.filename : "",
  });

  home
    .save()
    .then((result) => {
      console.log("Home added successfully");
      console.log(result);

      res.redirect("/host/host-home-list");
    })
    .catch((err) => console.log(err));
};

exports.postEditHome = (req, res, next) => {
  const { id, houseName, price, location, rating, description } = req.body;

  Home.findById(id)
    .then((home) => {
      if (!home) {
        return res.redirect("/host/host-home-list");
      }

      home.houseName = houseName;
      home.price = price;
      home.location = location;
      home.rating = rating;
      home.description = description;

      if (req.file) {
        // Delete old image
        if (home.photo) {
          const oldImagePath = path.join(
            __dirname,
            "..",
            "public",
            home.photo
          );

          if (fs.existsSync(oldImagePath)) {
            fs.unlink(oldImagePath, (err) => {
              if (err) {
                console.log("Error deleting old image:", err);
              } else {
                console.log("Old image deleted");
              }
            });
          }
        }

        // Save new image path
        home.photo = "/uploads/" + req.file.filename;
      }

      return home.save();
    })
    .then(() => {
      res.redirect("/host/host-home-list");
    })
    .catch((err) => console.log(err));
};

exports.postDeleteHome = (req, res, next) => {
  const homeId = req.params.homeId;

  Home.findById(homeId)
    .then((home) => {
      if (!home) {
        return res.redirect("/host/host-home-list");
      }

      if (home.photo) {
        const imagePath = path.join(
          __dirname,
          "..",
          "public",
          home.photo
        );

        if (fs.existsSync(imagePath)) {
          fs.unlink(imagePath, (err) => {
            if (err) {
              console.log("Error deleting image:", err);
            } else {
              console.log("Image deleted");
            }
          });
        }
      }

      return Home.findByIdAndDelete(homeId);
    })
    .then(() => {
      console.log("Home deleted successfully");
      res.redirect("/host/host-home-list");
    })
    .catch((err) => console.log(err));
};