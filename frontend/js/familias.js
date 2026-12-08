
const API = '/api/familias';

const campo = id => document.getElementById(id);

let registros = [];

// Validar la sesión del usuario.
function validarSesion() {

    const token = localStorage.getItem('token');
    let usuario;

    try {
        usuario = JSON.parse(localStorage.getItem('usuario'));
    } catch {
        usuario = null;
    }

    if (!token || !usuario) {
        window.location.href = 'login.html';
        return false;
    }

    if (usuario.rol !== 'organizacion') {
        alert('Este módulo es exclusivo para organizaciones.');
        window.location.href = 'index.html';
        return false;
    }

    return true;
}

// Realizar peticiones autenticadas al backend.
async function peticion(url, opciones = {}) {

    const token = localStorage.getItem('token');

    const respuesta = await fetch(url, {
        ...opciones,
        headers: {
            'Content-Type': 'application/json',
            ...opciones.headers,
            'Authorization': `Bearer ${token}`
        }
    });

    if (respuesta.status === 401) {

        localStorage.removeItem('token');
        localStorage.removeItem('usuario');

        window.location.href = 'login.html';

        throw new Error('La sesión ha expirado.');
    }

    const datos = await respuesta.json().catch(() => null);

    if (!respuesta.ok) {
        throw new Error(
            datos?.mensaje || 'Error en la operación.'
        );
    }

    return datos;
}

// Mostrar mensajes de éxito o error.
function mostrarAlerta(mensaje, tipo = 'success') {

    const alerta = document.createElement('div');

    alerta.className = `alert alert-${tipo}`;
    alerta.textContent = mensaje;

    campo('alerta').replaceChildren(alerta);
}

// Consultar las familias beneficiarias.
async function cargarFamilias() {

    try {

        registros = await peticion(API);

        aplicarFiltros();

    } catch (error) {

        registros = [];

        mostrarFamilias([]);

        mostrarAlerta(error.message, 'danger');
    }
}

// Aplicar los filtros seleccionados.
function aplicarFiltros() {

    const provincia = campo('filtroProvincia').value;
    const estado = campo('filtroEstado').value;

    const familias = registros.filter(familia => {

        const coincideProvincia =
            !provincia || familia.provincia === provincia;

        const coincideEstado =
            !estado || familia.estado === estado;

        return coincideProvincia && coincideEstado;
    });

    mostrarFamilias(familias);
}

// Mostrar las familias en la tabla.
function mostrarFamilias(familias) {

    const tabla = campo('tablaFamilias');

    tabla.replaceChildren();

    if (familias.length === 0) {

        const fila = tabla.insertRow();
        const celda = fila.insertCell();

        celda.colSpan = 10;
        celda.className = 'text-center text-muted';
        celda.textContent = 'No se encontraron familias beneficiarias.';

        return;
    }

    familias.forEach(familia => {

        const fila = tabla.insertRow();

        fila.insertCell().textContent =
            familia.nombreResponsable;

        fila.insertCell().textContent =
            familia.identificacionResponsable;

        fila.insertCell().textContent =
            familia.telefono || 'No registrado';

        fila.insertCell().textContent =
            familia.provincia;

        fila.insertCell().textContent =
            familia.canton;

        fila.insertCell().textContent =
            familia.cantidadIntegrantes;

        fila.insertCell().textContent =
            familia.condicionVulnerabilidad;

        // Mostrar el estado de la familia.
        const celdaEstado = fila.insertCell();
        const estado = document.createElement('span');

        estado.className = familia.estado === 'activa'
            ? 'badge text-bg-success'
            : 'badge text-bg-secondary';

        estado.textContent = familia.estado === 'activa'
            ? 'Activa'
            : 'Inactiva';

        celdaEstado.appendChild(estado);

        fila.insertCell().textContent =
            familia.fechaRegistro
                ? new Date(familia.fechaRegistro)
                    .toLocaleDateString('es-CR')
                : '-';

        // Botones de acciones.
        const acciones = fila.insertCell();

        const btnEditar = document.createElement('button');

        btnEditar.type = 'button';
        btnEditar.className = 'btn btn-warning btn-sm me-1 mb-1';
        btnEditar.textContent = 'Editar';

        btnEditar.addEventListener('click', () => {
            editarFamilia(familia._id);
        });

        acciones.appendChild(btnEditar);

        const btnEstado = document.createElement('button');

        btnEstado.type = 'button';

        if (familia.estado === 'activa') {

            btnEstado.className = 'btn btn-danger btn-sm mb-1';
            btnEstado.textContent = 'Desactivar';

            btnEstado.addEventListener('click', () => {
                cambiarEstado(familia._id, 'desactivar');
            });

        } else {

            btnEstado.className = 'btn btn-success btn-sm mb-1';
            btnEstado.textContent = 'Activar';

            btnEstado.addEventListener('click', () => {
                cambiarEstado(familia._id, 'activar');
            });
        }

        acciones.appendChild(btnEstado);
    });
}

// Registrar o actualizar una familia.
async function guardarFamilia(evento) {

    evento.preventDefault();

    const id = campo('familiaId').value;

    const datos = {

        nombreResponsable:
            campo('nombreResponsable').value.trim(),

        identificacionResponsable:
            campo('identificacionResponsable').value.trim(),

        telefono:
            campo('telefono').value.trim() || null,

        provincia:
            campo('provincia').value,

        canton:
            campo('canton').value.trim(),

        cantidadIntegrantes:
            Number(campo('cantidadIntegrantes').value),

        condicionVulnerabilidad:
            campo('condicionVulnerabilidad').value.trim()
    };

    if (!datos.nombreResponsable ||
        !datos.identificacionResponsable ||
        !datos.provincia ||
        !datos.canton ||
        !datos.condicionVulnerabilidad ||
        !Number.isInteger(datos.cantidadIntegrantes) ||
        datos.cantidadIntegrantes < 1) {

        mostrarAlerta(
            'Complete correctamente los campos obligatorios.',
            'warning'
        );

        return;
    }

    campo('btnGuardar').disabled = true;

    try {

        const respuesta = await peticion(
            id ? `${API}/${id}` : API,
            {
                method: id ? 'PUT' : 'POST',
                body: JSON.stringify(datos)
            }
        );

        mostrarAlerta(
            respuesta.mensaje ||
            'Familia guardada correctamente.'
        );

        limpiarFormulario();

        await cargarFamilias();

    } catch (error) {

        mostrarAlerta(error.message, 'danger');

    } finally {

        campo('btnGuardar').disabled = false;
    }
}

// Cargar los datos de una familia para editarla.
async function editarFamilia(id) {

    try {

        const familia = await peticion(`${API}/${id}`);

        campo('familiaId').value =
            familia._id;

        campo('nombreResponsable').value =
            familia.nombreResponsable;

        campo('identificacionResponsable').value =
            familia.identificacionResponsable;

        campo('telefono').value =
            familia.telefono || '';

        campo('provincia').value =
            familia.provincia;

        campo('canton').value =
            familia.canton;

        campo('cantidadIntegrantes').value =
            familia.cantidadIntegrantes;

        campo('condicionVulnerabilidad').value =
            familia.condicionVulnerabilidad;

        campo('tituloFormulario').textContent =
            'Editar familia beneficiaria';

        campo('btnGuardar').textContent =
            'Actualizar familia';

        campo('tituloFormulario').scrollIntoView({
            behavior: 'smooth'
        });

    } catch (error) {

        mostrarAlerta(error.message, 'danger');
    }
}

// Activar o desactivar una familia.
async function cambiarEstado(id, accion) {

    const confirmar = window.confirm(
        `¿Desea ${accion} esta familia beneficiaria?`
    );

    if (!confirmar) {
        return;
    }

    try {

        const respuesta = await peticion(
            `${API}/${id}/${accion}`,
            {
                method: 'PATCH'
            }
        );

        mostrarAlerta(
            respuesta.mensaje ||
            'Estado actualizado correctamente.'
        );

        await cargarFamilias();

    } catch (error) {

        mostrarAlerta(error.message, 'danger');
    }
}

// Limpiar el formulario de registro y edición.
function limpiarFormulario() {

    campo('formFamilia').reset();

    campo('familiaId').value = '';

    campo('tituloFormulario').textContent =
        'Registrar familia beneficiaria';

    campo('btnGuardar').textContent =
        'Guardar familia';
}

// Limpiar los filtros de búsqueda.
function limpiarFiltros() {

    campo('formFiltros').reset();

    aplicarFiltros();
}

// Inicializar la página.
document.addEventListener('DOMContentLoaded', () => {

    if (!validarSesion()) {
        return;
    }

    campo('formFamilia').addEventListener(
        'submit',
        guardarFamilia
    );

    campo('formFiltros').addEventListener(
        'submit',
        evento => {

            evento.preventDefault();

            aplicarFiltros();
        }
    );

    campo('btnLimpiarFormulario').addEventListener(
        'click',
        limpiarFormulario
    );

    campo('btnLimpiarFiltros').addEventListener(
        'click',
        limpiarFiltros
    );

    cargarFamilias();
});
