from rest_framework import serializers
from backend.models import Room, Booking, BookingRoom, ContactMessage

class RoomSerializer(serializers.ModelSerializer):
    class Meta:
        model = Room
        fields = ['id','title','price','description','image']


class BookingRoomSerializer(serializers.ModelSerializer):
    class Meta:
        model = BookingRoom
        fields = ['id', 'room', 'room_title', 'room_price', 'quantity']
        read_only_fields = ['id']


class BookingRoomInputSerializer(serializers.Serializer):
    room_id = serializers.IntegerField(required=False, allow_null=True, default=None)
    room_title = serializers.CharField(max_length=255, required=False, allow_blank=True, default='Room')
    room_price = serializers.DecimalField(max_digits=10, decimal_places=2, required=False, default=0.00)
    quantity = serializers.IntegerField(min_value=1, required=False, default=1)


class BookingSerializer(serializers.ModelSerializer):
    rooms = BookingRoomSerializer(many=True, read_only=True)
    
    class Meta:
        model = Booking
        fields = '__all__'


class BookingCreateSerializer(serializers.Serializer):
    first_name = serializers.CharField(max_length=100, required=False, allow_blank=True, default='Guest')
    last_name = serializers.CharField(max_length=100, required=False, allow_blank=True, default='User')
    email = serializers.EmailField(required=False, allow_blank=True, default='guest@example.com')
    phone = serializers.CharField(max_length=20, required=False, allow_blank=True, default='0000000000')
    special_request = serializers.CharField(required=False, allow_blank=True, allow_null=True, default='')
    breakfist_included = serializers.BooleanField(required=False, default=False)
    airport_pickup = serializers.BooleanField(required=False, default=False)
    payment_method = serializers.CharField(max_length=50, required=False, default='PAY_AT_HOTEL')
    nights = serializers.IntegerField(required=False, default=1)
    check_in_date = serializers.DateField(required=False, allow_null=True, default=None)
    check_out_date = serializers.DateField(required=False, allow_null=True, default=None)
    grand_total = serializers.DecimalField(max_digits=10, decimal_places=2, required=False, default=0.00)
    rooms = BookingRoomInputSerializer(many=True, required=False, default=list)

    def create(self, validated_data):
        rooms_data = validated_data.pop('rooms', [])
        booking = Booking.objects.create(**validated_data)
        
        if rooms_data:
            for room_data in rooms_data:
                room_id = room_data.get('room_id')
                room_obj = None
                if room_id:
                    try:
                        room_obj = Room.objects.get(pk=room_id)
                    except (Room.DoesNotExist, ValueError):
                        room_obj = None
                
                BookingRoom.objects.create(
                    booking=booking,
                    room=room_obj,
                    room_title=room_data.get('room_title', 'Selected Room'),
                    room_price=room_data.get('room_price', 0.00),
                    quantity=room_data.get('quantity', 1)
                )
        else:
            BookingRoom.objects.create(
                booking=booking,
                room_title="Hotel Room",
                room_price=booking.grand_total,
                quantity=1
            )
        
        return booking


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150)
    email = serializers.EmailField()

class ContactMessageSerializer(serializers.ModelSerializer):
    number_of_guests = serializers.CharField(required=False, allow_blank=True, default='1')
    subject = serializers.CharField(required=False, allow_blank=True, default='General Inquiry')

    class Meta:
        model = ContactMessage
        fields = '__all__' 
        read_only_fields = ['created_at', 'id']

    def to_internal_value(self, data):
        data = data.copy() if hasattr(data, 'copy') else dict(data)

        if not data.get('full_name') and data.get('name'):
            data['full_name'] = data['name']
        if not data.get('full_name'):
            data['full_name'] = 'Guest'

        if not data.get('phone_number') and data.get('phone'):
            data['phone_number'] = data['phone']
        if data.get('phone_number'):
            data['phone_number'] = str(data['phone_number'])[:20]

        guests = data.get('number_of_guests') or data.get('guests') or '1'
        data['number_of_guests'] = str(guests)

        if not data.get('subject'):
            data['subject'] = f"Inquiry for {guests} guests"

        if not data.get('message'):
            data['message'] = 'No message provided.'
        if not data.get('email'):
            data['email'] = 'guest@example.com'

        return super().to_internal_value(data)

  