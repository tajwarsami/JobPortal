// passport.js
const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const { Strategy: JWTStrategy, ExtractJwt } = require("passport-jwt");

const User = require("../db/User");
const authKeys = require("./authKeys");

// Helper to remove sensitive keys
const filterUser = (user) => {
  const obj = user._doc || user;
  const { password, __v, ...rest } = obj;
  return rest;
};

// Local Strategy (email/password login)
passport.use(
  new LocalStrategy(
    { usernameField: "email", passReqToCallback: true },
    async (req, email, password, done) => {
      try {
        const user = await User.findOne({ email });
        if (!user) return done(null, false, { message: "User does not exist" });

        await user.login(password); // your custom password check
        return done(null, { ...filterUser(user) });
      } catch (err) {
        return done(null, false, { message: "Password is incorrect." });
      }
    }
  )
);

// JWT Strategy (verify token)
passport.use(
  new JWTStrategy(
    {
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: authKeys.jwtSecretKey,
    },
    async (jwt_payload, done) => {
      try {
        const user = await User.findById(jwt_payload._id);
        if (!user) return done(null, false, { message: "JWT Token does not exist" });
        return done(null, filterUser(user));
      } catch (err) {
        return done(err, false, { message: "Incorrect token" });
      }
    }
  )
);

module.exports = passport;
