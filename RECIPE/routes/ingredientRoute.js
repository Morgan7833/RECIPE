const express = require("express")
const route = express.Router()
const Ingredient = require("../models/ingredientsModel")
const upload = require("../config/multerConfig")

// HTML page: manage ingredients (list + edit/delete actions)
route.get("/manage", async(req, res) => {
    const data = await Ingredient.find().sort({ title: 1 })
    return res.status(200).render("ingredients", { data })
})

// HTML page: form to add a new ingredient
route.get("/new", (req, res) => {
    return res.status(200).render("newIngredient")
})

// HTML page: form to edit an existing ingredient
route.get("/:id/edit", async(req, res) => {
    const data = await Ingredient.findById(req.params.id)
    if (!data) return res.status(404).send("Ingredient not found")
    return res.status(200).render("editIngredient", { data })
})

// JSON API: list all ingredients
route.get("/", async(req, res) => {
    const data = await Ingredient.find()
    return res.status(200).json(data)
})

// Create ingredient(s).
// Supports two shapes:
//  - JSON array body -> bulk insert (existing API behaviour)
//  - multipart/form-data (title, description, image file) -> single ingredient from the "Add Ingredient" form
route.post("/", upload.single("image"), async(req, res) => {
    try {
        if (Array.isArray(req.body)) {
            const items = req.body;

            if (items.length === 0) {
                return res.status(400).send("Payload must be a non-empty array of ingredients.");
            }
            const isValid = items.every(
                item => item.title && item.description && item.image
            );

            if (!isValid) {
                return res.status(400).send("Every ingredient in the array must have a title, description, and image.");
            }
            const createdIngredients = await Ingredient.insertMany(items);
            return res.status(201).json(createdIngredients);
        }

        const { title, description } = req.body || {};
        let image = req.body && req.body.image;

        if (req.file) {
            image = `/uploads/avatars/${req.file.filename}`;
        }

        if (!title || !description || !image) {
            return res.status(400).send("Title, description, and image are required.");
        }

        const created = await Ingredient.create({ title, description, image });

        if (req.accepts(["html", "json"]) === "html") {
            return res.status(201).redirect("/ingredient/manage");
        }
        return res.status(201).json(created);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
});

// Update a single ingredient
route.put("/:id", upload.single("image"), async(req, res) => {
    try {
        const { title, description } = req.body || {};
        const update = { title, description };

        if (req.file) {
            update.image = `/uploads/avatars/${req.file.filename}`;
        } else if (req.body && req.body.image) {
            update.image = req.body.image;
        }

        const updated = await Ingredient.findByIdAndUpdate(req.params.id, update, {
            runValidators: true,
            new: true,
        });
        if (!updated) return res.status(404).send("Ingredient not found");

        return res.status(200).redirect("/ingredient/manage");
    } catch (error) {
        return res.status(400).send(error.message || "Failed to update ingredient");
    }
});

// Delete a single ingredient
route.delete("/:id", async(req, res) => {
    try {
        const deleted = await Ingredient.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).send("Ingredient not found");
        return res.status(200).redirect("/ingredient/manage");
    } catch (error) {
        return res.status(500).send("Failed to delete ingredient");
    }
});

module.exports = route