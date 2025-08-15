// jwtAuth.js
const passport = require("passport");

// Middleware to protect routes
const jwtAuth = (req, res, next) => {
  passport.authenticate("jwt", { session: false }, (err, user, info) => {
    if (err) return next(err);
    if (!user) return res.status(401).json({ message: info?.message || "Unauthorized" });

    req.user = user; // attach user to request
    next();
  })(req, res, next);
};

module.exports = jwtAuth;
