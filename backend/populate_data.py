import oracledb

# Connect to Oracle
connection = oracledb.connect(
    user="hotel_user",
    password="Hotel123",
    dsn="localhost:1521/XEPDB1"
)

cursor = connection.cursor()

try:
    # Insert hotels
    print("Inserting hotels...")
    cursor.execute("INSERT INTO HOTEL (nom, ville) VALUES ('Grand Hotel Nouakchott', 'Nouakchott')")
    cursor.execute("INSERT INTO HOTEL (nom, ville) VALUES ('Hotel Azalai', 'Nouadhibou')")
    cursor.execute("INSERT INTO HOTEL (nom, ville) VALUES ('Oasis Resort', 'Atar')")
    
    # Get hotel IDs
    cursor.execute("SELECT id_hotel, nom FROM HOTEL ORDER BY id_hotel")
    hotels = cursor.fetchall()
    
    if len(hotels) >= 3:
        hotel1_id = hotels[0][0]
        hotel2_id = hotels[1][0]
        hotel3_id = hotels[2][0]
        
        print(f"Hotel IDs: {hotel1_id}, {hotel2_id}, {hotel3_id}")
        
        # Insert rooms for Grand Hotel Nouakchott
        print("Inserting rooms for Grand Hotel Nouakchott...")
        cursor.execute("INSERT INTO CHAMBRE (id_hotel, numero, type, prix_nuit) VALUES (:1, '101', 'SIMPLE', 5000)", [hotel1_id])
        cursor.execute("INSERT INTO CHAMBRE (id_hotel, numero, type, prix_nuit) VALUES (:1, '102', 'SIMPLE', 5000)", [hotel1_id])
        cursor.execute("INSERT INTO CHAMBRE (id_hotel, numero, type, prix_nuit) VALUES (:1, '201', 'DOUBLE', 8000)", [hotel1_id])
        cursor.execute("INSERT INTO CHAMBRE (id_hotel, numero, type, prix_nuit) VALUES (:1, '202', 'DOUBLE', 8000)", [hotel1_id])
        cursor.execute("INSERT INTO CHAMBRE (id_hotel, numero, type, prix_nuit) VALUES (:1, '301', 'SUITE', 15000)", [hotel1_id])
        cursor.execute("INSERT INTO CHAMBRE (id_hotel, numero, type, prix_nuit) VALUES (:1, '302', 'SUITE', 15000)", [hotel1_id])
        
        # Insert rooms for Hotel Azalai
        print("Inserting rooms for Hotel Azalai...")
        cursor.execute("INSERT INTO CHAMBRE (id_hotel, numero, type, prix_nuit) VALUES (:1, '101', 'SIMPLE', 4500)", [hotel2_id])
        cursor.execute("INSERT INTO CHAMBRE (id_hotel, numero, type, prix_nuit) VALUES (:1, '102', 'DOUBLE', 7500)", [hotel2_id])
        cursor.execute("INSERT INTO CHAMBRE (id_hotel, numero, type, prix_nuit) VALUES (:1, '201', 'SUITE', 12000)", [hotel2_id])
        
        # Insert rooms for Oasis Resort
        print("Inserting rooms for Oasis Resort...")
        cursor.execute("INSERT INTO CHAMBRE (id_hotel, numero, type, prix_nuit) VALUES (:1, 'A1', 'SIMPLE', 6000)", [hotel3_id])
        cursor.execute("INSERT INTO CHAMBRE (id_hotel, numero, type, prix_nuit) VALUES (:1, 'A2', 'DOUBLE', 9000)", [hotel3_id])
        cursor.execute("INSERT INTO CHAMBRE (id_hotel, numero, type, prix_nuit) VALUES (:1, 'B1', 'SUITE', 18000)", [hotel3_id])
    
    connection.commit()
    print("\n✓ Sample data inserted successfully!")
    print(f"✓ {len(hotels)} hotels created")
    print("✓ 12 rooms created")
    
except Exception as e:
    print(f"Error: {e}")
    connection.rollback()
finally:
    cursor.close()
    connection.close()
