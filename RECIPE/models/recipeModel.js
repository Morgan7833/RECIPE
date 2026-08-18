const mongoose = require("mongoose");


const recipeSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, "Title is required"],
        trim: true
    },
    description: {
        type: String,
        required: [true, "Description is required"]
    },
    ingredients: {
        type: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "Ingredients"
        }],

        validate: {
            validator: (v) => Array.isArray(v) && v.length > 0,
            message: "A recipe must contain at least one ingredient."
        }
    },
    image: {
        type: String,
        required: [true, "Image URL is required"]
    }
}, { timestamps: true });

module.exports = mongoose.model("Recipe", recipeSchema);