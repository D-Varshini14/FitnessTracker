from rest_framework import generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Profile
from .serializers import ProfileSerializer


class MyProfileView(generics.RetrieveUpdateAPIView):
    """GET/PUT/PATCH /api/profile/me/ - the logged-in user's profile."""

    serializer_class = ProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        profile, _ = Profile.objects.get_or_create(user=self.request.user)
        return profile


class NutritionRecommendationsView(APIView):
    """GET /api/profile/recommendations/ - returns goal-tailored nutrition advice & suggested meals."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        profile, _ = Profile.objects.get_or_create(user=request.user)
        goal = profile.fitness_goal
        cals = profile.target_calories
        protein = profile.target_protein_g
        carbs = profile.target_carbs_g
        fats = profile.target_fats_g
        fiber = profile.target_fiber_g
        water = profile.target_water_ml

        # Advice generator
        advice = []
        if goal == Profile.FitnessGoal.WEIGHT_LOSS:
            advice.append(f"Targeting a moderate daily caloric deficit of 500 kcal ({cals} kcal/day) for sustainable fat loss.")
            advice.append(f"High protein intake ({protein}g/day) is set to preserve lean muscle mass while losing weight.")
            advice.append(f"Ensure at least {fiber}g of dietary fiber daily for optimal digestion and satiety.")
        elif goal == Profile.FitnessGoal.MUSCLE_GAIN:
            advice.append(f"Targeting a clean caloric surplus of 400 kcal ({cals} kcal/day) for muscle hypertrophy.")
            advice.append(f"Aim for {protein}g protein distributed evenly across 4-5 meals throughout the day.")
            advice.append(f"Fuel heavy workouts with complex carbohydrates ({carbs}g/day).")
        else:
            advice.append(f"Maintain balance with {cals} kcal/day based on your current TDEE ({profile.tdee or 2000} kcal).")
            advice.append(f"Keep macronutrient ratio aligned with your activity level.")

        advice.append(f"Drink at least {water / 1000:.1f}L of water daily to maintain optimal performance and hydration.")

        # Goal-based meal suggestions
        if goal == Profile.FitnessGoal.WEIGHT_LOSS:
            meals = [
                {
                    "name": "Egg White & Spinach Omelet + Oats",
                    "meal_type": "breakfast",
                    "calories": int(cals * 0.25),
                    "protein_g": round(protein * 0.3, 1),
                    "carbs_g": round(carbs * 0.25, 1),
                    "fats_g": round(fats * 0.2, 1),
                    "fiber_g": round(fiber * 0.3, 1),
                    "description": "3 egg whites, 1 whole egg, spinach, tomatoes, and 40g rolled oats with berries."
                },
                {
                    "name": "Grilled Chicken & Quinoa Power Bowl",
                    "meal_type": "lunch",
                    "calories": int(cals * 0.35),
                    "protein_g": round(protein * 0.35, 1),
                    "carbs_g": round(carbs * 0.35, 1),
                    "fats_g": round(fats * 0.3, 1),
                    "fiber_g": round(fiber * 0.35, 1),
                    "description": "180g grilled chicken breast, 1/2 cup cooked quinoa, steamed broccoli, and avocado slice."
                },
                {
                    "name": "Baked Salmon with Asparagus & Sweet Potato",
                    "meal_type": "dinner",
                    "calories": int(cals * 0.3),
                    "protein_g": round(protein * 0.25, 1),
                    "carbs_g": round(carbs * 0.25, 1),
                    "fats_g": round(fats * 0.35, 1),
                    "fiber_g": round(fiber * 0.25, 1),
                    "description": "160g Atlantic salmon, roasted asparagus with olive oil, and 120g roasted sweet potato."
                },
                {
                    "name": "Greek Yogurt & Almond Snack",
                    "meal_type": "snack",
                    "calories": int(cals * 0.1),
                    "protein_g": round(protein * 0.1, 1),
                    "carbs_g": round(carbs * 0.15, 1),
                    "fats_g": round(fats * 0.15, 1),
                    "fiber_g": round(fiber * 0.1, 1),
                    "description": "150g non-fat Greek yogurt, 10 raw almonds, and cinnamon."
                }
            ]
        elif goal == Profile.FitnessGoal.MUSCLE_GAIN:
            meals = [
                {
                    "name": "Protein Pancake & Banana Power Breakfast",
                    "meal_type": "breakfast",
                    "calories": int(cals * 0.25),
                    "protein_g": round(protein * 0.25, 1),
                    "carbs_g": round(carbs * 0.3, 1),
                    "fats_g": round(fats * 0.2, 1),
                    "fiber_g": round(fiber * 0.25, 1),
                    "description": "Whey protein pancakes topped with peanut butter, sliced banana, and pure maple syrup."
                },
                {
                    "name": "Lean Beef, Brown Rice & Mixed Veggies",
                    "meal_type": "lunch",
                    "calories": int(cals * 0.35),
                    "protein_g": round(protein * 0.35, 1),
                    "carbs_g": round(carbs * 0.35, 1),
                    "fats_g": round(fats * 0.35, 1),
                    "fiber_g": round(fiber * 0.35, 1),
                    "description": "200g 90% lean ground beef, 1.5 cups steamed brown rice, bell peppers, and olive oil."
                },
                {
                    "name": "Chicken Breast Pasta Primavera",
                    "meal_type": "dinner",
                    "calories": int(cals * 0.3),
                    "protein_g": round(protein * 0.3, 1),
                    "carbs_g": round(carbs * 0.25, 1),
                    "fats_g": round(fats * 0.3, 1),
                    "fiber_g": round(fiber * 0.25, 1),
                    "description": "200g grilled chicken, whole wheat pasta, tomato marinara sauce, and parmesan."
                },
                {
                    "name": "Mass Shake: Whey, Peanut Butter & Oats",
                    "meal_type": "snack",
                    "calories": int(cals * 0.1),
                    "protein_g": round(protein * 0.1, 1),
                    "carbs_g": round(carbs * 0.1, 1),
                    "fats_g": round(fats * 0.15, 1),
                    "fiber_g": round(fiber * 0.15, 1),
                    "description": "1 scoop whey, 2 tbsp natural peanut butter, 50g oats blended with whole milk."
                }
            ]
        else:
            meals = [
                {
                    "name": "Avocado Toast with Poached Eggs",
                    "meal_type": "breakfast",
                    "calories": int(cals * 0.25),
                    "protein_g": round(protein * 0.25, 1),
                    "carbs_g": round(carbs * 0.25, 1),
                    "fats_g": round(fats * 0.25, 1),
                    "fiber_g": round(fiber * 0.25, 1),
                    "description": "2 poached eggs on sourdough toast, mashed avocado, and cherry tomatoes."
                },
                {
                    "name": "Turkey & Avocado Whole Wheat Wrap",
                    "meal_type": "lunch",
                    "calories": int(cals * 0.35),
                    "protein_g": round(protein * 0.35, 1),
                    "carbs_g": round(carbs * 0.35, 1),
                    "fats_g": round(fats * 0.35, 1),
                    "fiber_g": round(fiber * 0.35, 1),
                    "description": "Sliced turkey breast, spinach, hummus, and avocado wrapped in whole grain tortilla."
                },
                {
                    "name": "Grilled Cod with Roasted Vegetables",
                    "meal_type": "dinner",
                    "calories": int(cals * 0.3),
                    "protein_g": round(protein * 0.3, 1),
                    "carbs_g": round(carbs * 0.25, 1),
                    "fats_g": round(fats * 0.25, 1),
                    "fiber_g": round(fiber * 0.25, 1),
                    "description": "200g cod fillet baked with lemon herbs, olive oil, zucchini, and roasted potatoes."
                },
                {
                    "name": "Mixed Berries & Cottage Cheese",
                    "meal_type": "snack",
                    "calories": int(cals * 0.1),
                    "protein_g": round(protein * 0.1, 1),
                    "carbs_g": round(carbs * 0.15, 1),
                    "fats_g": round(fats * 0.15, 1),
                    "fiber_g": round(fiber * 0.15, 1),
                    "description": "Low-fat cottage cheese with blueberries and chia seeds."
                }
            ]

        return Response({
            "fitness_goal": goal,
            "bmr": profile.bmr,
            "tdee": profile.tdee,
            "target_calories": cals,
            "target_protein_g": protein,
            "target_carbs_g": carbs,
            "target_fats_g": fats,
            "target_fiber_g": fiber,
            "target_water_ml": water,
            "recommendations": advice,
            "suggested_meals": meals
        })

