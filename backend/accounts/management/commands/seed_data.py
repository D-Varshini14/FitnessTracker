import random
from datetime import date, timedelta

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

from nutrition.models import Meal, WaterLog
from profiles.models import Profile
from weight.models import WeightLog
from workouts.models import Workout, WorkoutHistory

User = get_user_model()

WORKOUTS = [
    ("Morning Run", "cardio", "beginner", 30, 250, "A steady-pace 5k run to start your day."),
    ("HIIT Sprint Intervals", "cardio", "advanced", 25, 320, "High intensity sprint intervals."),
    ("Cycling Endurance", "cardio", "intermediate", 45, 400, "Long steady-state cycling session."),
    ("Full Body Strength", "strength", "intermediate", 50, 350, "Compound lifts for the whole body."),
    ("Upper Body Push", "strength", "beginner", 40, 280, "Chest, shoulders and triceps focus."),
    ("Leg Day", "strength", "advanced", 55, 420, "Squats, lunges and deadlifts."),
    ("Sunrise Yoga Flow", "yoga", "beginner", 20, 90, "Gentle flow to wake up the body."),
    ("Power Yoga", "yoga", "intermediate", 35, 180, "A more vigorous, strength-focused yoga class."),
    ("Deep Stretch & Recovery", "yoga", "beginner", 25, 80, "Restorative stretching for recovery days."),
]

MEAL_NAMES = [
    ("Oatmeal with Berries", "breakfast", 350, 12, 55, 8),
    ("Grilled Chicken Salad", "lunch", 450, 40, 20, 18),
    ("Salmon with Quinoa", "dinner", 550, 38, 45, 22),
    ("Greek Yogurt & Almonds", "snack", 220, 15, 12, 12),
    ("Veggie Stir Fry with Tofu", "dinner", 480, 25, 50, 16),
    ("Protein Smoothie", "breakfast", 300, 25, 30, 6),
]


class Command(BaseCommand):
    help = "Seed the database with sample users, workouts, and activity logs."

    def handle(self, *args, **options):
        self.stdout.write("Seeding FitTrack sample data...")

        admin, created = User.objects.get_or_create(
            username="admin",
            defaults={"email": "admin@fittrack.com", "role": "admin", "is_superuser": True, "is_staff": True},
        )
        if created:
            admin.set_password("Admin@12345")
            admin.save()
            self.stdout.write(self.style.SUCCESS("Created admin user (admin / Admin@12345)"))

        demo_user, created = User.objects.get_or_create(
            username="demo",
            defaults={"email": "demo@fittrack.com", "role": "user", "first_name": "Demo", "last_name": "User"},
        )
        if created:
            demo_user.set_password("Demo@12345")
            demo_user.save()
            self.stdout.write(self.style.SUCCESS("Created demo user (demo / Demo@12345)"))

        Profile.objects.update_or_create(
            user=demo_user,
            defaults={"height_cm": 172, "weight_kg": 70, "age": 24, "gender": "male"},
        )

        workouts = []
        for title, category, difficulty, duration, calories, desc in WORKOUTS:
            workout, _ = Workout.objects.update_or_create(
                title=title,
                defaults={
                    "category": category,
                    "difficulty": difficulty,
                    "duration_minutes": duration,
                    "calories_burned": calories,
                    "description": desc,
                },
            )
            workouts.append(workout)
        self.stdout.write(self.style.SUCCESS(f"Seeded {len(workouts)} workouts"))

        today = date.today()
        for i in range(14):
            day = today - timedelta(days=i)
            WeightLog.objects.get_or_create(
                user=demo_user, date=day, defaults={"weight_kg": round(70 + random.uniform(-1, 1), 1)}
            )
            WaterLog.objects.get_or_create(
                user=demo_user, date=day, defaults={"amount_ml": random.choice([1500, 1800, 2000, 2200, 2500])}
            )
            if i % 2 == 0:
                name, meal_type, cal, protein, carbs, fats = random.choice(MEAL_NAMES)
                Meal.objects.get_or_create(
                    user=demo_user,
                    name=name,
                    date=day,
                    defaults={
                        "meal_type": meal_type,
                        "calories": cal,
                        "protein_g": protein,
                        "carbs_g": carbs,
                        "fats_g": fats,
                    },
                )
            if i % 3 == 0:
                WorkoutHistory.objects.get_or_create(
                    user=demo_user,
                    workout=random.choice(workouts),
                    defaults={"notes": "Felt great!"},
                )

        self.stdout.write(self.style.SUCCESS("Sample data seeding complete."))
