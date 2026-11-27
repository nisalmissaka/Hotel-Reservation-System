import os
from rest_framework.decorators import api_view
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
import resend  
from django.conf import settings
from django.contrib.auth.models import User
from backend.models import Room, Booking, BookingRoom, UserLogin
from backend.serializer import (
    RoomSerializer, BookingSerializer, BookingCreateSerializer, LoginSerializer,
    ContactMessageSerializer
)

resend.api_key = os.getenv("RESEND_API_KEY", getattr(settings, 'RESEND_API_KEY', ''))

def ensure_sample_rooms():
    try:
        from django.db import connection
        from django.core.management import call_command
        tables = connection.introspection.table_names()
        if 'backend_room' not in tables and 'Room' not in tables:
            try:
                call_command('migrate', interactive=False)
            except Exception as mig_err:
                print("[Auto-migrate Notice]", mig_err)

        if Room.objects.count() == 0:
            Room.objects.bulk_create([
                Room(
                    title="Deluxe Ocean Suite",
                    price=250.00,
                    description="Spacious luxury suite with breathtaking panoramic ocean views, private balcony, and king-size bed.",
                    image="https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80"
                ),
                Room(
                    title="Executive King Room",
                    price=180.00,
                    description="Modern elegance with plush king bedding, dedicated workspace, and marble en-suite bathroom.",
                    image="https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80"
                ),
                Room(
                    title="Standard Double Room",
                    price=120.00,
                    description="Cozy and comfortable room featuring two queen beds, complimentary high-speed Wi-Fi, and city views.",
                    image="https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80"
                ),
                Room(
                    title="Presidential Villa",
                    price=450.00,
                    description="Ultra-luxurious private villa with private plunge pool, 24/7 butler service, and private dining terrace.",
                    image="https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=800&q=80"
                )
            ])
            print("[INFO] Sample rooms seeded successfully.")
    except Exception as e:
        print("[Auto-seed Notice]", e)


@api_view(['GET', 'POST', 'DELETE'])
def room_list(request):
    if request.method == 'GET':
        ensure_sample_rooms()
        rooms = Room.objects.all()
        serializer = RoomSerializer(rooms, many=True)
        return Response(serializer.data)

    elif request.method == 'POST':
        is_many = isinstance(request.data, list)
        serializer = RoomSerializer(data=request.data, many=is_many)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    elif request.method == 'DELETE':
        count, _ = Room.objects.all().delete()
        return Response({'message': f'Deleted {count} rooms.'}, status=status.HTTP_200_OK)


@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
def room_detail(request, pk):
    try:
        room = Room.objects.get(pk=pk)
    except Room.DoesNotExist:
        return Response({'error': 'Room not found'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        serializer = RoomSerializer(room)
        return Response(serializer.data)

    elif request.method in ['PUT', 'PATCH']:
        is_partial = (request.method == 'PATCH')
        serializer = RoomSerializer(room, data=request.data, partial=is_partial)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    elif request.method == 'DELETE':
        room.delete()
        return Response({'message': 'Room deleted successfully.'}, status=status.HTTP_204_NO_CONTENT)


def send_booking_confirmation_email(booking):
    if not booking or not booking.email:
        return
    try:
        rooms = booking.rooms.all()
        room_names = ', '.join([f"{r.room_title} (x{r.quantity})" for r in rooms]) if rooms.exists() else 'Selected Room'
        
        subject = f"Booking Confirmation - Hello {booking.first_name} {booking.last_name}"
        
        email_html = f"""
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
            <h2 style="color: #2c3e50; text-align: center;">🎉 Room Booking Confirmed!</h2>
            <p>Dear <strong>{booking.first_name} {booking.last_name}</strong>,</p>
            <p>Thank you for choosing our hotel. Your reservation has been successfully confirmed!</p>
            
            <table style="width: 100%; border-collapse: collapse; margin: 20px 0; background-color: #f9f9f9;">
                <tr style="border-bottom: 1px solid #ddd;"><td style="padding: 10px;"><strong>Booking ID:</strong></td><td style="padding: 10px;">#{booking.id}</td></tr>
                <tr style="border-bottom: 1px solid #ddd;"><td style="padding: 10px;"><strong>Room(s):</strong></td><td style="padding: 10px;">{room_names}</td></tr>
                <tr style="border-bottom: 1px solid #ddd;"><td style="padding: 10px;"><strong>Check-in:</strong></td><td style="padding: 10px;">{booking.check_in_date or 'N/A'}</td></tr>
                <tr style="border-bottom: 1px solid #ddd;"><td style="padding: 10px;"><strong>Check-out:</strong></td><td style="padding: 10px;">{booking.check_out_date or 'N/A'}</td></tr>
                <tr style="border-bottom: 1px solid #ddd;"><td style="padding: 10px;"><strong>Nights:</strong></td><td style="padding: 10px;">{booking.nights}</td></tr>
                <tr><td style="padding: 10px;"><strong>Grand Total:</strong></td><td style="padding: 10px; font-weight: bold; color: #27ae60;">RS {booking.grand_total}</td></tr>
            </table>

            <p style="font-size: 14px; color: #555;">We look forward to hosting you!</p>
            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
            <p style="font-size: 12px; color: #888; text-align: center;">Hotel Management Team</p>
        </div>
        """
        recipient = booking.email
        try:
            res = resend.Emails.send({
                "from": "Niwahana Hotels <onboarding@resend.dev>",
                "to": [recipient],
                "subject": subject,
                "html": email_html
            })
            print(f"[EMAIL SUCCESS] Confirmation email sent to {recipient}! Resend ID: {res}")
        except Exception as e:
            err_msg = str(e)
            if "testing emails" in err_msg.lower() or "only send" in err_msg.lower() or "403" in err_msg or "domain" in err_msg.lower():
                print(f"[RESEND NOTICE] Free tier limitation: Cannot send to '{recipient}'. Forwarding to 'wishwakanisal@gmail.com'...")
                try:
                    res = resend.Emails.send({
                        "from": "Niwahana Hotels <onboarding@resend.dev>",
                        "to": ["wishwakanisal@gmail.com"],
                        "subject": f"[Test for {recipient}] {subject}",
                        "html": email_html
                    })
                    print(f"[EMAIL SUCCESS] Confirmation email forwarded to wishwakanisal@gmail.com! Resend ID: {res}")
                except Exception as inner_e:
                    print(f"[EMAIL ERROR] Fallback also failed: {str(inner_e)}")
            else:
                print(f"[EMAIL ERROR] Failed to send email to {recipient}: {err_msg}")
    except Exception as general_err:
        print(f"[EMAIL ERROR] Unexpected error preparing email: {str(general_err)}")


@api_view(['GET', 'POST'])
def booking_list(request):
    if request.method == "GET":
        bookings = Booking.objects.prefetch_related('rooms').all()
        serializer = BookingSerializer(bookings, many=True)
        return Response(serializer.data)

    elif request.method == "POST":
        data = request.data
        if 'guest' in data or 'booking' in data:
            guest_data = data.get("guest", {})
            booking_data = data.get("booking", {})
            addons = data.get("addons", [])
            addon_names = [str(a.get('name', '')).lower() for a in addons]
            
            flat_data = {
                "first_name": guest_data.get("first_name", "Guest"),
                "last_name": guest_data.get("last_name", "User"),
                "email": guest_data.get("email", "guest@example.com"),
                "phone": guest_data.get("phone_number") or guest_data.get("phone", "0000000000"),
                "special_request": guest_data.get("special_requests") or guest_data.get("special_request", ""),
                "breakfist_included": any('breakfast' in name for name in addon_names),
                "airport_pickup": any('pickup' in name or 'airport' in name for name in addon_names),
                "payment_method": booking_data.get("payment_method", "PAY_AT_HOTEL"),
                "nights": int(booking_data.get("nights", 1)),
                "check_in_date": booking_data.get("check_in_date") or None,
                "check_out_date": booking_data.get("check_out_date") or None,
                "grand_total": booking_data.get("grand_total", 0.0),
                "rooms": data.get("rooms", [])
            }
            serializer = BookingCreateSerializer(data=flat_data)
        else:
            serializer = BookingCreateSerializer(data=data)

        if serializer.is_valid():
            booking = serializer.save()
            send_booking_confirmation_email(booking)
            response_serializer = BookingSerializer(booking)
            return Response(
                {'message': 'Booking created successfully.', 'data': response_serializer.data},
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])  
def create_booking(request):
    data = request.data

    try:
        if 'guest' in data or 'booking' in data:
            guest_data = data.get("guest", {})
            booking_data = data.get("booking", {})
            addons = data.get("addons", [])

            addon_names = [str(a.get('name', '')).lower() for a in addons]
            breakfast_included = any('breakfast' in name for name in addon_names)
            airport_pickup = any('pickup' in name or 'airport' in name for name in addon_names)

            first_name = guest_data.get("first_name", "") or "Guest"
            last_name = guest_data.get("last_name", "") or "User"
            email = guest_data.get("email", "") or "guest@example.com"
            phone = guest_data.get("phone_number", "") or guest_data.get("phone", "") or "0000000000"
            special_request = guest_data.get("special_requests", "") or guest_data.get("special_request", "")

            payment_method = booking_data.get("payment_method", "PAY_AT_HOTEL")
            nights = int(booking_data.get("nights", 1))
            grand_total = booking_data.get("grand_total", 0.0)

            booking = Booking.objects.create(
                first_name=first_name,
                last_name=last_name,
                email=email,
                phone=phone,
                special_request=special_request,
                breakfist_included=breakfast_included,
                airport_pickup=airport_pickup,
                payment_method=payment_method,
                nights=nights,
                check_in_date=booking_data.get("check_in_date") or None,
                check_out_date=booking_data.get("check_out_date") or None,
                grand_total=grand_total
            )

            subtotal = booking_data.get("subtotal", grand_total)
            rooms_list = []

            if isinstance(data.get("rooms"), list) and len(data.get("rooms")) > 0:
                for r in data.get("rooms"):
                    t = r.get("room_title") or r.get("title") or r.get("name") or "Selected Room"
                    p = r.get("room_price") or r.get("price") or subtotal
                    q = r.get("quantity") or 1
                    rooms_list.append({"title": str(t), "price": p, "qty": q})
            elif isinstance(data.get("room_name"), list) and len(data.get("room_name")) > 0:
                for rn in data.get("room_name"):
                    rooms_list.append({"title": str(rn), "price": subtotal, "qty": 1})
            elif booking_data.get("room_name"):
                rooms_list.append({"title": str(booking_data.get("room_name")), "price": subtotal, "qty": 1})
            elif data.get("room_name"):
                rooms_list.append({"title": str(data.get("room_name")), "price": subtotal, "qty": 1})
            else:
                rooms_list.append({"title": "Selected Room", "price": subtotal, "qty": 1})

            for item in rooms_list:
                BookingRoom.objects.create(
                    booking=booking,
                    room_title=item["title"],
                    room_price=item["price"],
                    quantity=item["qty"]
                )

            send_booking_confirmation_email(booking)

            return Response({
                'message': 'Booking Created Successfully!',
                'booking_id': booking.id
            }, status=status.HTTP_201_CREATED)

        else:
            serializer = BookingCreateSerializer(data=data)
            if serializer.is_valid():
                booking = serializer.save()
                send_booking_confirmation_email(booking)
                return Response({
                    'message': 'Booking Created Successfully!',
                    'booking_id': booking.id
                }, status=status.HTTP_201_CREATED)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
def update_room(request, pk):
    try:
        room = Room.objects.get(pk=pk)
    except Room.DoesNotExist:
        return Response({'error': 'Item not found'}, status=status.HTTP_404_NOT_FOUND)

    if request.method in ['PUT', 'PATCH']:
        serializer = RoomSerializer(room, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    elif request.method == 'GET':
        serializer = RoomSerializer(room)
        return Response(serializer.data)

    elif request.method == 'DELETE':
        room.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['POST'])
def confirm_booking_view(request):
    customer_name = request.data.get('customer_name')
    customer_email = request.data.get('customer_email')
    stay_duration = request.data.get('stay_duration') or request.data.get('stay_total') 
    grand_total   = request.data.get('grand_total')
    
    if not customer_email or not customer_name or not stay_duration or not grand_total:
        return Response({'error': 'All fields are required!'}, status=status.HTTP_400_BAD_REQUEST)  

    try:
        email_html = f"""
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
            <h2 style="color: #2c3e50; text-align: center;">🎉 Room Booking Confirmed!</h2>
            <p>Dear <strong>{customer_name}</strong>,</p>
            <p>Thank you for choosing our hotel. Your reservation has been successfully confirmed. Here are your booking details:</p>
            
            <table style="width: 100%; border-collapse: collapse; margin: 20px 0; background-color: #f9f9f9;">
                <tr style="border-bottom: 1px solid #ddd;">
                    <td style="padding: 10px;"><strong>Stay Duration:</strong></td>
                    <td style="padding: 10px;">{stay_duration}</td>
                </tr>
                <tr>
                    <td style="padding: 10px;"><strong>Grand Total:</strong></td>
                    <td style="padding: 10px; font-weight: bold; color: #27ae60;">${grand_total}</td>
                </tr>
            </table>

            <p style="font-size: 14px; color: #555;">We are looking forward to hosting you!</p>
            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
            <p style="font-size: 12px; color: #888; text-align: center;">If you have any questions, feel free to contact us.</p>
        </div>
        """

        resend.Emails.send({
            "from": "onboarding@resend.dev", 
            "to": ["wishwakanisal@gmail.com"],
            "subject": f"Hotel Booking Confirmation - {customer_name}",
            "html": email_html
        })
        return Response({'message': 'Booking confirmed and email sent successfully!'}, status=status.HTTP_201_CREATED)

    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

confirmBookingView = confirm_booking_view


class LoginView(APIView):
    def post(self, request):
        serializer = LoginSerializer(data=request.data)

        if serializer.is_valid():
            username = serializer.validated_data['username'].strip()
            email = serializer.validated_data['email'].strip()

            try:
                user = UserLogin.objects.get(username__iexact=username, email__iexact=email)
                return Response({
                    "success": True,
                    "message": "Login Successful! Welcome back",
                    "user": {
                        "id": user.id,
                        "username": user.username,
                        "email": user.email
                    }
                }, status=status.HTTP_200_OK)

            except UserLogin.DoesNotExist:
                try:
                    user = UserLogin.objects.create(username=username, email=email)
                    return Response({
                        "success": True,
                        "message": "Account created & Logged in successfully!",
                        "user": {
                            "id": user.id,
                            "username": user.username,
                            "email": user.email
                        }
                    }, status=status.HTTP_201_CREATED)
                except Exception as e:
                    return Response({
                        "success": False,
                        "message": f"Could not create account: {str(e)}"
                    }, status=status.HTTP_400_BAD_REQUEST)

        return Response({
            "success": False,
            "message": "Invalid data",
            "errors": serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
def login_user(request):
    username = request.data.get('username')
    email = request.data.get('email')

    if not username or not email:
        return Response({
            "success": False,
            "message": "Username and Email are required",
        }, status=status.HTTP_400_BAD_REQUEST)

    try:
        user = UserLogin.objects.get(username=username, email=email)
        return Response({
            "success": True,
            "message": "Login Successful!",
            "user": {
                "id": user.id,
                "username": user.username,
                "email": user.email
            }
        }, status=status.HTTP_200_OK)

    except UserLogin.DoesNotExist:
        try:
            user = UserLogin.objects.create(username=username, email=email)
            return Response({
                "success": True,
                "message": "Account created & Logged in successfully!",
                "user": {
                    "id": user.id,
                    "username": user.username,
                    "email": user.email
                }
            }, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response({
                "success": False,
                "message": f"Could not create account: {str(e)}"
            }, status=status.HTTP_400_BAD_REQUEST)

    except Exception as e:
        return Response({
            "success": False,
            "message": f"Server error: {str(e)}"
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


def ensure_contactmessage_table():
    try:
        from django.db import connection
        engine = connection.settings_dict.get('ENGINE', '')
        with connection.cursor() as cursor:
            if 'postgresql' in engine:
                cursor.execute("""
                    CREATE TABLE IF NOT EXISTS backend_contactmessage (
                        id BIGSERIAL PRIMARY KEY,
                        full_name VARCHAR(100) NOT NULL,
                        email VARCHAR(150) NOT NULL,
                        phone_number VARCHAR(20),
                        number_of_guests VARCHAR(200) DEFAULT '1',
                        subject VARCHAR(200) DEFAULT 'General Inquiry',
                        message TEXT NOT NULL,
                        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
                    );
                    ALTER TABLE backend_contactmessage ADD COLUMN IF NOT EXISTS number_of_guests VARCHAR(200) DEFAULT '1';
                    ALTER TABLE backend_contactmessage ADD COLUMN IF NOT EXISTS subject VARCHAR(200) DEFAULT 'General Inquiry';
                """)
                try:
                    cursor.execute("""
                        INSERT INTO django_migrations (app, name, applied)
                        SELECT 'backend', '0002_contactmessage', CURRENT_TIMESTAMP
                        WHERE EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'django_migrations')
                          AND NOT EXISTS (SELECT 1 FROM django_migrations WHERE app = 'backend' AND name = '0002_contactmessage');
                    """)
                except Exception:
                    pass
            else:
                cursor.execute("""
                    CREATE TABLE IF NOT EXISTS backend_contactmessage (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        full_name VARCHAR(100) NOT NULL,
                        email VARCHAR(150) NOT NULL,
                        phone_number VARCHAR(20),
                        number_of_guests VARCHAR(200) DEFAULT '1',
                        subject VARCHAR(200) DEFAULT 'General Inquiry',
                        message TEXT NOT NULL,
                        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
                    );
                """)
                try:
                    cursor.execute("ALTER TABLE backend_contactmessage ADD COLUMN number_of_guests VARCHAR(200) DEFAULT '1';")
                except Exception:
                    pass
                try:
                    cursor.execute("ALTER TABLE backend_contactmessage ADD COLUMN subject VARCHAR(200) DEFAULT 'General Inquiry';")
                except Exception:
                    pass
    except Exception as e:
        print("[Auto-create ContactMessage Table Notice]", e)


class ContactCreateView(APIView):
    def post(self, request):
        ensure_contactmessage_table()
        print(f"[Contact API POST] Received data: {request.data}")
        serializer = ContactMessageSerializer(data=request.data) 
        
        if serializer.is_valid():
            try:
                msg = serializer.save()
                print(f"[Contact API SUCCESS] Saved message #{msg.id} from {msg.full_name}")
                
                try:
                    email_html = f"""
                    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
                        <h2 style="color: #2c3e50; text-align: center;">📩 New Contact Inquiry Received</h2>
                        <p>You have received a new message from the Niwahana Hotels website:</p>
                        
                        <table style="width: 100%; border-collapse: collapse; margin: 20px 0; background-color: #f9f9f9;">
                            <tr style="border-bottom: 1px solid #ddd;"><td style="padding: 10px;"><strong>Full Name:</strong></td><td style="padding: 10px;">{msg.full_name}</td></tr>
                            <tr style="border-bottom: 1px solid #ddd;"><td style="padding: 10px;"><strong>Email:</strong></td><td style="padding: 10px;">{msg.email}</td></tr>
                            <tr style="border-bottom: 1px solid #ddd;"><td style="padding: 10px;"><strong>Phone:</strong></td><td style="padding: 10px;">{msg.phone_number or 'N/A'}</td></tr>
                            <tr style="border-bottom: 1px solid #ddd;"><td style="padding: 10px;"><strong>Guests:</strong></td><td style="padding: 10px;">{msg.number_of_guests}</td></tr>
                            <tr style="border-bottom: 1px solid #ddd;"><td style="padding: 10px;"><strong>Subject:</strong></td><td style="padding: 10px;">{msg.subject}</td></tr>
                        </table>
                        
                        <p style="padding: 10px; background-color: #f1f1f1; border-left: 4px solid #2c3e50;"><strong>Message:</strong><br/>{msg.message}</p>
                        <p style="font-size: 12px; color: #888; text-align: center; margin-top: 20px;">Niwahana Hotels Automated System</p>
                    </div>
                    """
                    resend.Emails.send({
                        "from": "Niwahana Hotels <onboarding@resend.dev>",
                        "to": ["wishwakanisal@gmail.com"],
                        "subject": f"New Contact Message: {msg.subject} from {msg.full_name}",
                        "html": email_html
                    })
                    print(f"[EMAIL SUCCESS] Contact inquiry email sent successfully via Resend!")
                except Exception as email_err:
                    print(f"[EMAIL ERROR] Failed to send contact email: {str(email_err)}")
                # --------------------------------

                return Response({"success": True, "message": "Message sent successfully!"}, status=status.HTTP_201_CREATED)
                
            except Exception as e:
                print(f"[Contact API DB ERROR]: {e}")
                ensure_contactmessage_table()
                try:
                    msg = serializer.save()
                    return Response({"success": True, "message": "Message sent successfully!"}, status=status.HTTP_201_CREATED)
                except Exception as inner_e:
                    return Response({
                        "success": False,
                        "message": f"Database error: {str(inner_e)}"
                    }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
                    
        print(f"[Contact API VALIDATION ERROR]: {serializer.errors}")
        return Response({
            "success": False,
            "message": "Validation failed",
            "errors": serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)
