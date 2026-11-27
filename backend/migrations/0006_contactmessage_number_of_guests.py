from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('backend', '0005_merge_20261031_1140'),
    ]

    operations = [
        migrations.AddField(
            model_name='contactmessage',
            name='number_of_guests',
            field=models.CharField(blank=True, default='1', max_length=200),
        ),
    ]
