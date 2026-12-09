from django.db import migrations


FOOD_IMAGES = {
    1: "food_images/pexels_15407986.jpg",
    30: "food_images/pexels_37825038.jpg",
    34: "food_images/pexels_36968587.jpg",
    36: "food_images/pexels_37058646.jpg",
    37: "food_images/pexels_8862752.jpg",
    61: "food_images/pexels_37153389.jpg",
    64: "food_images/pexels_37080266.jpg",
    90: "food_images/pexels_38958676.jpg",
    98: "food_images/pexels_5589943.jpg",
}


def forwards(apps, schema_editor):
    Food = apps.get_model("foodordering", "food")
    for food_id, image in FOOD_IMAGES.items():
        Food.objects.filter(pk=food_id).update(image=image)


class Migration(migrations.Migration):
    dependencies = [
        ("foodordering", "0015_use_matching_legacy_food_photos"),
    ]

    operations = [
        migrations.RunPython(forwards, migrations.RunPython.noop),
    ]
