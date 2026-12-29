// SELECCIONAMOS LOS ELEMENTOS HTML
const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");
const taskList = document.querySelector("#task-list");

const total = document.querySelector("#total");
const pending = document.querySelector("#pending");
const completed = document.querySelector("#completed");
const submitBtn = document.querySelector("#submit-btn");

const emptyMessage = document.querySelector("#empty-message");
const filterButtons = document.querySelectorAll(".filter");
const botonEliminarCompletadas = document.querySelector("#clear-completed");

botonEliminarCompletadas.addEventListener("click", eliminarCompletadas);

// ARREGLO DE TAREAS

let tareas = [];
let filtroActual = "all";
let tareaEditandoId = null;

// AGREGAR TAREAS

function agregarTarea(titulo) {
    const nuevaTarea = {
        id: Date.now(),
        titulo: titulo,
        completada: false
    };

    tareas.push(nuevaTarea);
    guardarTareas();
    mostrarTareas();
}

// MOSTRAR TAREAS

function mostrarTareas() {
    taskList.innerHTML = "";

    let tareasFiltradas = tareas;

    if (filtroActual === "pending") {
        tareasFiltradas = tareas.filter(tarea => !tarea.completada);
    }

    if (filtroActual === "completed") {
        tareasFiltradas = tareas.filter(tarea => tarea.completada);
    }

    tareasFiltradas.forEach(tarea => {
        const li = document.createElement("li");

        li.className = `task-item ${tarea.completada ? "done" : ""}`;

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = tarea.completada;
        checkbox.setAttribute("aria-label", `Completar ${tarea.titulo}`);

        checkbox.addEventListener("change", () => {
            completarTarea(tarea.id);
        });

        const span = document.createElement("span");
        span.className = "task-title"
        span.textContent = tarea.titulo;

        const botonEliminar = document.createElement("button");
        botonEliminar.type = "button";
        botonEliminar.className = "delete-btn";
        botonEliminar.textContent = "Eliminar";

        botonEliminar.addEventListener("click", () => {
            eliminarTarea(tarea.id);
        });

        const botonEditar = document.createElement("button");
        botonEditar.type = "button";
        botonEditar.className = "edit-btn";
        botonEditar.textContent = "Editar";

        botonEditar.addEventListener("click", () => {
            console.log("Botón Editar presionado");
            console.log("ID de la tarea:", tarea.id);
            iniciarEdicion(tarea.id);
        });

        li.append(checkbox, span, botonEditar ,botonEliminar);

        taskList.appendChild(li);
    });

    emptyMessage.hidden = tareasFiltradas.length > 0;

    actualizarEstadisticas();
}

// COMPLETAR TAREAS

function completarTarea(id) {
    tareas = tareas.map(tarea => {
        if (tarea.id === id) {
            return {
                ...tarea,
                completada: !tarea.completada
            };
        }

        return tarea;
    });

    guardarTareas();
    mostrarTareas();
}

// ELIMINAR TAREAS

function eliminarTarea(id) {
    tareas = tareas.filter(tarea => tarea.id !== id);

    guardarTareas();
    mostrarTareas();
}

// ACTUALIZAR ESTADÍSTICAS

function actualizarEstadisticas() {
    console.log("Actualizando estadísticas...");

    console.log("Tareas actuales:", tareas);

    console.log("TOTAL:", total);
    console.log("PENDING:", pending);
    console.log("COMPLETED:", completed);

    total.textContent = tareas.length;

    pending.textContent = tareas.filter(
        tarea => !tarea.completada
    ).length;

    completed.textContent = tareas.filter(
        tarea => tarea.completada
    ).length;
}

// GUARDAR TAREAS EN EL NAVEGADOR

function guardarTareas() {
    localStorage.setItem("taskflow", JSON.stringify(tareas));
}

// RECUPERAR TAREAS GUARDADAS

function cargarTareas() {
    try {
        const guardadas = JSON.parse(localStorage.getItem("taskflow"));
        tareas = Array.isArray(guardadas) ? guardadas : [];
    } catch {
        tareas = [];
    }

    mostrarTareas();
}

// FORMULARIO

form.addEventListener("submit", (event) => {
    event.preventDefault();

    const titulo = input.value.trim();

    if (titulo === "") {
        return;
    }

    if (tareaEditandoId !== null) {
        tareas = tareas.map(tarea => {
            if (tarea.id === tareaEditandoId) {
                return {
                    ...tarea,
                    titulo: titulo
                };
            }
            return tarea;
        });
        tareaEditandoId = null;
        submitBtn.textContent = "+ Agregar";
        guardarTareas();
        mostrarTareas();
    } else {
        agregarTarea(titulo);
    }
    input.value = "";
    input.focus();
});

// FILTROS

filterButtons.forEach(boton => {
    boton.addEventListener("click", () => {

        filtroActual = boton.dataset.filter;

        filterButtons.forEach(b => {
            b.classList.remove("active");
        });

        boton.classList.add("active");

        mostrarTareas();
    });
});

// ELIMINAR TODAS LAS TAREAS COMPLETADAS

function eliminarCompletadas() {
    const completadas = tareas.filter(tarea => tarea.completada);

    if (completadas.length === 0) {
        return;
    }

    const confirmado = confirm("¿Eliminar todas las tareas completadas?");

    if (!confirmado) {
        return;
    }

    tareas = tareas.filter(tarea => !tarea.completada);

    guardarTareas();
    mostrarTareas();
}

// EDITAR UNA TAREA

function iniciarEdicion(id) {
    const tarea = tareas.find(
        tarea => tarea.id === id
    );
    if (!tarea) {
        return;
    }
    tareaEditandoId = id;
    input.value = tarea.titulo;
    input.focus();

    submitBtn.textContent = "Guardar cambios";
}



cargarTareas();