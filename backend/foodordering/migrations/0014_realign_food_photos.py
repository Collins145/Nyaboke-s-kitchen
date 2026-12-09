from django.db import migrations


FOOD_IMAGE_OVERRIDES = {
    1: 68,
    14: 40,
    27: 99,
    28: 33,
    34: 41,
    37: 41,
    49: 44,
    51: 21,
    52: 18,
    59: 67,
    64: 36,
    86: 81,
    90: 89,
    96: 92,
    97: 91,
    102: 99,
}


def forwards(apps, schema_editor):
    Food = apps.get_model("foodordering", "food")
    for food_id, photo_id in FOOD_IMAGE_OVERRIDES.items():
        Food.objects.filter(pk=food_id).update(
            image=f"food_images/kenyan_{photo_id}.jpg"
        )


class Migration(migrations.Migration):
    dependencies = [
        ("foodordering", "0013_kenyan_food_image_paths"),
    ]

    operations = [
        migrations.RunPython(forwards, migrations.RunPython.noop),
    ]
