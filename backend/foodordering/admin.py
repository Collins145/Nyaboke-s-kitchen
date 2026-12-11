from django.contrib import admin
from .models import *

# Register your models here.
admin.site.register(User)
admin.site.register(category)
class FoodAdmin(admin.ModelAdmin):
    list_display = ('item_name', 'meal_type', 'category', 'price', 'is_available')
    list_filter = ('meal_type', 'category', 'is_available')
    search_fields = ('item_name',)

admin.site.register(food, FoodAdmin)
admin.site.register(cart)
admin.site.register(DeliveryZone)
admin.site.register(Coupon)
