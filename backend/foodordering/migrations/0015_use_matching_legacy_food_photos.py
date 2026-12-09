from django.db import migrations


FOOD_IMAGES = {
    30: "food_images/semiya_payasam.jpg",
    48: "food_images/kenyan_44.jpg",
    93: "food_images/tender_coconut.jpg",
    96: "food_images/lime_soda.jpg",
}


def forwards(apps, schema_editor):
    Food = apps.get_model("foodordering", "food")
    for food_id, image in FOOD_IMAGES.items():
        Food.objects.filter(pk=food_id).update(image=image)


class Migration(migrations.Migration):
    dependencies = [
        ("foodordering", "0014_realign_food_photos"),
    ]

    operations = [
        migrations.RunPython(forwards, migrations.RunPython.noop),
    ]
