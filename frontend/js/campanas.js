const API = '/api/campanas';

const campo = id => document.getElementById(id);

async function peticion(url, opciones = {}) {

    const respuesta = await fetch(url, opciones);
    const datos = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(datos.mensaje || 'Error en la operación');
    }

    return datos;
}

function mostrarAlerta(mensaje, tipo = 'success') {

    const alerta = document.createElement('div');

    alerta.className = 'alert alert-' + tipo;
    alerta.textContent = mensaje;

    campo('alerta').replaceChildren(alerta);
}

// Listar campañas
async function cargarCampanas() {

    try {

        const parametros = new URLSearchParams({
            estado: campo('estadoFiltro').value,
            tipo: campo('tipoFiltro').value
        });

        const datos = await peticion(API + '?' + parametros);

        mostrarCampanas(datos);

        const activas = await peticion(API + '?estado=activa');

        cargarSelector(activas);

    } catch (error) {
        mostrarAlerta(error.message, 'danger');
    }
}

// Mostrar campañas en la tabla
function mostrarCampanas(datos) {

    const tabla = campo('tablaCampanas');

    tabla.replaceChildren();

    if (datos.length === 0) {

        const fila = tabla.insertRow();
        const celda = fila.insertCell();

        celda.colSpan = 6;
        celda.textContent = 'No hay campañas registradas';

        return;
    }

    datos.forEach(campana => {

        const fila = tabla.insertRow();

        const valores = [
            campana.titulo,
            campana.tipo,
            campana.fechaInicio.substring(0, 10),
            campana.fechaFin.substring(0, 10),
            campana.estado
        ];

        valores.forEach(valor => {
            fila.insertCell().textContent = valor;
        });

        const acciones = fila.insertCell();

        const ver = document.createElement('button');

        ver.className = 'btn btn-outline-success btn-sm me-2';
        ver.textContent = 'Ver donaciones';

        ver.onclick = () => cargarDonaciones(campana._id);

        acciones.appendChild(ver);

        if (campana.estado === 'activa') {

            const cerrar = document.createElement('button');

            cerrar.className = 'btn btn-danger btn-sm';
            cerrar.textContent = 'Cerrar';

            cerrar.onclick = () => cerrarCampana(campana);

            acciones.appendChild(cerrar);
        }
    });
}

// Cargar campañas activas
function cargarSelector(datos) {

    const selector = campo('campanaId');

    selector.replaceChildren();

    const inicial = document.createElement('option');

    inicial.value = '';
    inicial.textContent = 'Seleccione una campaña';

    selector.appendChild(inicial);

    datos.forEach(campana => {

        const opcion = document.createElement('option');

        opcion.value = campana._id;
        opcion.textContent = campana.titulo;

        selector.appendChild(opcion);
    });
}

// Crear campaña
campo('formCampana').addEventListener('submit', async evento => {

    evento.preventDefault();

    const inicio = campo('fechaInicio').value;
    const fin = campo('fechaFin').value;

    if (fin < inicio) {

        mostrarAlerta(
            'La fecha final no puede ser anterior a la inicial',
            'warning'
        );

        return;
    }

    const datos = {

        organizacionId: campo('organizacionId').value.trim(),

        titulo: campo('titulo').value.trim(),

        descripcion: campo('descripcion').value.trim(),

        tipo: campo('tipo').value,

        fechaInicio: inicio,

        fechaFin: fin,

        categoriasIds: campo('categoriasIds').value
            .split(',')
            .map(id => id.trim())
            .filter(id => id !== '')
    };

    try {

        await peticion(API, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(datos)
        });

        campo('formCampana').reset();

        mostrarAlerta('Campaña creada correctamente');

        cargarCampanas();

    } catch (error) {
        mostrarAlerta(error.message, 'danger');
    }
});

// Cerrar campaña
async function cerrarCampana(campana) {

    if (!confirm('¿Desea cerrar esta campaña?')) return;

    try {

        await peticion(API + '/' + campana._id + '/cerrar', {

            method: 'PUT',

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify({
                organizacionId: campana.organizacionId
            })
        });

        mostrarAlerta('Campaña finalizada correctamente');

        cargarCampanas();

    } catch (error) {
        mostrarAlerta(error.message, 'danger');
    }
}

// Asociar una donación
campo('formAsociar').addEventListener('submit', async evento => {

    evento.preventDefault();

    const campanaId = campo('campanaId').value;

    const datos = {

        donacionId: campo('donacionId').value.trim(),

        donanteId: campo('donanteId').value.trim()
    };

    try {

        await peticion(API + '/' + campanaId + '/donaciones', {

            method: 'POST',

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify(datos)
        });

        mostrarAlerta('Donación asociada correctamente');

        campo('formAsociar').reset();

        cargarDonaciones(campanaId);

    } catch (error) {
        mostrarAlerta(error.message, 'danger');
    }
});

// Listar donaciones asociadas
async function cargarDonaciones(campanaId) {

    try {

        const datos = await peticion(
            API + '/' + campanaId + '/donaciones'
        );

        const tabla = campo('tablaDonaciones');

        tabla.replaceChildren();

        if (datos.length === 0) {

            const fila = tabla.insertRow();
            const celda = fila.insertCell();

            celda.colSpan = 3;
            celda.textContent = 'No hay donaciones asociadas';

            return;
        }

        datos.forEach(donacion => {

            const fila = tabla.insertRow();

            fila.insertCell().textContent = donacion.titulo;
            fila.insertCell().textContent = donacion.cantidad;
            fila.insertCell().textContent = donacion.estado;
        });

        tabla.scrollIntoView({
            behavior: 'smooth'
        });

    } catch (error) {
        mostrarAlerta(error.message, 'danger');
    }
}

// Filtros
campo('formFiltros').addEventListener('submit', evento => {

    evento.preventDefault();

    cargarCampanas();
});

cargarCampanas();