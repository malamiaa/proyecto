import mysql.connector

def obtener_conexion():
    return mysql.connector.connect(
        user='root',
        password ='',
        host='localhost',
        db='prueba'
    )

print(obtener_conexion)
