from django.db import migrations


FOOD_IMAGES = {
    8: "food_images/pexels_34822475.jpg",
    11: "food_images/pexels_37099771.jpg",
    25: "food_images/pexels_36675787.jpg",
    42: "food_images/pexels_37099771.jpg",
}


def forwards(apps, schema_editor):
    Food = apps.get_model("foodordering", "food")
    for food_id, image in FOOD_IMAGES.items():
        Food.objects.filter(pk=food_id).update(image=image)


class Migration(migrations.Migration):
    dependencies = [
        ("foodordering", "0016_upgrade_professional_menu_photos"),
    ]

    operations = [
        migrations.RunPython(forwards, migrations.RunPython.noop),
    ]
