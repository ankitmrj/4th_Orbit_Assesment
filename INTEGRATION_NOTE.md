# Integration Note

## Approach: Keyword Heuristic Pipeline

This project uses a fully documented keyword heuristic for nutrition estimation. No external API key is required.

## Pipeline

```
Input: dish name string  (e.g. "Paneer Paratha")
  ↓
Step 1 — Tokenise
  words = ["paneer", "paratha"]

Step 2 — Ingredient detection
  "paneer" → protein:high, fat:medium, carbs:low, baseCal:265
  "paratha" → protein:low, fat:medium, carbs:high, baseCal:200

Step 3 — Aggregate calories
  totalCal = 200 (base) + (265 × 0.4) + (200 × 0.4) = 200 + 106 + 80 = 386 kcal

Step 4 — Cooking method modifiers
  No method keyword detected → no modifier

Step 5 — Health score
  protein:high → +1.2 × 3 = +3.6
  fat:medium   → -0.8 × 2 = -1.6
  carbs:high   → -0.2 × 3 = -0.6
  base 5.5 → averaged iteratively → ~6.8 / 10

Step 6 — Auto-tags
  Veg: ✅ (no meat keywords)
  High Protein: ✅ (protein:high detected)
  Low Calorie: ✗ (386 > 200 threshold)
  Healthy: ✗ (score < 7)

Output: { calories: 386, healthScore: 6.8, tags: ["Veg", "High Protein"],
          explanation: "Detected: paneer, paratha → protein:high, fat:medium" }
```

## Sample Outputs

| Dish | Calories | Health Score | Tags |
|---|---|---|---|
| Paneer Paratha | ~386 kcal | 6.8/10 | Veg, High Protein |
| Chicken Biryani | ~520 kcal | 6.2/10 | High Protein |
| Dal Tadka | ~280 kcal | 7.4/10 | Veg, Healthy |
| Steamed Idli | ~140 kcal | 8.1/10 | Veg, Low Calorie, Healthy |
| Deep Fried Aloo | ~310 kcal | 4.2/10 | Veg |
| Palak Chicken | ~380 kcal | 7.0/10 | High Protein, Healthy |

## Trade-offs

**Pros**
- Zero cost, zero API dependency
- Fully deterministic — same dish always gives same result
- Human-readable explanation on every dish card
- Covers 40+ common Indian ingredients and 10+ cooking methods

**Cons**
- Cannot analyse dish images (only text)
- Does not account for portion sizes or regional variations
- Multi-word ingredient names (e.g. "shahi paneer") may need exact token matching

## How I Would Improve It With More Time / Budget

1. **OpenAI Vision API**: Send the dish image → ask GPT-4o to identify ingredients → feed into the same scoring pipeline. Adds image analysis without replacing the transparent scoring logic.
2. **Nutritionix API**: Map detected ingredients to a real nutrition database for accurate macro values.
3. **User feedback loop**: Let residents rate dish accuracy → fine-tune ingredient weights over time.
4. **LLM ingredient extraction**: Use a small language model to extract ingredients from free-text dish descriptions, not just dish names.
