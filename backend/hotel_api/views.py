from django.db import connections
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.views.decorators.http import require_http_methods
import datetime
from .serializers import UserSerializer

def dictfetchall(cursor):
    "Return all rows from a cursor as a dict"
    columns = [col[0] for col in cursor.description]
    return [
        dict(zip(columns, row))
        for row in cursor.fetchall()
    ]

class RegisterView(APIView):
    permission_classes = [AllowAny]
    
    def post(self, request):
        serializer = UserSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({'message': 'User created successfully'}, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class ReservationView(APIView):
    def get(self, request):
        with connections['oracle'].cursor() as cursor:
            # Join with other tables for readable data
            query = """
                SELECT r.id_reservation, 
                       c.nom || ' ' || c.prenom as client_name, 
                       r.date_debut, r.date_fin, r.statut, 
                       ch.numero as room_number, 
                       p.montant as total_paid
                FROM RESERVATION r 
                JOIN CLIENT c ON r.id_client = c.id_client 
                JOIN RESERVATION_CHAMBRE rc ON r.id_reservation = rc.id_reservation 
                JOIN CHAMBRE ch ON rc.id_chambre = ch.id_chambre
                LEFT JOIN PAIEMENT p ON r.id_reservation = p.id_reservation
                ORDER BY r.date_reservation DESC
            """
            cursor.execute(query)
            reservations = dictfetchall(cursor)
        return Response(reservations)

    def post(self, request):
        # pkg_hotel.reserver(c NUMBER, d1 DATE, d2 DATE, ch NUMBER)
        client_id = request.data.get('client_id')
        start_date = request.data.get('start_date')
        end_date = request.data.get('end_date')
        room_id = request.data.get('room_id')

        print(f"Reserving: Client={client_id}, Start={start_date}, End={end_date}, Room={room_id}")

        if not all([client_id, start_date, end_date, room_id]):
            return Response({'error': 'Missing required fields'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            with connections['oracle'].cursor() as cursor:
                d1 = datetime.datetime.strptime(start_date, '%Y-%m-%d')
                d2 = datetime.datetime.strptime(end_date, '%Y-%m-%d')
                
                cursor.callproc('pkg_hotel.reserver', [client_id, d1, d2, room_id])
            return Response({'message': 'Reservation created successfully'}, status=status.HTTP_201_CREATED)
        except Exception as e:
            # Print Oracle error to terminal for demonstration
            print(f"\n{'='*60}")
            print(f"ORACLE ERROR - Reservation Creation Failed:")
            print(f"Error Type: {type(e).__name__}")
            print(f"Error Message: {str(e)}")
            print(f"{'='*60}\n")
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

class CancelReservationView(APIView):
    def post(self, request, reservation_id):
        try:
            with connections['oracle'].cursor() as cursor:
                cursor.execute(
                    "UPDATE RESERVATION SET statut = 'ANNULEE' WHERE id_reservation = :id",
                    {'id': reservation_id}
                )
            return Response({'message': 'Reservation cancelled successfully'}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

class PaymentView(APIView):
    def post(self, request):
        reservation_id = request.data.get('reservation_id')
        mode = request.data.get('mode', 'CARTE')

        if not reservation_id:
            return Response({'error': 'Missing reservation_id'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            with connections['oracle'].cursor() as cursor:
                cursor.callproc('pkg_hotel.payer', [reservation_id, mode])
            return Response({'message': 'Payment processed successfully'}, status=status.HTTP_200_OK)
        except Exception as e:
            print(f"Payment Error: {e}")
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

class RevenueView(APIView):
    def get(self, request):
        with connections['oracle'].cursor() as cursor:
            cursor.execute("SELECT * FROM v_revenus")
            revenues = dictfetchall(cursor)
        return Response(revenues)

class ClientView(APIView):
    def get(self, request):
        with connections['oracle'].cursor() as cursor:
            cursor.execute("SELECT id_client, nom, prenom, email, telephone FROM CLIENT ORDER BY nom, prenom")
            clients = dictfetchall(cursor)
        return Response(clients)

    def post(self, request):
        nom = request.data.get('nom')
        prenom = request.data.get('prenom')
        email = request.data.get('email')
        telephone = request.data.get('telephone')

        if not all([nom, prenom, email]):
            return Response({'error': 'Missing required fields'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            with connections['oracle'].cursor() as cursor:
                cursor.execute(
                    "INSERT INTO CLIENT (nom, prenom, email, telephone) VALUES (:nom, :prenom, :email, :tel)",
                    {'nom': nom, 'prenom': prenom, 'email': email, 'tel': telephone}
                )
            return Response({'message': 'Client created successfully'}, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, client_id):
        try:
            with connections['oracle'].cursor() as cursor:
                cursor.execute("DELETE FROM CLIENT WHERE id_client = :id", {'id': client_id})
            return Response({'message': 'Client deleted successfully'}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

class ChambreView(APIView):
    def get(self, request):
        with connections['oracle'].cursor() as cursor:
            cursor.execute("SELECT id_chambre, numero, type, prix_nuit, nom as hotel_nom FROM CHAMBRE c JOIN HOTEL h ON c.id_hotel = h.id_hotel ORDER BY numero")
            chambres = dictfetchall(cursor)
        return Response(chambres)

    def post(self, request):
        id_hotel = request.data.get('id_hotel')
        numero = request.data.get('numero')
        type_chambre = request.data.get('type')
        prix_nuit = request.data.get('prix_nuit')

        if not all([id_hotel, numero, type_chambre, prix_nuit]):
            return Response({'error': 'Missing required fields'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            with connections['oracle'].cursor() as cursor:
                cursor.execute(
                    "INSERT INTO CHAMBRE (id_hotel, numero, type, prix_nuit) VALUES (:hotel, :num, :type, :prix)",
                    {'hotel': id_hotel, 'num': numero, 'type': type_chambre, 'prix': prix_nuit}
                )
            return Response({'message': 'Room created successfully'}, status=status.HTTP_201_CREATED)
        except Exception as e:
            # Print Oracle error to terminal for demonstration
            print(f"\n{'='*60}")
            print(f"ORACLE ERROR - Room Creation Failed:")
            print(f"Error Type: {type(e).__name__}")
            print(f"Error Message: {str(e)}")
            print(f"{'='*60}\n")
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

class HotelView(APIView):
    def get(self, request):
        with connections['oracle'].cursor() as cursor:
            cursor.execute("SELECT id_hotel, nom, ville FROM HOTEL ORDER BY nom")
            hotels = dictfetchall(cursor)
        return Response(hotels)
    
    def post(self, request):
        nom = request.data.get('nom')
        ville = request.data.get('ville')
        
        if not all([nom, ville]):
            return Response({'error': 'Missing required fields'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            with connections['oracle'].cursor() as cursor:
                cursor.execute(
                    "INSERT INTO HOTEL (nom, ville) VALUES (:nom, :ville)",
                    {'nom': nom, 'ville': ville}
                )
            return Response({'message': 'Hotel created successfully'}, status=status.HTTP_201_CREATED)
        except Exception as e:
            print(f"\n{'='*60}")
            print(f"ORACLE ERROR - Hotel Creation Failed:")
            print(f"Error Type: {type(e).__name__}")
            print(f"Error Message: {str(e)}")
            print(f"{'='*60}\n")
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

class AvailabilityView(APIView):
    def get(self, request):
        check_date = request.query_params.get('date')
        
        if not check_date:
            return Response({'error': 'Missing date parameter'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            # Validate date format
            datetime.datetime.strptime(check_date, '%Y-%m-%d')
        except ValueError:
            return Response({'error': 'Invalid date format. Use YYYY-MM-DD'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            with connections['oracle'].cursor() as cursor:
                query = """
                    SELECT c.id_chambre, c.numero, c.type, c.prix_nuit, h.nom as hotel_nom
                    FROM CHAMBRE c
                    JOIN HOTEL h ON c.id_hotel = h.id_hotel
                    WHERE NOT EXISTS (
                        SELECT 1 
                        FROM RESERVATION r
                        JOIN RESERVATION_CHAMBRE rc ON r.id_reservation = rc.id_reservation
                        WHERE rc.id_chambre = c.id_chambre
                        AND r.statut != 'ANNULEE'
                        AND TO_DATE(:check_date, 'YYYY-MM-DD') BETWEEN r.date_debut AND r.date_fin
                    )
                    ORDER BY h.nom, c.numero
                """
                cursor.execute(query, {'check_date': check_date})
                available_rooms = dictfetchall(cursor)
            return Response(available_rooms)
        except Exception as e:
            print(f"\n{'='*60}")
            print(f"ORACLE ERROR - Availability Check Failed:")
            print(f"Error Type: {type(e).__name__}")
            print(f"Error Message: {str(e)}")
            print(f"{'='*60}\n")
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
