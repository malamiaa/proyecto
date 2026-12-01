const formulario_login = document.getElementById("formulario_login");
const correo_usuario = document.getElementById("correo_usuario");
const clave_usuario = document.getElementById("clave_usuario");
const mensaje_error = document.getElementById("mensaje_error");

formulario_login.addEventListener("submit", async function (evento) {
  evento.preventDefault();

  mensaje_error.classList.add("hidden");
  mensaje_error.textContent = "";

  const correo = correo_usuario.value.trim();
  const contrasena = clave_usuario.value.trim();

  try {
    const respuesta = await fetch("http://127.0.0.1:8000/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ correo: correo, contrasena: contrasena })
    });

    const datos = await respuesta.json();

    if (!respuesta.ok || !datos.ok) {
      mensaje_error.textContent = datos.mensaje || "Datos incorrectos";
      mensaje_error.classList.remove("hidden");
      return;
    }

    localStorage.removeItem("usuario_nombre");
    localStorage.removeItem("usuario_rol");
    localStorage.removeItem("materia_actual");

    localStorage.setItem("usuario_nombre", datos.nombre || "");
    localStorage.setItem("usuario_rol", datos.rol || "");
    localStorage.setItem("materia_actual", datos.materia_inicial || "Calculo 1");

    if (datos.rol === "director") {
      window.location.href = "pages/Admin.html";
    } else {
      window.location.href = "pages/Inicio.html";
    }
  } catch (error) {
    mensaje_error.textContent = "No se pudo conectar con el servidor de Python.";
    mensaje_error.classList.remove("hidden");
  }
});