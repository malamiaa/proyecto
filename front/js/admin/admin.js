const URL_SERVIDOR_ADMIN = "http://127.0.0.1:8000";

const nombreDirectorEl = document.getElementById("nombre_director");
const mensajeAdminEl = document.getElementById("mensaje_admin");
const btnCerrarSesionAdmin = document.getElementById("btn_cerrar_sesion_admin");

const formMateriaAdmin = document.getElementById("form_materia_admin");
const inputNombreMateria = document.getElementById("input_nombre_materia");
const selectProfesorMateria = document.getElementById("select_profesor_materia");
const selectEstudianteMateria = document.getElementById("select_estudiante_materia");
const listaMateriasAdmin = document.getElementById("lista_materias_admin");

const formProfesorAdmin = document.getElementById("form_profesor_admin");
const inputNombreProfesor = document.getElementById("input_nombre_profesor");
const inputCorreoProfesor = document.getElementById("input_correo_profesor");
const inputClaveProfesor = document.getElementById("input_clave_profesor");
const inputMateriaProfesor = document.getElementById("input_materia_profesor");
const listaProfesoresAdmin = document.getElementById("lista_profesores_admin");

const formEstudianteAdmin = document.getElementById("form_estudiante_admin");
const inputNombreEstudiante = document.getElementById("input_nombre_estudiante");
const inputCorreoEstudiante = document.getElementById("input_correo_estudiante");
const inputClaveEstudiante = document.getElementById("input_clave_estudiante");
const inputProgramaEstudiante = document.getElementById("input_programa_estudiante");
const listaEstudiantesAdmin = document.getElementById("lista_estudiantes_admin");

function mostrarMensajeAdmin(texto) {
  if (!mensajeAdminEl) return;
  mensajeAdminEl.textContent = texto;
  mensajeAdminEl.classList.remove("hidden");
}

function borrarRecursoAdmin(ruta, mensajeExito) {
  fetch(URL_SERVIDOR_ADMIN + ruta, { method: "DELETE" })
    .then(function (res) {
      return res.json();
    })
    .then(function (datos) {
      if (datos.ok) {
        mostrarMensajeAdmin(mensajeExito);
        cargarDatosAdmin();
      } else {
        mostrarMensajeAdmin(datos.mensaje || "No se pudo borrar.");
      }
    })
    .catch(function () {
      mostrarMensajeAdmin("Error de conexión al borrar.");
    });
}

function llenarSelectoresEnlace(profesores, estudiantes) {
  if (selectProfesorMateria) {
    selectProfesorMateria.innerHTML = '<option value="">-- Seleccionar profesor --</option>';
    profesores.forEach(function (p) {
      const opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = p.nombre + (p.materia ? " (" + p.materia + ")" : "");
      selectProfesorMateria.appendChild(opt);
    });
  }

  if (selectEstudianteMateria) {
    selectEstudianteMateria.innerHTML = '<option value="">-- Seleccionar estudiante --</option>';
    estudiantes.forEach(function (e) {
      const opt = document.createElement("option");
      opt.value = e.id;
      opt.textContent = e.nombre + (e.programa ? " (" + e.programa + ")" : "");
      selectEstudianteMateria.appendChild(opt);
    });
  }
}

function renderizarListasAdmin(datos) {
  const materias = datos.materias || [];
  const profesores = datos.profesores || [];
  const estudiantes = datos.estudiantes || [];

  llenarSelectoresEnlace(profesores, estudiantes);

  // Materias
  listaMateriasAdmin.innerHTML = "";
  if (materias.length === 0) {
    listaMateriasAdmin.innerHTML = '<li class="text-slate-400">Sin materias asignadas aún.</li>';
  } else {
    materias.forEach(function (m) {
      const li = document.createElement("li");
      li.className = "flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2";
      li.innerHTML =
        '<div><p class="font-semibold text-slate-800">' +
        m.nombre_materia +
        '</p><p class="text-xs text-slate-500">Profesor: ' +
        (m.profesor || "Sin asignar") +
        "</p></div>";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = "Quitar";
      btn.className = "text-xs bg-rose-100 hover:bg-rose-200 text-rose-700 font-medium px-2.5 py-1 rounded";
      btn.addEventListener("click", function () {
        borrarRecursoAdmin("/admin/materia/" + m.id, "Asignación de materia eliminada.");
      });

      li.appendChild(btn);
      listaMateriasAdmin.appendChild(li);
    });
  }

  // Profesores
  listaProfesoresAdmin.innerHTML = "";
  if (profesores.length === 0) {
    listaProfesoresAdmin.innerHTML = '<li class="text-slate-400">Sin profesores registrados.</li>';
  } else {
    profesores.forEach(function (p) {
      const li = document.createElement("li");
      li.className = "flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2";
      li.innerHTML =
        '<div><p class="font-semibold text-slate-800">' +
        p.nombre +
        '</p><p class="text-xs text-slate-500">' +
        p.correo +
        " • " +
        (p.materia || "Sin materia") +
        "</p></div>";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = "Borrar";
      btn.className = "text-xs bg-rose-100 hover:bg-rose-200 text-rose-700 font-medium px-2.5 py-1 rounded";
      btn.addEventListener("click", function () {
        borrarRecursoAdmin("/admin/profesor/" + p.id, "Profesor eliminado.");
      });

      li.appendChild(btn);
      listaProfesoresAdmin.appendChild(li);
    });
  }

  // Estudiantes
  listaEstudiantesAdmin.innerHTML = "";
  if (estudiantes.length === 0) {
    listaEstudiantesAdmin.innerHTML = '<li class="text-slate-400">Sin estudiantes registrados.</li>';
  } else {
    estudiantes.forEach(function (e) {
      const li = document.createElement("li");
      li.className = "flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2";
      li.innerHTML =
        '<div><p class="font-semibold text-slate-800">' +
        e.nombre +
        '</p><p class="text-xs text-slate-500">' +
        e.correo +
        " • " +
        (e.programa || "Sin asignar") +
        "</p></div>";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = "Borrar";
      btn.className = "text-xs bg-rose-100 hover:bg-rose-200 text-rose-700 font-medium px-2.5 py-1 rounded";
      btn.addEventListener("click", function () {
        borrarRecursoAdmin("/admin/estudiante/" + e.id, "Estudiante eliminado.");
      });

      li.appendChild(btn);
      listaEstudiantesAdmin.appendChild(li);
    });
  }
}

function cargarDatosAdmin() {
  fetch(URL_SERVIDOR_ADMIN + "/admin/datos")
    .then(function (res) {
      return res.json();
    })
    .then(function (datos) {
      if (datos.ok) {
        renderizarListasAdmin(datos);
      }
    })
    .catch(function () {
      mostrarMensajeAdmin("No se pudieron cargar los datos del servidor.");
    });
}

if (formMateriaAdmin) {
  formMateriaAdmin.addEventListener("submit", function (e) {
    e.preventDefault();
    const materia = inputNombreMateria.value.trim();
    const profesorId = selectProfesorMateria ? selectProfesorMateria.value : "";
    const estudianteId = selectEstudianteMateria ? selectEstudianteMateria.value : "";

    fetch(URL_SERVIDOR_ADMIN + "/admin/asignar-materia", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        materia: materia,
        profesor_id: profesorId || null,
        estudiante_id: estudianteId || null
      })
    })
      .then(function (res) {
        return res.json();
      })
      .then(function (datos) {
        if (datos.ok) {
          mostrarMensajeAdmin(datos.mensaje || "Materia enlazada.");
          formMateriaAdmin.reset();
          cargarDatosAdmin();
        }
      });
  });
}

if (formProfesorAdmin) {
  formProfesorAdmin.addEventListener("submit", function (e) {
    e.preventDefault();
    fetch(URL_SERVIDOR_ADMIN + "/admin/profesor", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nombre: inputNombreProfesor.value.trim(),
        correo: inputCorreoProfesor.value.trim(),
        clave: inputClaveProfesor.value,
        materia: inputMateriaProfesor.value.trim()
      })
    })
      .then(function (res) {
        return res.json();
      })
      .then(function (datos) {
        if (datos.ok) {
          mostrarMensajeAdmin("Profesor registrado.");
          formProfesorAdmin.reset();
          cargarDatosAdmin();
        }
      });
  });
}

if (formEstudianteAdmin) {
  formEstudianteAdmin.addEventListener("submit", function (e) {
    e.preventDefault();
    fetch(URL_SERVIDOR_ADMIN + "/admin/estudiante", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nombre: inputNombreEstudiante.value.trim(),
        correo: inputCorreoEstudiante.value.trim(),
        clave: inputClaveEstudiante.value,
        programa: inputProgramaEstudiante.value.trim()
      })
    })
      .then(function (res) {
        return res.json();
      })
      .then(function (datos) {
        if (datos.ok) {
          mostrarMensajeAdmin("Estudiante registrado.");
          formEstudianteAdmin.reset();
          cargarDatosAdmin();
        }
      });
  });
}

if (btnCerrarSesionAdmin) {
  btnCerrarSesionAdmin.addEventListener("click", function () {
    localStorage.clear();
    window.location.href = "../index.html";
  });
}

if (nombreDirectorEl) {
  const nombreGuardado = localStorage.getItem("usuario_nombre");
  if (nombreGuardado) {
    nombreDirectorEl.textContent = nombreGuardado;
  }
}

cargarDatosAdmin();