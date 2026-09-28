
const Home = require("../models/home");
const User = require("../models/user");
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
        user: req.session.user,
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
        user: req.session.user,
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
    user: req.session.user,
  });
};

exports.getFavouriteList = async (req, res, next) => {
  try {
    const user = await User.findById(req.session.user._id)
      .populate("favourites");

    res.render("store/favourite-list", {
      favouriteHomes: user.favourites,
      pageTitle: "My Favourites",
      currentPage: "favourites",
      isLoggedIn: req.isLoggedIn,
      user: req.session.user,
    });

  } catch (err) {
    console.log(err);
    next(err);
  }
};
// POST ADD TO FAVOURITES
exports.postAddToFavourite = async (req, res, next) => {
  try {
    const homeId = req.body.id;
    const user = await User.findById(req.session.user._id);
    const alreadyAdded = user.favourites.some(
      fav => fav.toString() === homeId
    );
    if (!alreadyAdded) {
      user.favourites.push(homeId);
      await user.save();
    }
    res.redirect("/favourites");

  } catch (err) {
    console.log(err);
    next(err);
  }
};

// REMOVE FROM FAVOURITES
exports.postRemoveFromFavourite = async(req, res, next) => {
  const homeId = req.params.homeId;
  const userId = req.session.user._id;
  const user = await User.findById(userId);
  if(user.favourites.includes(homeId)){
    user.favourites=user.favourites.filter(fav => fav.toString() !== homeId);
    await user.save();
  }
  res.redirect("/favourites");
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
        user: req.session.user,
      });
    })
    .catch((err) => console.log(err));
};
exports.postDeleteHome = async (req, res, next) => {
  try {
    const homeId = req.params.homeId;

    await Home.findByIdAndDelete(homeId);

    await User.updateMany(
      {},
      { $pull: { favourites: homeId } }
    );

    res.redirect("/homes");
  } catch (err) {
    console.log(err);
    next(err);
  }
};