from django.db import migrations


FOOD_IDS = tuple(range(1, 4)) + tuple(range(7, 105))


def use_kenyan_images(apps, schema_editor):
    Food = apps.get_model("foodordering", "food")
    for food_id in FOOD_IDS:
        Food.objects.filter(pk=food_id).update(
            image=f"food_images/kenyan_{food_id}.jpg"
        )


class Migration(migrations.Migration):
    dependencies = [
        ("foodordering", "0012_kenyan_menu_details"),
    ]

    operations = [
        migrations.RunPython(use_kenyan_images, migrations.RunPython.noop),
    ]
