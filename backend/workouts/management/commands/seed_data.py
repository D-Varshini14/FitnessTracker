from datetime import date, timedelta
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model

from profiles.models import Profile
from workouts.models import Workout, WorkoutHistory
from nutrition.models import Meal, WaterLog
from weight.models import WeightLog
from challenges.models import Badge, Challenge
from reminders.models import Reminder

User = get_user_model()


class Command(BaseCommand):
    help = "Seeds database with default workouts, badges, challenges, admin & demo users, and sample logs."

    def handle(self, *args, **options):
        self.stdout.write("Seeding FitTrack database...")

        # 1. Admin User
        admin_user, created = User.objects.get_or_create(
            username="admin",
            defaults={"email": "admin@fittrack.com", "role": User.Role.ADMIN, "is_staff": True, "is_superuser": True},
        )
        if created:
            admin_user.set_password("Admin@12345")
            admin_user.save()
            self.stdout.write("Created Admin user: admin / Admin@12345")

        Profile.objects.get_or_create(
            user=admin_user,
            defaults={
                "height_cm": 180,
                "weight_kg": 80,
                "age": 30,
                "gender": "male",
                "activity_level": "very_active",
                "fitness_goal": "muscle_gain",
            },
        )

        # 2. Demo User
        demo_user, created = User.objects.get_or_create(
            username="demo",
            defaults={"email": "demo@fittrack.com", "role": User.Role.USER},
        )
        if created:
            demo_user.set_password("Demo@12345")
            demo_user.save()
            self.stdout.write("Created Demo user: demo / Demo@12345")

        demo_profile, _ = Profile.objects.get_or_create(
            user=demo_user,
            defaults={
                "height_cm": 175,
                "weight_kg": 76.5,
                "target_weight_kg": 72.0,
                "age": 28,
                "gender": "male",
                "activity_level": "moderate",
                "fitness_goal": "weight_loss",
                "daily_step_goal": 10000,
                "weekly_workout_goal": 4,
            },
        )
        demo_profile.height_cm = 175
        demo_profile.weight_kg = 76.5
        demo_profile.target_weight_kg = 72.0
        demo_profile.age = 28
        demo_profile.gender = "male"
        demo_profile.activity_level = "moderate"
        demo_profile.fitness_goal = "weight_loss"
        demo_profile.save()

        # 3. Badges
        badges_data = [
            {"name": "First Step", "code": "first_workout", "description": "Completed your first workout!", "icon": "flame", "category": "workout"},
            {"name": "5 Workouts Completed", "code": "workout_5", "description": "Logged 5 complete workouts.", "icon": "trophy", "category": "workout"},
            {"name": "10 Workout Veteran", "code": "workout_10", "description": "Completed 10 workouts on FitTrack.", "icon": "award", "category": "workout"},
            {"name": "Hydration Master", "code": "hydration_hero", "description": "Reached 2500ml water in a single day.", "icon": "droplet", "category": "hydration"},
            {"name": "Nutrition Pro", "code": "nutrition_master", "description": "Logged 5+ meals to track your nutrition.", "icon": "utensils", "category": "nutrition"},
            {"name": "Progress Tracker", "code": "weight_tracker", "description": "Logged your weight 3+ times.", "icon": "scale", "category": "weight"},
            {"name": "Iron Lifter", "code": "iron_lifter", "description": "Completed 3 strength training sessions.", "icon": "dumbbell", "category": "workout"},
            {"name": "Cardio Crusher", "code": "cardio_crusher", "description": "Completed 3 intense cardio sessions.", "icon": "activity", "category": "workout"},
        ]

        created_badges = {}
        for b_info in badges_data:
            badge, _ = Badge.objects.get_or_create(code=b_info["code"], defaults=b_info)
            created_badges[badge.code] = badge

        # 4. Challenges
        challenges_data = [
            {
                "title": "30-Day Hydration Hero",
                "description": "Drink at least 2,500ml of water daily for optimal health and mental clarity.",
                "category": "hydration",
                "target_value": 2500,
                "unit": "ml",
                "duration_days": 30,
                "reward_badge": created_badges.get("hydration_hero"),
            },
            {
                "title": "10-Workout Power Challenge",
                "description": "Complete 10 workout sessions this month to elevate your endurance.",
                "category": "workout",
                "target_value": 10,
                "unit": "workouts",
                "duration_days": 30,
                "reward_badge": created_badges.get("workout_10"),
            },
            {
                "title": "Iron Lifter Strength Streak",
                "description": "Log 3 strength workouts to build muscle mass and increase your metabolic rate.",
                "category": "workout",
                "target_value": 3,
                "unit": "workouts",
                "duration_days": 14,
                "reward_badge": created_badges.get("iron_lifter"),
            },
            {
                "title": "Weight Milestone Tracker",
                "description": "Log your body weight 3 times to track your transformation journey.",
                "category": "weight",
                "target_value": 3,
                "unit": "logs",
                "duration_days": 14,
                "reward_badge": created_badges.get("weight_tracker"),
            },
        ]

        for c_info in challenges_data:
            Challenge.objects.get_or_create(title=c_info["title"], defaults=c_info)

        # 5. Workouts Catalog
        workouts_data = [
            {
                "title": "Full Body HIIT Blast",
                "description": "High intensity interval circuit involving jumping jacks, burpees, mountain climbers, and bodyweight squats.",
                "category": "cardio",
                "difficulty": "intermediate",
                "duration_minutes": 35,
                "calories_burned": 380,
                "image_url": "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600&auto=format&fit=crop&q=80",
            },
            {
                "title": "Hypertrophy Upper Body Power",
                "description": "Heavy bench press, overhead dumbbell press, bent-over rows, and tricep dips for upper body strength.",
                "category": "strength",
                "difficulty": "advanced",
                "duration_minutes": 45,
                "calories_burned": 320,
                "image_url": "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=600&auto=format&fit=crop&q=80",
            },
            {
                "title": "Morning Vinyasa Yoga Flow",
                "description": "Rejuvenating flow focusing on posture alignment, hamstring flexibility, and deep breathing.",
                "category": "yoga",
                "difficulty": "beginner",
                "duration_minutes": 30,
                "calories_burned": 160,
                "image_url": "https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=600&auto=format&fit=crop&q=80",
            },
            {
                "title": "5K Outdoor Endurance Run",
                "description": "Sustained pace outdoor run designed to build cardiovascular resilience and stamina.",
                "category": "cardio",
                "difficulty": "intermediate",
                "duration_minutes": 30,
                "calories_burned": 340,
                "image_url": "https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?w=600&auto=format&fit=crop&q=80",
            },
            {
                "title": "Core & Abs Crusher",
                "description": "Planks, bicycle crunches, leg raises, and Russian twists targeting core stability.",
                "category": "strength",
                "difficulty": "beginner",
                "duration_minutes": 20,
                "calories_burned": 180,
                "image_url": "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600&auto=format&fit=crop&q=80",
            },
            {
                "title": "Lower Body Squat & Deadlift Focus",
                "description": "Barbell squats, Romanian deadlifts, walking lunges, and calf raises.",
                "category": "strength",
                "difficulty": "intermediate",
                "duration_minutes": 50,
                "calories_burned": 400,
                "image_url": "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=600&auto=format&fit=crop&q=80",
            },
            {
                "title": "Deep Stretch & Mobility Recovery",
                "description": "Gentle full body stretch focusing on hip flexors, thoracic spine, and lower back pressure relief.",
                "category": "yoga",
                "difficulty": "beginner",
                "duration_minutes": 25,
                "calories_burned": 110,
                "image_url": "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=600&auto=format&fit=crop&q=80",
            },
        ]

        created_workouts = []
        for w_info in workouts_data:
            w, _ = Workout.objects.get_or_create(title=w_info["title"], defaults=w_info)
            created_workouts.append(w)

        # 6. Sample logs for Demo user over past 7 days
        today = date.today()
        for i in range(7):
            past_date = today - timedelta(days=i)

            # Water
            WaterLog.objects.get_or_create(
                user=demo_user,
                date=past_date,
                amount_ml=2200 + (i * 100) % 600,
            )

            # Meals
            Meal.objects.get_or_create(
                user=demo_user,
                date=past_date,
                name="Oatmeal with Protein & Berries",
                defaults={
                    "meal_type": "breakfast",
                    "calories": 450,
                    "protein_g": 32.0,
                    "carbs_g": 55.0,
                    "fats_g": 10.0,
                    "fiber_g": 8.0,
                },
            )
            Meal.objects.get_or_create(
                user=demo_user,
                date=past_date,
                name="Grilled Chicken & Quinoa Salad",
                defaults={
                    "meal_type": "lunch",
                    "calories": 620,
                    "protein_g": 48.0,
                    "carbs_g": 60.0,
                    "fats_g": 16.0,
                    "fiber_g": 9.0,
                },
            )
            Meal.objects.get_or_create(
                user=demo_user,
                date=past_date,
                name="Salmon & Asparagus Dinner",
                defaults={
                    "meal_type": "dinner",
                    "calories": 580,
                    "protein_g": 42.0,
                    "carbs_g": 35.0,
                    "fats_g": 22.0,
                    "fiber_g": 6.0,
                },
            )

            # Weight logs
            if i in [0, 3, 6]:
                WeightLog.objects.get_or_create(
                    user=demo_user,
                    date=past_date,
                    defaults={"weight_kg": round(77.2 - (0.3 * (6 - i)), 1), "notes": "Morning check-in"},
                )

        # Workout History for Demo
        if created_workouts:
            WorkoutHistory.objects.get_or_create(
                user=demo_user,
                workout=created_workouts[0],
                defaults={"notes": "Felt energetic! High heart rate during circuits."},
            )
            WorkoutHistory.objects.get_or_create(
                user=demo_user,
                workout=created_workouts[1],
                defaults={"notes": "Pushed personal best on bench press."},
            )
            WorkoutHistory.objects.get_or_create(
                user=demo_user,
                workout=created_workouts[2],
                defaults={"notes": "Great morning mobility flow."},
            )

        # Reminders for Demo
        reminders_data = [
            {"title": "Morning Water Intake", "reminder_type": "water", "time": "08:00:00"},
            {"title": "Afternoon Workout Time", "reminder_type": "workout", "time": "17:30:00"},
            {"title": "Log Dinner & Macros", "reminder_type": "meal", "time": "20:00:00"},
        ]
        for r_info in reminders_data:
            Reminder.objects.get_or_create(user=demo_user, title=r_info["title"], defaults=r_info)

        self.stdout.write(self.style.SUCCESS("Successfully seeded FitTrack database!"))
