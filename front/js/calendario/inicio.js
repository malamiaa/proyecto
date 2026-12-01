// 1. Datos de las 2 materias (banner, imagen/color y profesor asignado)
const materias_disponibles = {
  "Calculo 1": {
    nombre: "Calculo 1",
    profesor: "Luis Perez",
    imagen: "../assets/img/calculo.jpg",
    color_respaldo: "bg-rose-200"
  },
  "Programacion 1": {
    nombre: "Programacion 1",
    profesor: "Ana Gomez",
    imagen: "",
    color_respaldo: "bg-sky-200"
  }
};

// 2. Estado sencillo de la aplicación
let usuario_nombre = localStorage.getItem("usuario_nombre") || "Leonardo Cardozo";
let usuario_rol = localStorage.getItem("usuario_rol") || "estudiante";
let materia_actual = localStorage.getItem("materia_actual") || "Calculo 1";

let fecha_actual = new Date(2026, 10, 1); // Noviembre 2026 (mes 10 porque empieza en 0)
let fecha_seleccionada = "";
let actividades_materia = [];
let actividad_seleccionada_id = null;

// 3. Referencias a elementos del HTML (IDs en español)
const banner_materia = document.getElementById("banner_materia");
const titulo_materia = document.getElementById("titulo_materia");
const menu_materias = document.getElementById("menu_materias");
const opcion_materia_1 = document.getElementById("opcion_materia_1");
const opcion_materia_2 = document.getElementById("opcion_materia_2");
const nombre_profesor = document.getElementById("nombre_profesor");
const nombre_usuario = document.getElementById("nombre_usuario");
const boton_salir = document.getElementById("boton_salir");

const titulo_mes = document.getElementById("titulo_mes");
const boton_mes_anterior = document.getElementById("boton_mes_anterior");
const boton_mes_siguiente = document.getElementById("boton_mes_siguiente");
const botones_profesor = document.getElementById("botones_profesor");
const boton_agregar = document.getElementById("boton_agregar");
const boton_borrar = document.getElementById("boton_borrar");
const cuadricula_calendario = document.getElementById("cuadricula_calendario");
const fecha_seleccionada_texto = document.getElementById("fecha_seleccionada_texto");

const tablon_actividades = document.getElementById("tablon_actividades");
const contador_actividades = document.getElementById("contador_actividades");

const modal_actividad = document.getElementById("modal_actividad");
const formulario_actividad = document.getElementById("formulario_actividad");
const input_titulo_actividad = document.getElementById("input_titulo_actividad");
const input_fecha_entrega = document.getElementById("input_fecha_entrega");
const input_descripcion_actividad = document.getElementById("input_descripcion_actividad");
const input_pdf_visual = document.getElementById("input_pdf_visual");
const boton_cancelar_modal = document.getElementById("boton_cancelar_modal");

const nombres_meses = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
];

// 4. Configurar usuario y permisos según el rol
function configurar_usuario() {
  nombre_usuario.textContent = usuario_nombre;

  if (usuario_rol === "profesor") {
    botones_profesor.classList.remove("hidden");
  } else {
    botones_profesor.classList.add("hidden");
  }
}

// 5. Actualizar banner, título de materia y profesor
function actualizar_encabezado_materia() {
  const info = materias_disponibles[materia_actual] || materias_disponibles["Calculo 1"];
  materia_actual = info.nombre;
  localStorage.setItem("materia_actual", materia_actual);

  titulo_materia.textContent = info.nombre;
  nombre_profesor.textContent = info.profesor;

  if (info.imagen) {
    banner_materia.style.backgroundImage = `url('${info.imagen}')`;
  } else {
    banner_materia.style.backgroundImage = "none";
    banner_materia.classList.add(info.color_respaldo);
  }
}

// 6. Traer actividades desde Python
async function cargar_actividades() {
  try {
    const ruta = `http://127.0.0.1:8000/actividades?materia=${encodeURIComponent(materia_actual)}`;
    const respuesta = await fetch(ruta);
    const datos = await respuesta.json();
    actividades_materia = datos.actividades || [];
  } catch (error) {
    actividades_materia = [];
  }

  dibujar_calendario();
  dibujar_tablon();
}

// 7. Formatear fecha como YYYY-MM-DD
function formatear_fecha(anio, mes_cero_base, dia) {
  const mes = String(mes_cero_base + 1).padStart(2, "0");
  const dia_str = String(dia).padStart(2, "0");
  return `${anio}-${mes}-${dia_str}`;
}

// 8. Dibujar días del mes y el punto si hay actividad en ese día
function dibujar_calendario() {
  const anio = fecha_actual.getFullYear();
  const mes = fecha_actual.getMonth();

  titulo_mes.textContent = `${nombres_meses[mes]} ${anio}`;
  cuadricula_calendario.innerHTML = "";

  // Día de la semana del día 1 (0 = Domingo -> lo pasamos a 6 para que Lunes sea 0)
  let primer_dia_semana = new Date(anio, mes, 1).getDay();
  primer_dia_semana = primer_dia_semana === 0 ? 6 : primer_dia_semana - 1;

  const total_dias_mes = new Date(anio, mes + 1, 0).getDate();

  // Espacios vacíos antes del día 1
  for (let i = 0; i < primer_dia_semana; i++) {
    const vacio = document.createElement("div");
    vacio.className = "h-10";
    cuadricula_calendario.appendChild(vacio);
  }

  // Días del mes
  for (let dia = 1; dia <= total_dias_mes; dia++) {
    const fecha_str = formatear_fecha(anio, mes, dia);
    const tiene_actividad = actividades_materia.some((act) => act.fecha_fin === fecha_str);
    const esta_seleccionado = fecha_seleccionada === fecha_str;

    const boton_dia = document.createElement("button");
    boton_dia.type = "button";
    boton_dia.className =
      "h-10 rounded-xl border flex flex-col items-center justify-center relative transition cursor-pointer " +
      (esta_seleccionado
        ? "bg-slate-900 text-white border-slate-900 font-semibold"
        : "bg-white text-slate-800 border-slate-200 hover:bg-slate-100");

    const numero_dia = document.createElement("span");
    numero_dia.textContent = dia;
    numero_dia.className = "text-xs leading-none";
    boton_dia.appendChild(numero_dia);

    // Punto indicador de actividad
    if (tiene_actividad) {
      const punto = document.createElement("span");
      punto.className =
        "w-1.5 h-1.5 rounded-full mt-1 " +
        (esta_seleccionado ? "bg-rose-400" : "bg-rose-500");
      boton_dia.appendChild(punto);
    }

    boton_dia.addEventListener("click", function () {
      fecha_seleccionada = fecha_str;
      fecha_seleccionada_texto.textContent = `Día seleccionado: ${fecha_seleccionada}`;
      input_fecha_entrega.value = fecha_seleccionada;
      dibujar_calendario();
    });

    cuadricula_calendario.appendChild(boton_dia);
  }
}

// 9. Dibujar tablón de actividades a la derecha
function dibujar_tablon() {
  tablon_actividades.innerHTML = "";
  contador_actividades.textContent = `${actividades_materia.length} actividades`;

  if (actividades_materia.length === 0) {
    tablon_actividades.innerHTML =
      '<p class="text-sm text-slate-500">No hay actividades registradas en esta materia todavía.</p>';
    return;
  }

  actividades_materia.forEach((act) => {
    const tarjeta = document.createElement("div");
    const esta_elegida = actividad_seleccionada_id === act.id;

    tarjeta.className =
      "p-4 rounded-2xl border transition cursor-pointer " +
      (esta_elegida
        ? "bg-slate-100 border-slate-900"
        : "bg-white border-slate-200 hover:bg-slate-50");

    tarjeta.addEventListener("click", function () {
      actividad_seleccionada_id = act.id;
      dibujar_tablon();
    });

    tarjeta.innerHTML = `
      <div class="flex items-start justify-between gap-2">
        <h3 class="font-bold text-slate-800 text-base">${act.nombre_act}</h3>
        <span class="text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
          Entrega: ${act.fecha_fin}
        </span>
      </div>
      <p class="text-sm text-slate-600 mt-1.5">${act.descripcion}</p>
      <div class="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <span>Subida el: ${act.fecha_ini}</span>
        <span>Guía PDF (visual)</span>
      </div>
    `;

    tablon_actividades.appendChild(tarjeta);
  });
}

// 10. Eventos de materias, mes y modal
titulo_materia.addEventListener("click", function () {
  menu_materias.classList.toggle("hidden");
});

opcion_materia_1.addEventListener("click", function () {
  materia_actual = "Calculo 1";
  menu_materias.classList.add("hidden");
  actividad_seleccionada_id = null;
  actualizar_encabezado_materia();
  cargar_actividades();
});

opcion_materia_2.addEventListener("click", function () {
  materia_actual = "Programacion 1";
  menu_materias.classList.add("hidden");
  actividad_seleccionada_id = null;
  actualizar_encabezado_materia();
  cargar_actividades();
});

boton_mes_anterior.addEventListener("click", function () {
  fecha_actual = new Date(fecha_actual.getFullYear(), fecha_actual.getMonth() - 1, 1);
  dibujar_calendario();
});

boton_mes_siguiente.addEventListener("click", function () {
  fecha_actual = new Date(fecha_actual.getFullYear(), fecha_actual.getMonth() + 1, 1);
  dibujar_calendario();
});

boton_agregar.addEventListener("click", function () {
  if (fecha_seleccionada) {
    input_fecha_entrega.value = fecha_seleccionada;
  }
  modal_actividad.classList.remove("hidden");
});

boton_cancelar_modal.addEventListener("click", function () {
  modal_actividad.classList.add("hidden");
  formulario_actividad.reset();
});

formulario_actividad.addEventListener("submit", async function (evento) {
  evento.preventDefault();

  const nueva_actividad = {
    nombre_act: input_titulo_actividad.value.trim(),
    fecha_fin: input_fecha_entrega.value,
    descripcion: input_descripcion_actividad.value.trim(),
    materia: materia_actual
  };

  try {
    await fetch("http://127.0.0.1:8000/actividades", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(nueva_actividad)
    });

    modal_actividad.classList.add("hidden");
    formulario_actividad.reset();
    await cargar_actividades();
  } catch (error) {
    alert("No se pudo guardar la actividad en el servidor.");
  }
});

boton_borrar.addEventListener("click", async function () {
  if (!actividad_seleccionada_id) {
    alert("Primero haz clic sobre una actividad del tablón para seleccionarla.");
    return;
  }

  try {
    await fetch(`http://127.0.0.1:8000/actividades/${actividad_seleccionada_id}`, {
      method: "DELETE"
    });
    actividad_seleccionada_id = null;
    await cargar_actividades();
  } catch (error) {
    alert("No se pudo eliminar la actividad.");
  }
});

boton_salir.addEventListener("click", function () {
  localStorage.clear();
  window.location.href = "../index.html";
});

// 11. Inicio al cargar la página
configurar_usuario();
actualizar_encabezado_materia();
cargar_actividades();