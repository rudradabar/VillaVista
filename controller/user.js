const User = require("../models/user.js");

module.exports.rendersignUpForm = (req, res) => res.render("user/signup.ejs");
module.exports.renderloginForm = (req, res) => res.render("user/login.ejs");

module.exports.signUpUser = async (req, res, next) => {
  try {
    const username = String(req.body.username || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (username.length < 3 || !email || password.length < 8) {
      req.flash("error", "Enter a username, a valid email, and a password with at least 8 characters.");
      return res.redirect("/signup");
    }
    const existingUser = await User.findOne({ $or: [{ username }, { email }] });
    if (existingUser) {
      req.flash("error", "That username or email is already registered. Please log in instead.");
      return res.redirect("/signup");
    }
    const user = await User.register(new User({ username, email }), password);
    req.login(user, (error) => {
      if (error) return next(error);
      req.flash("success", "Welcome to VillaVista.");
      res.redirect("/listings");
    });
  } catch (error) {
    if (error.name === "MongoServerError" && error.code === 11000) {
      req.flash("error", "That username or email is already registered.");
      return res.redirect("/signup");
    }
    next(error);
  }
};

module.exports.login = (req, res) => {
  req.flash("success", "Welcome back.");
  res.redirect(res.locals.redirectUrl || "/listings");
};

module.exports.logout = (req, res, next) => {
  req.logout((error) => {
    if (error) return next(error);
    req.flash("success", "You are logged out.");
    res.redirect("/listings");
  });
};
