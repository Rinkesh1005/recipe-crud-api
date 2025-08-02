const express = require("express");
const app = express();
const { initializeDatabase } = require("./db/db.connect");
const Recipe = require("./models/recipe.models");

app.use(express.json());

initializeDatabase();

// to create a recipes

const createRecipe = async (recipeData) => {
  try {
    const newRecipe = new Recipe(recipeData);
    await newRecipe.save();
    return newRecipe;
  } catch (error) {
    console.log("Error in inserting recipes data", error.message);
    throw error;
  }
};

app.post("/recipes", async (req, res) => {
  try {
    const newRecipes = await createRecipe(req.body);
    if (
      !newRecipes.title ||
      !newRecipes.author ||
      !newRecipes.difficulty ||
      !newRecipes.prepTime ||
      !newRecipes.cookTime ||
      newRecipes.ingredients.length === 0 ||
      newRecipes.instructions.length === 0 ||
      !newRecipes.imageUrl
    ) {
      res.status(400).json({ error: "All fields are required." });
    } else {
      res.status(201).json({ message: "Recipe created succesfully." });
    }
  } catch (error) {
    res.status(500).json({ error: "Failed to create new recipe", error });
  }
});

// to get all recipes

const getAllRecipes = async () => {
  try {
    const recipes = await Recipe.find();
    return recipes;
  } catch (error) {
    console.log("Error in getting recipes details", error.message);
    throw error;
  }
};

app.get("/recipes", async (req, res) => {
  try {
    const recipes = await getAllRecipes();
    if (recipes.length !== 0) {
      res.status(200).json(recipes);
    } else {
      res.status(404).json({ error: "No recipes found." });
    }
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch recipes data" });
  }
});

// to get recipes details by title

const getRecipesByTitle = async (recipeTitle) => {
  try {
    const recipe = await Recipe.findOne({ title: recipeTitle });
    return recipe;
  } catch (error) {
    console.log("Error in getting recipes details", error.message);
    throw error;
  }
};

app.get("/recipes/:title", async (req, res) => {
  try {
    const { title } = req.params;
    if (!title) {
      return res.status(400).json({ error: "Recipe title is required." });
    }

    const recipe = await getRecipesByTitle(title);

    if (!recipe) {
      res.status(404).json({ error: "No recipe found with this title." });
    } else {
      res.status(200).json(recipe);
    }
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch recipes data by title" });
  }
});

// to get recipe details by its author

const getRecipesByAuthor = async (authorName) => {
  try {
    const recipes = await Recipe.find({ author: authorName });
    return recipes;
  } catch (error) {
    console.log("Error in getting recipes by author:", error.message);
    throw error;
  }
};

app.get("/recipes/author/:authorName", async (req, res) => {
  try {
    const { authorName } = req.params;
    if (!authorName) {
      return res.status(400).json({ error: "Author name is required." });
    }

    const recipes = await getRecipesByAuthor(authorName);

    if (recipes.length === 0) {
      res.status(404).json({ error: "No recipes found with this author." });
    } else {
      res.status(200).json(recipes);
    }
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch recipes by author." });
  }
});

// to get recipes details by difficulty level

const getEasyRecipes = async (difficultyLevel) => {
  try {
    const recipes = await Recipe.find({ difficulty: difficultyLevel });
    return recipes;
  } catch (error) {
    console.log("Error in getting easy recipes:", error.message);
    throw error;
  }
};

app.get("/recipes/difficulty/:difficultyLevel", async (req, res) => {
  try {
    const { difficultyLevel } = req.params;
    if (!difficultyLevel) {
      return res.status(400).json({ error: "Difficulty level is required." });
    }
    const easyRecipes = await getEasyRecipes(difficultyLevel);

    if (easyRecipes.length === 0) {
      res.status(404).json({ error: "No recipes found with Easy difficulty." });
    } else {
      res.status(200).json(easyRecipes);
    }
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch Easy recipes." });
  }
});

// to update recipe's difficulty level

const updateRecipeDifficultyById = async (recipeId, dataToUpdate) => {
  try {
    const updatedRecipe = await Recipe.findByIdAndUpdate(
      recipeId,
      { difficulty: dataToUpdate },
      { new: true }
    );
    return updatedRecipe;
  } catch (error) {
    console.log("Error in updating recipe's difficulty by id", error.message);
    throw error;
  }
};

app.put("/recipes/:recipeId", async (req, res) => {
  try {
    const { recipeId } = req.params;
    const { difficulty } = req.body;
    if (!difficulty) {
      return res
        .status(400)
        .json({ error: "New difficulty level is required." });
    }

    const updatedRecipe = await updateRecipeDifficultyById(
      recipeId,
      difficulty
    );
    if (!updatedRecipe) {
      res.status(404).json({ error: "Recipe not found" });
    } else {
      res.status(200).json({
        message: "Recipe updated successfully",
        recipe: updatedRecipe,
      });
    }
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch recipes by id." });
  }
});

// to update recipe's prep and cook by title

const updatePrepAndCookTimeByTitle = async (
  recipeTitle,
  recipePrepTime,
  recipeCookTime
) => {
  try {
    const updatedRecipe = await Recipe.findOneAndUpdate(
      { title: recipeTitle },
      {
        prepTime: recipePrepTime,
        cookTime: recipeCookTime,
      },
      { new: true }
    );
    return updatedRecipe;
  } catch (error) {
    console.log(
      "Error updating prepTime and cookTime by title:",
      error.message
    );
    throw error;
  }
};

app.put("/recipes/updateTime/:title", async (req, res) => {
  try {
    const { title } = req.params;
    const { prepTime, cookTime } = req.body;

    if (!prepTime || !cookTime) {
      return res
        .status(400)
        .json({ error: "Both prepTime and cookTime are required." });
    }

    const updatedRecipe = await updatePrepAndCookTimeByTitle(
      title,
      prepTime,
      cookTime
    );

    if (!updatedRecipe) {
      res.status(404).json({ error: "Recipe not found" });
    } else {
      res.status(200).json({
        message: "Recipe updated successfully",
        recipe: updatedRecipe,
      });
    }
  } catch (error) {
    res.status(500).json({ error: "Failed to update recipe times." });
  }
});

// to delete recipe by id

const deleteRecipeById = async (recipeId) => {
  try {
    const deletedRecipe = await Recipe.findByIdAndDelete(recipeId);
    return deletedRecipe;
  } catch (error) {
    console.log("Error in deleting recipe by ID:", error.message);
    throw error;
  }
};

app.delete("/recipes/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const deletedRecipe = await deleteRecipeById(id);

    if (!deletedRecipe) {
      return res.status(404).json({ error: "Recipe not found" });
    }

    res.status(200).json({
      message: "Recipe deleted successfully",
      recipe: deletedRecipe,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete recipe" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on ${PORT} port.`);
});
