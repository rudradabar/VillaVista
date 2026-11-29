require("dotenv").config();

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const methodOverride = require("method-override");
const path = require("path");
const ExpressError = require("./utils/ExpressError.js");
const ejsMate = require("ejs-mate");
const session = require("express-session");
const { MongoStore } = require("connect-mongo");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const User = require("./models/user.js");

const listingRouter = require("./routes/listing.js");
const categoryRouter = require("./routes/category.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");
const searchRouter = require("./routes/search.js");
const bookingRouter = require("./routes/booking.js");

app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");
app.engine("ejs", ejsMate);
if (process.env.NODE_ENV === "production") app.set("trust proxy", 1);
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));

const sessionSecret = process.env.SESSION_SECRET || "villavista-local-development-secret-change-before-deploy";
const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/wanderlust";
if (process.env.NODE_ENV === "production" && !process.env.SESSION_SECRET) {
  throw new Error("SESSION_SECRET must be set in production.");
}
app.use(session({
  store: MongoStore.create({
    mongoUrl: mongoUri,
    collectionName: "sessions",
    ttl: 7 * 24 * 60 * 60,
  }),
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    secure: process.env.NODE_ENV === "production",
  },
}));
app.use(flash());
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && process.env.GOOGLE_CALLBACK_URL) {
  app.set("googleAuthEnabled", true);
  passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL,
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      const email = profile.emails?.[0]?.value?.trim().toLowerCase();
      if (!email) return done(new Error("Google did not provide an email address"));
      if (profile._json?.email_verified === false) {
        return done(new Error("Google sign-in requires a verified email address"));
      }

      let user = await User.findOne({ $or: [{ googleId: profile.id }, { email }] });
      if (user?.googleId && user.googleId !== profile.id) {
        return done(new Error("This email is already linked to a different Google account"));
      }
      if (user && !user.googleId) {
        user.googleId = profile.id;
        await user.save();
      }
      if (!user) {
        const baseUsername = (email.split("@")[0].replace(/[^a-z0-9_.-]/gi, "").slice(0, 24) || "googleuser");
        let username = baseUsername;
        let suffix = 1;
        while (await User.exists({ username })) {
          const suffixText = String(suffix++);
          username = `${baseUsername.slice(0, 30 - suffixText.length)}${suffixText}`;
        }
        user = await User.create({ googleId: profile.id, email, username });
      }
      return done(null, user);
    } catch (error) {
      return done(error);
    }
  }));
} else app.set("googleAuthEnabled", false);

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.currUser = req.user;
  res.locals.mapToken = process.env.MAP_TOKEN || "";
  res.locals.googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && process.env.GOOGLE_CALLBACK_URL);
  next();
});

app.get("/", (req, res) => res.redirect("/listings"));
app.use("/listings", listingRouter);
app.use("/listings/:id", reviewRouter);
app.use("/", userRouter);
app.use("/", categoryRouter);
app.use("/search", searchRouter);
app.use("/bookings", bookingRouter);

app.use((req, res, next) => next(new ExpressError(404, "Page not found")));
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const badUpload = err.code === "LIMIT_FILE_SIZE" || err.message === "Please upload an image file.";
  const statusCode = Number(err.statusCode) || (err.name === "CastError" ? 404 : badUpload ? 400 : 500);
  if (statusCode >= 500) console.error(err);
  res.status(statusCode).render("error.ejs", {
    message: statusCode >= 500 ? "Something went wrong. Please try again." : badUpload ? "Choose an image under 5 MB." : err.message,
  });
});

const port = Number(process.env.PORT) || 3003;

async function start() {
  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB");
  app.listen(port, () => console.log(`VillaVista running at http://localhost:${port}`));
}

if (require.main === module) {
  start().catch((error) => {
    console.error("Could not start VillaVista:", error.message);
    process.exitCode = 1;
  });
}

module.exports = { app, start };
