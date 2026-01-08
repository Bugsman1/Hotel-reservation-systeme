from django.urls import path
from .views import (
    ReservationView, CancelReservationView, PaymentView, 
    RevenueView, ClientView, ChambreView, HotelView, AvailabilityView
)

urlpatterns = [
    path('reservations/', ReservationView.as_view(), name='reservations'),
    path('reservations/<int:reservation_id>/cancel/', CancelReservationView.as_view(), name='cancel-reservation'),
    path('paiements/', PaymentView.as_view(), name='paiements'),
    path('revenus/', RevenueView.as_view(), name='revenus'),
    path('clients/', ClientView.as_view(), name='clients'),
    path('clients/<int:client_id>/', ClientView.as_view(), name='delete_client'),
    path('chambres/', ChambreView.as_view(), name='chambres'),
    path('hotels/', HotelView.as_view(), name='hotels'),
    path('availability/', AvailabilityView.as_view(), name='availability'),
]
