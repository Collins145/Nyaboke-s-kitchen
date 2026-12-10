from django.contrib import admin
from .models import *

# Register your models here.
admin.site.register(User)
admin.site.register(category)
admin.site.register(food)
admin.site.register(cart)
admin.site.register(DeliveryZone)
admin.site.register(Coupon)
