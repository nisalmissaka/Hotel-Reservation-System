from django.db import models

class Room(models.Model):
    title = models.CharField(max_length=100)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    description = models.TextField(blank=True, default='')
    image = models.URLField(max_length=500,blank=True, null=True)

    class Meta:
        app_label = 'backend'

    def __str__(self):
        return self.title

class Booking(models.Model):
    first_name = models.CharField(max_length=100)  
    last_name = models.CharField(max_length=100)
    email = models.EmailField()
    phone = models.CharField(max_length=20)
    special_request = models.TextField(blank=True, null=True)
    breakfist_included = models.BooleanField(default=False)
    airport_pickup = models.BooleanField(default=False)
    payment_method = models.CharField(max_length=50)
    nights = models.IntegerField(default=1)
    check_in_date = models.DateField(blank=True, null=True)
    check_out_date = models.DateField(blank=True, null=True)
    grand_total = models.DecimalField(max_digits=10, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        app_label = 'backend'
    
    def __str__(self):
        return f"{self.first_name} {self.last_name} - Booking #{self.pk}"

class BookingRoom(models.Model):
    booking = models.ForeignKey(Booking, related_name='rooms', on_delete=models.CASCADE)
    room = models.ForeignKey(Room, on_delete=models.SET_NULL, null=True, blank=True)
    room_title = models.CharField(max_length=255)
    room_price = models.DecimalField(max_digits=10, decimal_places=2)
    quantity = models.IntegerField(default=1)

    class Meta:
        app_label = 'backend'

    def __str__(self):
        return f"{self.room_title} x{self.quantity} (Booking #{self.booking_id})"

class UserLogin(models.Model):
    username = models.CharField(max_length=50, unique=True)
    email = models.EmailField(max_length=100, unique=True)

    class Meta:
        app_label = 'backend'
        db_table = 'userlogin' 
    def __str__(self):
        return self.username        

class ContactMessage(models.Model):
    id = models.BigAutoField(primary_key=True)
    full_name = models.CharField(max_length=100)  
    email = models.EmailField(max_length=150) 
    phone_number = models.CharField(max_length=20, blank=True, null=True)    
    number_of_guests = models.CharField(max_length=200, blank=True, default='1')
    subject = models.CharField(max_length=200, blank=True, default='General Inquiry')
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        app_label = 'backend'

    def __str__(self):
        return f"{self.full_name} - {self.number_of_guests}"


