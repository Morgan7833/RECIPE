const route = require("express").Router()
const recipe = require("../models/recipeModel")
const ingredients = require("../models/ingredientsModel")
const upload = require("../config/multerConfig")

route.get("/new", async(req, res) => {
    const data = await ingredients.find()
    return res.render('newRecipe', { data: data })
})

route.get("/", async(req, res) => {
    const search = (req.query.search || "").trim()
    const filter = search ?
        { title: { $regex: search, $options: "i" } } :
        {}

    const data = await recipe.find(filter).populate("ingredients").sort({ createdAt: -1 })

    return res.status(200).render("home", { data: data, user: req.user, search: search })
})

route.get("/:id/edit", async(req, res) => {
    const data = await recipe.findById(req.params.id).populate("ingredients")
    if (!data) return res.status(404).send("Recipe not found")
    const allIngredients = await ingredients.find()
    return res.render("edit", { data, allIngredients })
})

route.get("/:id", async(req, res) => {
    const data = await recipe.findById(req.params.id).populate("ingredients")
    if (!data) return res.status(404).send("Recipe not found")
    return res.render("More", { data: data })
})

route.post("/", upload.single("image"), async(req, res) => {
    try {
        const { title, description } = req.body || {};

        if (!title || !description) {
            return res.status(400).send("Title and description are required");
        }
        if (!req.file) {
            return res.status(400).send("Image is required");
        }

        await recipe.create({
            title,
            description,
            ingredients: req.body.ingredients,
            image: `/uploads/avatars/${req.file.filename}`
        });

        return res.status(201).redirect("/recipe");
    } catch (err) {
        return res.status(400).send(err.message || "Failed to create recipe");
    }
})

route.put("/:id", async(req, res) => {
    try {
        const { title, description, ingredients, image } = req.body || {};

        await recipe.findByIdAndUpdate(
            req.params.id,
            { title, description, ingredients, image },
            { runValidators: true, new: true }
        );

        return res.status(200).redirect("/recipe");
    } catch (err) {
        return res.status(400).send(err.message || "Failed to update recipe");
    }
})


route.delete("/delete/:id", async(req, res, next) => {
    try {
        await recipe.findByIdAndDelete(req.params.id);
        return res.status(200).redirect("/recipe");
    } catch (error) {
        console.error("Mongoose Error:", error.message);
        return res.status(500).send("Database error occurred");
    }
});


module.exports = route
