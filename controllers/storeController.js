const Favourite = require("../models/favourite");
const Home = require("../models/home");

// GET INDEX
exports.getIndex = (req, res, next) => {
  console.log("isLoggedIn:", req.session);
  Home.find()
    .then((registeredHomes) => {
      res.render("store/index", {
        registeredHomes,
        pageTitle: "airbnb Home",
        currentPage: "index",
        isLoggedIn: req.isLoggedIn,
      });
    })
    .catch((err) => console.log(err));
};

// GET HOMES LIST
exports.getHomes = (req, res, next) => {
  Home.find()
    .then((registeredHomes) => {
      res.render("store/home-list", {
        registeredHomes,
        pageTitle: "Homes List",
        currentPage: "Home",
        isLoggedIn: req.isLoggedIn,
      });
    })
    .catch((err) => console.log(err));
};

// BOOKINGS PAGE
exports.getBookings = (req, res, next) => {
  res.render("store/bookings", {
    pageTitle: "My Bookings",
    currentPage: "bookings",
    isLoggedIn: req.isLoggedIn,
  });
};

// GET FAVOURITES
exports.getFavouriteList = (req, res, next) => {
  Favourite.find()
    .populate("houseId")
    .then((favourites) => {
      const favouriteHomes = favourites.map((fav) => fav.houseId);

      res.render("store/favourite-list", {
        favouriteHomes,
        pageTitle: "My Favourites",
        currentPage: "favourites",
        isLoggedIn: req.isLoggedIn,
      });
    })
    .catch((err) => console.log(err));
};

// ADD TO FAVOURITES
exports.postAddToFavourite = async (req, res) => {
  try {
    const homeId = req.body.id;

    const fav = await Favourite.findOne({ houseId: homeId });

    if (!fav) {
      await Favourite.create({ houseId: homeId });
      console.log("Favourite added");
    } else {
      console.log("Already marked as favourite");
    }

    res.redirect("/favourites");
  } catch (err) {
    console.log(err);
    res.redirect("/favourites");
  }
};

// REMOVE FROM FAVOURITES
exports.postRemoveFromFavourite = (req, res, next) => {
  const homeId = req.params.homeId;

  Favourite.findOneAndDelete({ houseId: homeId })
    .then((result) => {
      console.log("Fav Removed:", result);
    })
    .catch((err) => {
      console.log("Error while removing favourite:", err);
    })
    .finally(() => {
      res.redirect("/favourites");
    });
};

// GET HOME DETAILS
exports.getHomeDetails = (req, res, next) => {
  const homeId = req.params.homeId;

  Home.findById(homeId)
    .then((home) => {
      if (!home) {
        console.log("Home not found");
        return res.redirect("/homes");
      }

      res.render("store/home-detail", {
        home,
        pageTitle: "Home Detail",
        currentPage: "Home",
        isLoggedIn: req.isLoggedIn,
      });
    })
    .catch((err) => console.log(err));
};