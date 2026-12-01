from datetime import date
from http.server import BaseHTTPRequestHandler, HTTPServer
import json
import os
import sys

# Permite importar desde back/conexion/conexion.py
sys.path.append(os.path.join(os.path.dirname(__file__), "back", "conexion"))
from conexion import obtener_conexion


def separar_nombre_apellido(nombre_completo):
    partes = nombre_completo.strip().split(" ", 1)
    nombre = partes[0] if len(partes) > 0 else ""
    apellido = partes[1] if len(partes) > 1 else ""
    return nombre, apellido


def obtener_datos_admin():
    conexion = obtener_conexion()
    cursor = conexion.cursor(dictionary=True)

    cursor.execute("SELECT id, nombre, apellido, correo, nom_carrera FROM profesores")
    profesores_bd = cursor.fetchall()

    cursor.execute("SELECT id, nombre, apellido, correo, nom_carrera FROM estudiantes")
    estudiantes_bd = cursor.fetchall()

    cursor.close()
    conexion.close()

    profesores_lista = []
    materias_lista = []

    for p in profesores_bd:
        nombre_completo = f"{p['nombre']} {p['apellido']}".strip()
        profesores_lista.append({
            "id": p["id"],
            "nombre": nombre_completo,
            "correo": p["correo"],
            "materia": p["nom_carrera"],
        })
        if p["nom_carrera"]:
            materias_lista.append({
                "id": p["id"],
                "nombre_materia": p["nom_carrera"],
                "programa": p["nom_carrera"],
                "profesor": nombre_completo,
            })

    estudiantes_lista = []
    for e in estudiantes_bd:
        estudiantes_lista.append({
            "id": e["id"],
            "nombre": f"{e['nombre']} {e['apellido']}".strip(),
            "correo": e["correo"],
            "programa": e["nom_carrera"],
        })

    return {
        "ok": True,
        "materias": materias_lista,
        "profesores": profesores_lista,
        "estudiantes": estudiantes_lista,
    }


def guardar_materia_admin(datos):
    nombre_materia = datos.get("nombre_materia", "").strip()
    programa = datos.get("programa", "").strip()
    profesor = datos.get("profesor", "").strip()
    valor_materia = nombre_materia if nombre_materia else programa

    conexion = obtener_conexion()
    cursor = conexion.cursor()
    cursor.execute(
        "UPDATE profesores SET nom_carrera = %s WHERE CONCAT(nombre, ' ', apellido) LIKE %s OR nombre LIKE %s",
        (valor_materia, f"%{profesor}%", f"%{profesor}%"),
    )
    conexion.commit()
    cursor.close()
    conexion.close()
    return {"ok": True, "mensaje": "Materia asignada correctamente"}


def guardar_profesor_admin(datos):
    nombre, apellido = separar_nombre_apellido(datos.get("nombre", ""))
    correo = datos.get("correo", "").strip()
    clave = datos.get("clave", "")[:10]
    materia = datos.get("materia", "").strip()

    conexion = obtener_conexion()
    cursor = conexion.cursor()
    cursor.execute(
        "INSERT INTO profesores (nombre, apellido, correo, `contraseña`, nom_carrera) VALUES (%s, %s, %s, %s, %s)",
        (nombre, apellido, correo, clave, materia),
    )
    conexion.commit()
    cursor.close()
    conexion.close()
    return {"ok": True, "mensaje": "Profesor registrado"}


def guardar_estudiante_admin(datos):
    nombre, apellido = separar_nombre_apellido(datos.get("nombre", ""))
    correo = datos.get("correo", "").strip()
    clave = datos.get("clave", "")[:10]
    programa = datos.get("programa", "").strip()

    conexion = obtener_conexion()
    cursor = conexion.cursor()
    cursor.execute(
        "INSERT INTO estudiantes (nombre, apellido, correo, `contraseña`, nom_carrera) VALUES (%s, %s, %s, %s, %s)",
        (nombre, apellido, correo, clave, programa),
    )
    conexion.commit()
    cursor.close()
    conexion.close()
    return {"ok": True, "mensaje": "Estudiante registrado"}


def asignar_materia_admin(datos):
    materia = datos.get("materia", "").strip()
    profesor_id = datos.get("profesor_id")
    estudiante_id = datos.get("estudiante_id")

    conexion = obtener_conexion()
    cursor = conexion.cursor()

    if profesor_id:
        cursor.execute(
            "UPDATE profesores SET nom_carrera = %s WHERE id = %s",
            (materia, int(profesor_id)),
        )

    if estudiante_id:
        cursor.execute(
            "UPDATE estudiantes SET nom_carrera = %s WHERE id = %s",
            (materia, int(estudiante_id)),
        )

    conexion.commit()
    cursor.close()
    conexion.close()
    return {"ok": True, "mensaje": "Materia enlazada correctamente"}


def borrar_profesor_admin(id_profesor):
    conexion = obtener_conexion()
    cursor = conexion.cursor()
    cursor.execute("DELETE FROM profesores WHERE id = %s", (id_profesor,))
    conexion.commit()
    cursor.close()
    conexion.close()


def borrar_estudiante_admin(id_estudiante):
    conexion = obtener_conexion()
    cursor = conexion.cursor()
    cursor.execute("DELETE FROM estudiantes WHERE id = %s", (id_estudiante,))
    conexion.commit()
    cursor.close()
    conexion.close()


def limpiar_materia_profesor_admin(id_profesor):
    conexion = obtener_conexion()
    cursor = conexion.cursor()
    cursor.execute("UPDATE profesores SET nom_carrera = '' WHERE id = %s", (id_profesor,))
    conexion.commit()
    cursor.close()
    conexion.close()


def iniciar_sesion(correo, contrasena):
    conexion = obtener_conexion()
    cursor = conexion.cursor(dictionary=True)

    # 1. Revisar directores de programa
    cursor.execute(
        "SELECT id, nombre, apellido, correo, nom_carrera FROM directores WHERE correo = %s AND `contraseña` = %s",
        (correo, contrasena),
    )
    director = cursor.fetchone()

    if director:
        cursor.close()
        conexion.close()
        return {
            "ok": True,
            "rol": "director",
            "nombre": f"{director['nombre']} {director['apellido']}".strip(),
            "materia_inicial": director["nom_carrera"],
        }

    # 2. Revisar profesores
    cursor.execute(
        "SELECT id, nombre, apellido, correo, nom_carrera FROM profesores WHERE correo = %s AND `contraseña` = %s",
        (correo, contrasena),
    )
    profesor = cursor.fetchone()

    if profesor:
        cursor.close()
        conexion.close()
        return {
            "ok": True,
            "rol": "profesor",
            "nombre": f"{profesor['nombre']} {profesor['apellido']}".strip(),
            "materia_inicial": profesor["nom_carrera"],
        }

    # 3. Revisar estudiantes
    cursor.execute(
        "SELECT id, nombre, apellido, correo, nom_carrera FROM estudiantes WHERE correo = %s AND `contraseña` = %s",
        (correo, contrasena),
    )
    estudiante = cursor.fetchone()
    cursor.close()
    conexion.close()

    if estudiante:
        materia_est = estudiante["nom_carrera"] if estudiante["nom_carrera"] else "Calculo 1"
        return {
            "ok": True,
            "rol": "estudiante",
            "nombre": f"{estudiante['nombre']} {estudiante['apellido']}".strip(),
            "materia_inicial": materia_est,
        }

    return {"ok": False, "mensaje": "Correo o contraseña incorrectos"}


def listar_actividades(materia):
    conexion = obtener_conexion()
    cursor = conexion.cursor(dictionary=True)
    cursor.execute(
        "SELECT id, nombre_act, fecha_ini, fecha_fin, descripcion, materia FROM actividades WHERE materia = %s ORDER BY fecha_fin ASC",
        (materia,),
    )
    filas = cursor.fetchall()
    cursor.close()
    conexion.close()

    for fila in filas:
        fila["fecha_ini"] = str(fila["fecha_ini"])
        fila["fecha_fin"] = str(fila["fecha_fin"])

    return filas


def crear_actividad(datos):
    conexion = obtener_conexion()
    cursor = conexion.cursor()
    hoy = str(date.today())

    cursor.execute(
        """
        INSERT INTO actividades (nombre_act, fecha_ini, fecha_fin, descripcion, materia)
        VALUES (%s, %s, %s, %s, %s)
        """,
        (
            datos.get("nombre_act", "Actividad"),
            hoy,
            datos.get("fecha_fin", hoy),
            datos.get("descripcion", ""),
            datos.get("materia", "Calculo 1"),
        ),
    )
    conexion.commit()
    nuevo_id = cursor.lastrowid
    cursor.close()
    conexion.close()
    return nuevo_id


def borrar_actividad(id_actividad):
    conexion = obtener_conexion()
    cursor = conexion.cursor()
    cursor.execute("DELETE FROM actividades WHERE id = %s", (id_actividad,))
    conexion.commit()
    cursor.close()
    conexion.close()


class Manejador(BaseHTTPRequestHandler):
    def responder_json(self, estado, datos):
        self.send_response(estado)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()
        self.wfile.write(json.dumps(datos, ensure_ascii=False).encode("utf-8"))

    def do_OPTIONS(self):
        self.responder_json(200, {"ok": True})

    def do_GET(self):
        if self.path == "/admin/datos":
            datos_admin = obtener_datos_admin()
            self.responder_json(200, datos_admin)

        elif self.path.startswith("/actividades"):
            materia = "Calculo 1"
            if "?materia=" in self.path:
                materia = self.path.split("?materia=", 1)[1].replace("%20", " ")
            actividades = listar_actividades(materia)
            self.responder_json(200, {"ok": True, "actividades": actividades})

        else:
            self.responder_json(404, {"ok": False, "mensaje": "Ruta no encontrada"})

    def do_POST(self):
        longitud = int(self.headers.get("Content-Length", 0))
        cuerpo = self.rfile.read(longitud).decode("utf-8")
        datos = json.loads(cuerpo) if cuerpo else {}

        if self.path == "/login":
            resultado = iniciar_sesion(
                datos.get("correo", ""), datos.get("contrasena", "")
            )
            estado = 200 if resultado.get("ok") else 401
            self.responder_json(estado, resultado)

        elif self.path == "/actividades":
            nuevo_id = crear_actividad(datos)
            self.responder_json(201, {"ok": True, "id": nuevo_id})

        elif self.path == "/admin/materia":
            self.responder_json(200, guardar_materia_admin(datos))

        elif self.path == "/admin/profesor":
            self.responder_json(201, guardar_profesor_admin(datos))

        elif self.path == "/admin/estudiante":
            self.responder_json(201, guardar_estudiante_admin(datos))

        elif self.path == "/admin/asignar-materia":
            self.responder_json(200, asignar_materia_admin(datos))

        else:
            self.responder_json(404, {"ok": False, "mensaje": "Ruta no encontrada"})

    def do_DELETE(self):
        if self.path.startswith("/actividades/"):
            id_texto = self.path.split("/actividades/", 1)[1]
            if id_texto.isdigit():
                borrar_actividad(int(id_texto))
                self.responder_json(200, {"ok": True})
            else:
                self.responder_json(400, {"ok": False, "mensaje": "ID invalido"})

        elif self.path.startswith("/admin/profesor/"):
            id_texto = self.path.split("/admin/profesor/", 1)[1]
            if id_texto.isdigit():
                borrar_profesor_admin(int(id_texto))
                self.responder_json(200, {"ok": True})
            else:
                self.responder_json(400, {"ok": False, "mensaje": "ID invalido"})

        elif self.path.startswith("/admin/estudiante/"):
            id_texto = self.path.split("/admin/estudiante/", 1)[1]
            if id_texto.isdigit():
                borrar_estudiante_admin(int(id_texto))
                self.responder_json(200, {"ok": True})
            else:
                self.responder_json(400, {"ok": False, "mensaje": "ID invalido"})

        elif self.path.startswith("/admin/materia/"):
            id_texto = self.path.split("/admin/materia/", 1)[1]
            if id_texto.isdigit():
                limpiar_materia_profesor_admin(int(id_texto))
                self.responder_json(200, {"ok": True})
            else:
                self.responder_json(400, {"ok": False, "mensaje": "ID invalido"})


if __name__ == "__main__":
    servidor = HTTPServer(("127.0.0.1", 8000), Manejador)
    print("Servidor corriendo en http://127.0.0.1:8000")
    servidor.serve_forever()