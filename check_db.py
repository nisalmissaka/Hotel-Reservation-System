import os
import sys

# Setup Django environment to inspect PostgreSQL database
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'backend'))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')

try:
    import django
    django.setup()
    from backend.models import Room, Booking, BookingRoom, UserLogin, ContactMessage

    print("=== PostgreSQL Database Check ===")
    print(f"Total Rooms: {Room.objects.count()}")
    print(f"Total Bookings: {Booking.objects.count()}")
    print(f"Total Users: {UserLogin.objects.count()}")
    print(f"Total Contact Messages: {ContactMessage.objects.count()}")

    print("\n--- Recent Contact Messages ---")
    messages = ContactMessage.objects.all().order_by('-created_at')[:5]
    if messages.exists():
        for msg in messages:
            guests = getattr(msg, 'number_of_guests', '1')
            subj = getattr(msg, 'subject', 'Inquiry')
            print(f"- ID: {msg.id} | Name: {msg.full_name} | Email: {msg.email} | Guests: {guests} | Subject: {subj} | Time: {msg.created_at}")
    else:
        print("No contact messages found yet.")

except Exception as e:
    print(f"Database connection error: {e}")

