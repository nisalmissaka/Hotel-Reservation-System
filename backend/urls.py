from django.contrib import admin
from django.urls import path
from django.conf import settings
from django.conf.urls.static import static
from backend.views import (
    room_list, room_detail, booking_list, create_booking, update_room,
    LoginView, login_user, confirm_booking_view, ContactCreateView
)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/rooms/', room_list, name='room_list'),
    path('api/rooms', room_list, name='room_list_no_slash'),
    path('api/rooms/<int:pk>/', room_detail, name='room_detail'),
    path('api/rooms/<int:pk>', room_detail, name='room_detail_no_slash'),
    path('api/rooms/<int:pk>/update/', update_room, name='update_room'),
    path('api/rooms/<int:pk>/update', update_room, name='update_room_no_slash'),
    path('api/bookings/', booking_list, name='booking_list'),
    path('api/bookings', booking_list, name='booking_list_no_slash'),
    path('api/bookings/create/', create_booking, name='create_booking'),
    path('api/bookings/create', create_booking, name='create_booking_no_slash'),
    path('api/bookings/confirm/', confirm_booking_view, name='confirm_booking'),
    path('api/bookings/confirm', confirm_booking_view, name='confirm_booking_no_slash'),
    path('api/confirm-booking/', confirm_booking_view, name='confirm_booking_view'),
    path('api/confirm-booking', confirm_booking_view, name='confirm_booking_view_no_slash'),
    path('api/auth/login/', LoginView.as_view(), name='login'),
    path('api/auth/login', LoginView.as_view(), name='login_no_slash'),
    path('login/', login_user, name='login-user'),
    path('api/contact/', ContactCreateView.as_view(), name='contact-create'),
    path('api/contact', ContactCreateView.as_view(), name='contact-submit'),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
