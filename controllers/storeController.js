const Favourite = require("../models/favourite");
const Home = require("../models/home");

// GET INDEX
exports.getIndex = (req, res, next) => {
  Home.find().then((registeredHomes) => {
    res.render("store/index", {
      registeredHomes: registeredHomes,
      pageTitle: "airbnb Home",
      currentPage: "index",
    });
  }).catch(err => console.log(err));
};


// GET HOMES LIST
exports.getHomes = (req, res, next) => {
  Home.find().then((registeredHomes) => {
    res.render("store/home-list", {
      registeredHomes: registeredHomes,
      pageTitle: "Homes List",
      currentPage: "Home",
    });
  }).catch(err => console.log(err));
};


// BOOKINGS PAGE
exports.getBookings = (req, res, next) => {
  res.render("store/bookings", {
    pageTitle: "My Bookings",
    currentPage: "bookings",
  });
};


exports.getFavouriteList = (req, res, next) => {
    Favourite.find().then((favourites) => {
        favourites = favourites.map((fav) => fav.houseId.toString());
        Home.find().then((registeredHomes) => {
            console.log(favourites, registeredHomes);
            const favouriteHomes = registeredHomes.filter((home) =>
                favourites.includes(home._id.toString())
            );
            res.render("store/favourite-list", {
                favouriteHomes: favouriteHomes,
                pageTitle: "My Favourites",
                currentPage: "favourites",
            });
        });
    });
};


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
    .then(result => {
      console.log("Fav Removed: ", result);
    })
    .catch(err => {
      console.log("Error while removing favourite: ", err);
    })
    .finally(() => {
      res.redirect("/favourites");
    });
};


// GET HOME DETAILS (FIXED IMPORTANT BUG HERE
exports.getHomeDetails = (req, res, next) => {
  const homeId = req.params.homeId;

  Home.findById(homeId)
    .then((home) => {

      if (!home) {
        console.log("Home not found");
        return res.redirect("/homes");
      }

      res.render("store/home-detail", {
        home: home,
        pageTitle: "Home Detail",
        currentPage: "Home",
      });

    })
    .catch(err => console.log(err));
};