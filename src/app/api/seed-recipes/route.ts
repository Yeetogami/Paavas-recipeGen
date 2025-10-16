import { NextRequest, NextResponse } from 'next/server';
import { collection, getDocs, doc, deleteDoc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

// Comprehensive recipe database with all cuisines
const allRecipes = [
  // INDIAN RECIPES
  {
    title: "Butter Chicken",
    description: "Creamy and rich North Indian curry with tender chicken pieces in a tomato-based gravy.",
    haveIngredients: ["chicken", "butter", "cream", "tomatoes", "ginger", "garlic", "garam masala"],
    steps: ["Marinate chicken", "Grill chicken", "Prepare gravy", "Combine and simmer"],
    cuisine: "Indian",
    difficulty: "medium",
    timeMinutes: 60,
    servings: 4,
    dietaryRestrictions: ["non-vegetarian", "gluten-free"],
    nutrition: { calories: 420, protein: 32, carbs: 18, fat: 26 },
    imageUrl: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=800&q=80",
    rating: 4.8,
    tags: ["curry", "popular"]
  },
  {
    title: "Palak Paneer",
    description: "Healthy spinach curry with soft cottage cheese cubes.",
    haveIngredients: ["spinach", "paneer", "onions", "tomatoes", "cream", "spices"],
    steps: ["Blanch spinach", "Prepare gravy", "Add paneer", "Simmer"],
    cuisine: "Indian",
    difficulty: "easy",
    timeMinutes: 35,
    servings: 4,
    dietaryRestrictions: ["vegetarian", "gluten-free"],
    nutrition: { calories: 280, protein: 15, carbs: 14, fat: 20 },
    imageUrl: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800&q=80",
    rating: 4.6,
    tags: ["vegetarian", "healthy"]
  },
  {
    title: "Chicken Biryani",
    description: "Aromatic rice dish layered with spiced chicken.",
    haveIngredients: ["basmati rice", "chicken", "yogurt", "onions", "saffron", "spices"],
    steps: ["Marinate chicken", "Cook rice", "Layer", "Cook on dum"],
    cuisine: "Indian",
    difficulty: "hard",
    timeMinutes: 90,
    servings: 6,
    dietaryRestrictions: ["non-vegetarian", "gluten-free"],
    nutrition: { calories: 480, protein: 28, carbs: 58, fat: 16 },
    imageUrl: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&q=80",
    rating: 4.9,
    tags: ["rice", "biryani"]
  },

  // ITALIAN RECIPES
  {
    title: "Spaghetti Carbonara",
    description: "Classic Roman pasta with eggs, pecorino cheese, and guanciale.",
    haveIngredients: ["spaghetti", "eggs", "pecorino cheese", "guanciale", "black pepper"],
    steps: ["Cook pasta", "Fry guanciale", "Mix eggs and cheese", "Combine quickly"],
    cuisine: "Italian",
    difficulty: "medium",
    timeMinutes: 25,
    servings: 4,
    dietaryRestrictions: ["non-vegetarian"],
    nutrition: { calories: 520, protein: 22, carbs: 58, fat: 24 },
    imageUrl: "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=800&q=80",
    rating: 4.8,
    tags: ["pasta", "classic"]
  },
  {
    title: "Margherita Pizza",
    description: "Classic Neapolitan pizza with tomato, mozzarella, and fresh basil.",
    haveIngredients: ["pizza dough", "tomato sauce", "mozzarella", "basil", "olive oil"],
    steps: ["Prepare dough", "Add sauce", "Add cheese", "Bake at high heat", "Add basil"],
    cuisine: "Italian",
    difficulty: "medium",
    timeMinutes: 45,
    servings: 2,
    dietaryRestrictions: ["vegetarian"],
    nutrition: { calories: 580, protein: 24, carbs: 72, fat: 22 },
    imageUrl: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&q=80",
    rating: 4.9,
    tags: ["pizza", "classic"]
  },
  {
    title: "Chicken Parmigiana",
    description: "Breaded chicken breast topped with marinara and melted cheese.",
    haveIngredients: ["chicken breast", "breadcrumbs", "marinara sauce", "mozzarella", "parmesan"],
    steps: ["Bread chicken", "Fry until golden", "Add sauce and cheese", "Bake until bubbly"],
    cuisine: "Italian",
    difficulty: "medium",
    timeMinutes: 40,
    servings: 4,
    dietaryRestrictions: ["non-vegetarian"],
    nutrition: { calories: 460, protein: 38, carbs: 28, fat: 22 },
    imageUrl: "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=800&q=80",
    rating: 4.7,
    tags: ["chicken", "baked"]
  },
  {
    title: "Risotto alla Milanese",
    description: "Creamy saffron risotto from Milan.",
    haveIngredients: ["arborio rice", "saffron", "white wine", "parmesan", "butter", "stock"],
    steps: ["Toast rice", "Add wine", "Gradually add stock", "Stir constantly", "Finish with butter and cheese"],
    cuisine: "Italian",
    difficulty: "hard",
    timeMinutes: 35,
    servings: 4,
    dietaryRestrictions: ["vegetarian", "gluten-free"],
    nutrition: { calories: 420, protein: 12, carbs: 64, fat: 14 },
    imageUrl: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=800&q=80",
    rating: 4.6,
    tags: ["rice", "creamy"]
  },

  // CHINESE RECIPES
  {
    title: "Kung Pao Chicken",
    description: "Spicy Sichuan stir-fry with chicken, peanuts, and vegetables.",
    haveIngredients: ["chicken", "peanuts", "bell peppers", "soy sauce", "Sichuan peppercorns", "dried chilies"],
    steps: ["Marinate chicken", "Stir-fry chicken", "Add vegetables", "Add sauce", "Toss with peanuts"],
    cuisine: "Chinese",
    difficulty: "medium",
    timeMinutes: 30,
    servings: 4,
    dietaryRestrictions: ["non-vegetarian"],
    nutrition: { calories: 380, protein: 32, carbs: 18, fat: 22 },
    imageUrl: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=800&q=80",
    rating: 4.7,
    tags: ["spicy", "stir-fry"]
  },
  {
    title: "Fried Rice",
    description: "Classic Chinese fried rice with eggs and vegetables.",
    haveIngredients: ["rice", "eggs", "peas", "carrots", "soy sauce", "green onions"],
    steps: ["Use day-old rice", "Scramble eggs", "Stir-fry vegetables", "Add rice", "Season with soy sauce"],
    cuisine: "Chinese",
    difficulty: "easy",
    timeMinutes: 20,
    servings: 4,
    dietaryRestrictions: ["vegetarian"],
    nutrition: { calories: 320, protein: 10, carbs: 52, fat: 8 },
    imageUrl: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=800&q=80",
    rating: 4.5,
    tags: ["rice", "quick"]
  },
  {
    title: "Mapo Tofu",
    description: "Spicy Sichuan tofu in fermented bean sauce.",
    haveIngredients: ["tofu", "ground pork", "doubanjiang", "Sichuan peppercorns", "garlic", "ginger"],
    steps: ["Cube tofu", "Brown pork", "Add sauce", "Add tofu gently", "Simmer and finish with peppercorns"],
    cuisine: "Chinese",
    difficulty: "medium",
    timeMinutes: 25,
    servings: 4,
    dietaryRestrictions: ["non-vegetarian"],
    nutrition: { calories: 280, protein: 22, carbs: 12, fat: 18 },
    imageUrl: "https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?w=800&q=80",
    rating: 4.6,
    tags: ["spicy", "tofu"]
  },
  {
    title: "Sweet and Sour Pork",
    description: "Crispy pork in tangy sweet and sour sauce.",
    haveIngredients: ["pork", "bell peppers", "pineapple", "vinegar", "sugar", "ketchup"],
    steps: ["Cut and batter pork", "Deep fry", "Stir-fry vegetables", "Make sauce", "Combine"],
    cuisine: "Chinese",
    difficulty: "medium",
    timeMinutes: 35,
    servings: 4,
    dietaryRestrictions: ["non-vegetarian"],
    nutrition: { calories: 420, protein: 28, carbs: 48, fat: 14 },
    imageUrl: "https://images.unsplash.com/photo-1526318472351-c75fcf070305?w=800&q=80",
    rating: 4.5,
    tags: ["sweet", "fried"]
  },

  // MEXICAN RECIPES
  {
    title: "Chicken Tacos",
    description: "Authentic Mexican tacos with seasoned chicken and fresh toppings.",
    haveIngredients: ["chicken", "tortillas", "onions", "cilantro", "lime", "chili powder"],
    steps: ["Season chicken", "Cook chicken", "Warm tortillas", "Assemble tacos", "Add toppings"],
    cuisine: "Mexican",
    difficulty: "easy",
    timeMinutes: 25,
    servings: 4,
    dietaryRestrictions: ["non-vegetarian"],
    nutrition: { calories: 380, protein: 28, carbs: 36, fat: 14 },
    imageUrl: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800&q=80",
    rating: 4.8,
    tags: ["tacos", "quick"]
  },
  {
    title: "Beef Burrito",
    description: "Hearty burrito with seasoned beef, rice, and beans.",
    haveIngredients: ["ground beef", "tortillas", "rice", "black beans", "cheese", "salsa"],
    steps: ["Cook beef with spices", "Prepare rice", "Warm beans", "Assemble burrito", "Roll tightly"],
    cuisine: "Mexican",
    difficulty: "easy",
    timeMinutes: 30,
    servings: 4,
    dietaryRestrictions: ["non-vegetarian"],
    nutrition: { calories: 520, protein: 32, carbs: 58, fat: 18 },
    imageUrl: "https://images.unsplash.com/photo-1599974579688-8dbdd335446f?w=800&q=80",
    rating: 4.7,
    tags: ["burrito", "filling"]
  },
  {
    title: "Quesadillas",
    description: "Crispy tortillas filled with melted cheese and optional fillings.",
    haveIngredients: ["tortillas", "cheese", "bell peppers", "onions", "optional chicken"],
    steps: ["Fill tortilla with cheese and fillings", "Fold", "Cook until crispy", "Cut and serve"],
    cuisine: "Mexican",
    difficulty: "easy",
    timeMinutes: 15,
    servings: 2,
    dietaryRestrictions: ["vegetarian"],
    nutrition: { calories: 420, protein: 18, carbs: 38, fat: 22 },
    imageUrl: "https://images.unsplash.com/photo-1613514785940-daed07799d9b?w=800&q=80",
    rating: 4.6,
    tags: ["quick", "cheese"]
  },

  // THAI RECIPES
  {
    title: "Pad Thai",
    description: "Classic Thai stir-fried noodles with tamarind sauce.",
    haveIngredients: ["rice noodles", "shrimp", "eggs", "tamarind paste", "peanuts", "bean sprouts"],
    steps: ["Soak noodles", "Stir-fry protein", "Add noodles and sauce", "Add eggs", "Garnish with peanuts"],
    cuisine: "Thai",
    difficulty: "medium",
    timeMinutes: 25,
    servings: 4,
    dietaryRestrictions: ["non-vegetarian"],
    nutrition: { calories: 450, protein: 24, carbs: 58, fat: 16 },
    imageUrl: "https://images.unsplash.com/photo-1559314809-0d155014e29e?w=800&q=80",
    rating: 4.8,
    tags: ["noodles", "popular"]
  },
  {
    title: "Green Curry",
    description: "Aromatic Thai curry with coconut milk and vegetables.",
    haveIngredients: ["green curry paste", "coconut milk", "chicken", "Thai basil", "vegetables"],
    steps: ["Fry curry paste", "Add coconut milk", "Add chicken", "Add vegetables", "Finish with basil"],
    cuisine: "Thai",
    difficulty: "medium",
    timeMinutes: 30,
    servings: 4,
    dietaryRestrictions: ["non-vegetarian", "gluten-free"],
    nutrition: { calories: 380, protein: 26, carbs: 18, fat: 24 },
    imageUrl: "https://images.unsplash.com/photo-1562565652-a0d8f0c59eb4?w=800&q=80",
    rating: 4.7,
    tags: ["curry", "spicy"]
  },
  {
    title: "Tom Yum Soup",
    description: "Spicy and sour Thai soup with shrimp.",
    haveIngredients: ["shrimp", "lemongrass", "galangal", "lime leaves", "chilies", "mushrooms"],
    steps: ["Boil aromatics", "Add shrimp and mushrooms", "Season with lime and fish sauce", "Add chilies"],
    cuisine: "Thai",
    difficulty: "easy",
    timeMinutes: 20,
    servings: 4,
    dietaryRestrictions: ["non-vegetarian", "gluten-free"],
    nutrition: { calories: 180, protein: 18, carbs: 12, fat: 6 },
    imageUrl: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=800&q=80",
    rating: 4.6,
    tags: ["soup", "spicy"]
  },

  // JAPANESE RECIPES
  {
    title: "Chicken Teriyaki",
    description: "Glazed chicken with sweet and savory teriyaki sauce.",
    haveIngredients: ["chicken", "soy sauce", "mirin", "sake", "sugar", "ginger"],
    steps: ["Marinate chicken", "Pan-fry chicken", "Make teriyaki sauce", "Glaze chicken", "Serve with rice"],
    cuisine: "Japanese",
    difficulty: "easy",
    timeMinutes: 25,
    servings: 4,
    dietaryRestrictions: ["non-vegetarian"],
    nutrition: { calories: 340, protein: 32, carbs: 28, fat: 10 },
    imageUrl: "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=800&q=80",
    rating: 4.7,
    tags: ["chicken", "glazed"]
  },
  {
    title: "Ramen",
    description: "Japanese noodle soup with rich broth and toppings.",
    haveIngredients: ["ramen noodles", "pork belly", "eggs", "green onions", "nori", "broth"],
    steps: ["Prepare broth", "Cook noodles", "Prepare toppings", "Assemble bowl", "Serve hot"],
    cuisine: "Japanese",
    difficulty: "hard",
    timeMinutes: 120,
    servings: 4,
    dietaryRestrictions: ["non-vegetarian"],
    nutrition: { calories: 520, protein: 28, carbs: 68, fat: 16 },
    imageUrl: "https://images.unsplash.com/photo-1617196034183-421b4917c92d?w=800&q=80",
    rating: 4.9,
    tags: ["noodles", "soup"]
  },
  {
    title: "Sushi Rolls",
    description: "Fresh sushi rolls with fish, vegetables, and rice.",
    haveIngredients: ["sushi rice", "nori", "salmon", "avocado", "cucumber", "wasabi"],
    steps: ["Prepare sushi rice", "Lay nori", "Spread rice", "Add fillings", "Roll tightly", "Slice"],
    cuisine: "Japanese",
    difficulty: "hard",
    timeMinutes: 45,
    servings: 4,
    dietaryRestrictions: ["non-vegetarian"],
    nutrition: { calories: 380, protein: 18, carbs: 58, fat: 10 },
    imageUrl: "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=800&q=80",
    rating: 4.8,
    tags: ["sushi", "fresh"]
  },

  // MEDITERRANEAN RECIPES
  {
    title: "Greek Salad",
    description: "Fresh Mediterranean salad with feta cheese and olives.",
    haveIngredients: ["tomatoes", "cucumbers", "onions", "feta cheese", "olives", "olive oil"],
    steps: ["Chop vegetables", "Add cheese and olives", "Dress with olive oil", "Season"],
    cuisine: "Mediterranean",
    difficulty: "easy",
    timeMinutes: 10,
    servings: 4,
    dietaryRestrictions: ["vegetarian", "gluten-free"],
    nutrition: { calories: 220, protein: 8, carbs: 12, fat: 16 },
    imageUrl: "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=800&q=80",
    rating: 4.6,
    tags: ["salad", "healthy"]
  },
  {
    title: "Falafel",
    description: "Crispy chickpea fritters with Middle Eastern spices.",
    haveIngredients: ["chickpeas", "parsley", "cilantro", "garlic", "cumin", "coriander"],
    steps: ["Soak chickpeas", "Blend with herbs and spices", "Form balls", "Deep fry", "Serve with tahini"],
    cuisine: "Mediterranean",
    difficulty: "medium",
    timeMinutes: 30,
    servings: 4,
    dietaryRestrictions: ["vegetarian", "vegan"],
    nutrition: { calories: 320, protein: 14, carbs: 38, fat: 14 },
    imageUrl: "https://images.unsplash.com/photo-1571626173032-e89c0eeece6e?w=800&q=80",
    rating: 4.7,
    tags: ["fried", "chickpeas"]
  },
  {
    title: "Hummus",
    description: "Creamy chickpea dip with tahini and lemon.",
    haveIngredients: ["chickpeas", "tahini", "lemon juice", "garlic", "olive oil", "cumin"],
    steps: ["Cook chickpeas", "Blend with tahini", "Add lemon and garlic", "Drizzle with olive oil"],
    cuisine: "Mediterranean",
    difficulty: "easy",
    timeMinutes: 15,
    servings: 6,
    dietaryRestrictions: ["vegetarian", "vegan", "gluten-free"],
    nutrition: { calories: 180, protein: 6, carbs: 18, fat: 10 },
    imageUrl: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800&q=80",
    rating: 4.5,
    tags: ["dip", "healthy"]
  },

  // AMERICAN RECIPES
  {
    title: "Classic Burger",
    description: "Juicy beef burger with cheese and all the fixings.",
    haveIngredients: ["ground beef", "burger buns", "cheese", "lettuce", "tomato", "onions"],
    steps: ["Form patties", "Grill burgers", "Melt cheese", "Toast buns", "Assemble"],
    cuisine: "American",
    difficulty: "easy",
    timeMinutes: 20,
    servings: 4,
    dietaryRestrictions: ["non-vegetarian"],
    nutrition: { calories: 580, protein: 32, carbs: 42, fat: 32 },
    imageUrl: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=800&q=80",
    rating: 4.8,
    tags: ["burger", "grilled"]
  },
  {
    title: "BBQ Ribs",
    description: "Tender slow-cooked ribs with smoky BBQ sauce.",
    haveIngredients: ["pork ribs", "BBQ sauce", "brown sugar", "paprika", "garlic powder"],
    steps: ["Season ribs", "Slow cook", "Baste with sauce", "Finish on grill"],
    cuisine: "American",
    difficulty: "medium",
    timeMinutes: 180,
    servings: 4,
    dietaryRestrictions: ["non-vegetarian"],
    nutrition: { calories: 620, protein: 42, carbs: 28, fat: 38 },
    imageUrl: "https://images.unsplash.com/photo-1600891964092-4316c288032e?w=800&q=80",
    rating: 4.9,
    tags: ["BBQ", "ribs"]
  },
  {
    title: "Mac and Cheese",
    description: "Creamy baked macaroni and cheese with crispy topping.",
    haveIngredients: ["macaroni", "cheddar cheese", "milk", "butter", "breadcrumbs"],
    steps: ["Cook pasta", "Make cheese sauce", "Combine", "Top with breadcrumbs", "Bake"],
    cuisine: "American",
    difficulty: "easy",
    timeMinutes: 35,
    servings: 6,
    dietaryRestrictions: ["vegetarian"],
    nutrition: { calories: 480, protein: 18, carbs: 52, fat: 22 },
    imageUrl: "https://images.unsplash.com/photo-1546833998-877b37c2e5c6?w=800&q=80",
    rating: 4.7,
    tags: ["pasta", "comfort-food"]
  }
];

export async function POST(request: NextRequest) {
  try {
    const { action } = await request.json();

    if (action !== 'seed') {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    // Delete all existing recipes
    const recipesRef = collection(db, 'recipes');
    const existingRecipes = await getDocs(recipesRef);
    
    console.log(`Deleting ${existingRecipes.size} existing recipes...`);
    const deletePromises = existingRecipes.docs.map(doc => deleteDoc(doc.ref));
    await Promise.all(deletePromises);

    // Add new recipes from all cuisines
    console.log(`Adding ${allRecipes.length} new recipes from all cuisines...`);
    const addPromises = allRecipes.map((recipe, index) => {
      const recipeId = `recipe-${recipe.cuisine.toLowerCase()}-${index + 1}`;
      return setDoc(doc(db, 'recipes', recipeId), recipe);
    });
    await Promise.all(addPromises);

    return NextResponse.json({
      success: true,
      message: `Successfully added ${allRecipes.length} recipes from all cuisines`,
      count: allRecipes.length
    });
  } catch (error) {
    console.error('Error seeding recipes:', error);
    return NextResponse.json(
      { error: 'Failed to seed recipes', details: String(error) },
      { status: 500 }
    );
  }
}