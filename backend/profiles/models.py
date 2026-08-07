from django.conf import settings
from django.db import models


class Profile(models.Model):
    class Gender(models.TextChoices):
        MALE = "male", "Male"
        FEMALE = "female", "Female"
        OTHER = "other", "Other"

    class ActivityLevel(models.TextChoices):
        SEDENTARY = "sedentary", "Sedentary (Little or no exercise)"
        LIGHT = "light", "Lightly Active (1-3 days/week)"
        MODERATE = "moderate", "Moderately Active (3-5 days/week)"
        VERY_ACTIVE = "very_active", "Very Active (6-7 days/week)"
        EXTRA_ACTIVE = "extra_active", "Extra Active (Physical job or 2x training)"

    class FitnessGoal(models.TextChoices):
        WEIGHT_LOSS = "weight_loss", "Weight Loss / Cut"
        MAINTENANCE = "maintenance", "Weight Maintenance"
        MUSCLE_GAIN = "muscle_gain", "Muscle Gain / Bulk"

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="profile"
    )
    height_cm = models.FloatField(null=True, blank=True, help_text="Height in centimeters")
    weight_kg = models.FloatField(null=True, blank=True, help_text="Current weight in kg")
    target_weight_kg = models.FloatField(null=True, blank=True, help_text="Target weight in kg")
    age = models.PositiveIntegerField(null=True, blank=True)
    gender = models.CharField(max_length=10, choices=Gender.choices, blank=True)
    activity_level = models.CharField(
        max_length=20, choices=ActivityLevel.choices, default=ActivityLevel.MODERATE
    )
    fitness_goal = models.CharField(
        max_length=20, choices=FitnessGoal.choices, default=FitnessGoal.MAINTENANCE
    )
    daily_step_goal = models.PositiveIntegerField(default=10000)
    weekly_workout_goal = models.PositiveIntegerField(default=4)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    @property
    def bmi(self):
        if not self.height_cm or not self.weight_kg:
            return None
        height_m = self.height_cm / 100
        return round(self.weight_kg / (height_m**2), 2)

    @property
    def bmi_category(self):
        bmi = self.bmi
        if bmi is None:
            return None
        if bmi < 18.5:
            return "Underweight"
        if bmi < 25:
            return "Normal"
        if bmi < 30:
            return "Overweight"
        return "Obese"

    @property
    def bmr(self):
        """Basal Metabolic Rate (Mifflin-St Jeor Equation)"""
        if not self.weight_kg or not self.height_cm or not self.age:
            return None
        base = (10 * self.weight_kg) + (6.25 * self.height_cm) - (5 * self.age)
        if self.gender == self.Gender.MALE:
            return round(base + 5, 1)
        elif self.gender == self.Gender.FEMALE:
            return round(base - 161, 1)
        return round(base - 78, 1)

    @property
    def tdee(self):
        """Total Daily Energy Expenditure"""
        bmr = self.bmr
        if not bmr:
            return None
        multipliers = {
            self.ActivityLevel.SEDENTARY: 1.2,
            self.ActivityLevel.LIGHT: 1.375,
            self.ActivityLevel.MODERATE: 1.55,
            self.ActivityLevel.VERY_ACTIVE: 1.725,
            self.ActivityLevel.EXTRA_ACTIVE: 1.9,
        }
        mult = multipliers.get(self.activity_level, 1.55)
        return round(bmr * mult, 1)

    @property
    def target_calories(self):
        tdee = self.tdee
        if not tdee:
            return 2000
        if self.fitness_goal == self.FitnessGoal.WEIGHT_LOSS:
            return max(1200, int(tdee - 500))
        elif self.fitness_goal == self.FitnessGoal.MUSCLE_GAIN:
            return int(tdee + 400)
        return int(tdee)

    @property
    def target_protein_g(self):
        weight = self.weight_kg or 70.0
        if self.fitness_goal == self.FitnessGoal.WEIGHT_LOSS:
            return round(weight * 2.0, 1)
        elif self.fitness_goal == self.FitnessGoal.MUSCLE_GAIN:
            return round(weight * 2.2, 1)
        return round(weight * 1.8, 1)

    @property
    def target_fats_g(self):
        cals = self.target_calories
        return round((cals * 0.25) / 9.0, 1)

    @property
    def target_carbs_g(self):
        cals = self.target_calories
        prot_cals = self.target_protein_g * 4.0
        fat_cals = self.target_fats_g * 9.0
        remaining_cals = max(0, cals - (prot_cals + fat_cals))
        return round(remaining_cals / 4.0, 1)

    @property
    def target_fiber_g(self):
        cals = self.target_calories
        return round((cals / 1000.0) * 14.0, 1)

    @property
    def target_water_ml(self):
        weight = self.weight_kg or 70.0
        base = weight * 35.0
        if self.activity_level in [self.ActivityLevel.VERY_ACTIVE, self.ActivityLevel.EXTRA_ACTIVE]:
            base += 500
        return int(base)

    def __str__(self):
        return f"Profile({self.user.username})"

