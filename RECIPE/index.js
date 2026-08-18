const express = require("express")
const path = require("path")
const mongoose = require("mongoose")
const recipeRoute = require("./routes/recipeRoute")
const ingredientRoute = require("./routes/ingredientRoute")
const methodOverride = require("method-override")
const flash = require("express-flash")
const userRoute = require("./routes/userRoute")
const { isAuthenticated } = require("./middleware/authMiddleware")
const passport = require("passport")
const session = require("express-session")
const innitialize = require("./config/passportConfig")


const app = express()
const port = 5000
innitialize(passport)
mongoose.connect("mongodb://localhost:27017/recipe")
    .then(() => {
        console.log("database connected")
    }).catch((err) => {
        console.log(err)
    })


app.use(express.static("./public"))
app.use("/uploads", express.static(path.join(__dirname, "uploads")))
app.use(methodOverride('_method'))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.set("view engine", "ejs")

app.use(
    session({
        secret: process.env.SESSION_SECRET || "your-secret-key-change-in-production",
        resave: false,
        saveUninitialized: false,
    })
);

app.use(flash())

app.use(passport.initialize());
app.use(passport.session());
app.use((req, res, next) => {
    res.locals.user = req.user;
    next();
});


app.use("/recipe", isAuthenticated, recipeRoute)
app.use("/ingredient", isAuthenticated, ingredientRoute)
app.use("/user", userRoute)
app.get("/", (req, res) => {
    res.redirect("/recipe")
})




app.listen(port, () => {
    console.log(`server listening on port ${port}`)
})