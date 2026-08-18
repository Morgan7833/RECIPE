const User = require("../models/userModel");
const route = require("express").Router();
const passport = require("passport");


route.get("/login", (req, res) => {
    if (req.isAuthenticated()) return res.redirect("/recipe");
    res.render("login", {
        error: null,
        success: req.query.registered ? "Account created! You can log in now." : null,
    });
});

route.get("/register", (req, res) => {
    return res.status(200).render("register", {
        error: null,
        success: null,
        values: {},
    });
});

route.post("/register", async(req, res) => {
    const { username, email, password } = req.body || {};

    if (!username || !email || !password) {
        return res.status(400).render("register", {
            error: "All fields are required",
            success: null,
            values: { username, email },
        });
    }

    if (password.length < 6) {
        return res.status(400).render("register", {
            error: "Password must be at least 6 characters",
            success: null,
            values: { username, email },
        });
    }

    try {
        const existing = await User.findOne({ email: email.toLowerCase().trim() });
        if (existing) {
            return res.status(400).render("register", {
                error: "Email already registered",
                success: null,
                values: { username, email },
            });
        }

        await User.create({ username, email, password });
        res.redirect("/user/login?registered=1");
    } catch (error) {
        console.error(error);
        res.status(500).render("register", {
            error: "Something went wrong. Please try again.",
            success: null,
            values: { username, email },
        });
    }
});

route.post("/login", (req, res, next) => {
    const { email, password } = req.body || {};

    if (!email || !password) {
        return res.status(400).render("login", {
            error: "All fields are required",
            success: null,
        });
    }

    passport.authenticate("local", (err, user, info) => {
        if (err) return next(err);

        if (!user) {
            return res.status(400).render("login", {
                error: info.message,
                success: null,
            });
        }

        req.logIn(user, (loginErr) => {
            if (loginErr) return next(loginErr);
            res.redirect("/recipe");
        });
    })(req, res, next);
});

route.post("/logout", (req, res, next) => {
    req.logout((err) => {
        if (err) return next(err);
        res.redirect("/user/login");
    });
});

module.exports = route;