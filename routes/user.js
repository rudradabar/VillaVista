const express = require("express");
const router = express.Router();
const passport = require("passport");
const wrapAsync = require("../utils/wrapAsync.js");
const { saveRedirectUrl } = require("../middleware.js");
const userController = require("../controller/user.js");

router.route("/signup")
  .get(userController.rendersignUpForm)
  .post(wrapAsync(userController.signUpUser));

router.route("/login")
  .get(userController.renderloginForm)
  .post(saveRedirectUrl, passport.authenticate("local", {
    failureRedirect: "/login",
    failureFlash: "Username or password was incorrect.",
  }), userController.login);

router.get("/logout", userController.logout);

router.get("/auth/google", (req, res, next) => {
  if (!req.app.get("googleAuthEnabled")) {
    req.flash("error", "Google sign-in is not configured yet. Use your username and password instead.");
    return res.redirect("/login");
  }
  next();
}, passport.authenticate("google", { scope: ["profile", "email"] }));

router.get("/auth/google/callback", (req, res, next) => {
  if (!req.app.get("googleAuthEnabled")) return res.redirect("/login");
  next();
}, passport.authenticate("google", { failureRedirect: "/login", failureFlash: true }), (req, res) => {
  req.flash("success", "Welcome to VillaVista.");
  const destination = req.session.redirectUrl || "/listings";
  delete req.session.redirectUrl;
  res.redirect(destination);
});

module.exports = router;
