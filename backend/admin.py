from django.contrib import admin
from .models import Room, Booking, BookingRoom

class BookingRoomInline(admin.TabularInline):
    model = BookingRoom
    extra = 0

@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ('id', 'first_name', 'last_name', 'email', 'phone', 'grand_total', 'payment_method', 'created_at')
    list_filter = ('payment_method', 'breakfist_included', 'airport_pickup', 'created_at')
    search_fields = ('first_name', 'last_name', 'email', 'phone')
    inlines = [BookingRoomInline]

@admin.register(Room)
class RoomAdmin(admin.ModelAdmin):
    list_display = ('id', 'title', 'price')
    search_fields = ('title',)

@admin.register(BookingRoom)
class BookingRoomAdmin(admin.ModelAdmin):
    list_display = ('id', 'booking', 'room_title', 'room_price', 'quantity')
