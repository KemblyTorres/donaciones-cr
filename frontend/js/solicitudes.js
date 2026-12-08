
const API = '/api/solicitudes';
const API_DONACIONES = '/api/donaciones';
const API_FAMILIAS = '/api/familias';
const API_ORGANIZACIONES = '/api/organizaciones';
const API_HISTORIAL = '/api/historial';

const campo = id => document.getElementById(id);

let usuario = null;
let registros = [];

let donaciones = new Map();
let familias = new Map();
let organizaciones = new Map();

let modalRechazo = null;

// Validar la sesión del usuario.
function validarSesion() {

    const token = localStorage.getItem('token');

    try {
        usuario = JSON.parse(
            localStorage.getItem('usuario')
        );
    } catch {
        usuario = null;
    }

    if (!token || !usuario) {

        window.location.href = 'login.html';

        return false;
    }

    if (!['organizacion', 'donante'].includes(usuario.rol)) {

        alert('No tiene permisos para acceder a este módulo.');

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

// Configurar la interfaz según el rol.
function configurarInterfaz() {

    if (usuario.rol === 'organizacion') {

        campo('seccionRegistro').classList.remove('d-none');

        campo('tituloPagina').textContent =
            'Gestión de solicitudes y entregas';

        campo('tituloListado').textContent =
            'Solicitudes realizadas';

    } else {

        campo('seccionRegistro').classList.add('d-none');

        campo('tituloPagina').textContent =
            'Gestión de solicitudes recibidas';

        campo('tituloListado').textContent =
            'Solicitudes recibidas';
    }
}

// Cargar las donaciones disponibles.
async function cargarDonacionesDisponibles() {

    const selector = campo('donacionId');

    selector.replaceChildren(
        new Option('Seleccione una donación', '')
    );

    let pagina = 1;
    let totalPaginas = 1;

    const disponibles = [];

    do {

        const datos = await peticion(
            `${API_DONACIONES}?pagina=${pagina}&limite=100`
        );

        disponibles.push(...datos.donaciones);

        totalPaginas = datos.totalPaginas;

        pagina++;

    } while (pagina <= totalPaginas);

    disponibles.forEach(donacion => {

        donaciones.set(donacion._id, donacion);

        const opcion = new Option(
            `${donacion.titulo} - Cantidad: ${donacion.cantidad}`,
            donacion._id
        );

        selector.appendChild(opcion);
    });

    if (disponibles.length === 0) {

        selector.options[0].textContent =
            'No hay donaciones disponibles';
    }
}

// Cargar las familias de la organización.
async function cargarFamilias() {

    const datos = await peticion(API_FAMILIAS);

    const selector = campo('familiaId');

    selector.replaceChildren(
        new Option('Sin familia asociada', '')
    );

    familias.clear();

    datos.forEach(familia => {

        familias.set(familia._id, familia);

        if (familia.estado === 'activa') {

            const opcion = new Option(
                familia.nombreResponsable,
                familia._id
            );

            selector.appendChild(opcion);
        }
    });
}

// Consultar una donación por su identificador.
async function obtenerDonacion(id) {

    const donacion = await peticion(
        `${API_DONACIONES}/${id}`
    );

    donaciones.set(id, donacion);

    return donacion;
}

// Consultar una organización por su identificador.
async function obtenerOrganizacion(id) {

    if (organizaciones.has(id)) {

        return organizaciones.get(id);
    }

    const organizacion = await peticion(
        `${API_ORGANIZACIONES}/${id}`
    );

    organizaciones.set(id, organizacion);

    return organizacion;
}


// Consultar las solicitudes del usuario autenticado.
async function cargarSolicitudes() {

    try {

        registros = await peticion(API);

        // Obtener los identificadores sin duplicados.
        const donacionesIds = [
            ...new Set(registros.map(s => s.donacionId))
        ];

        const organizacionesIds = [
            ...new Set(registros.map(s => s.organizacionId))
        ];

        // Consultar los datos actualizados de las donaciones.
        await Promise.all(
            donacionesIds.map(async id => {

                donaciones.delete(id);

                try {
                    await obtenerDonacion(id);
                } catch (error) {
                    console.error(error.message);
                }
            })
        );

        // Consultar los nombres de las organizaciones.
        await Promise.all(
            organizacionesIds.map(async id => {

                try {
                    await obtenerOrganizacion(id);
                } catch (error) {
                    console.error(error.message);
                }
            })
        );

        aplicarFiltros();

    } catch (error) {

        registros = [];

        mostrarSolicitudes([]);

        mostrarAlerta(error.message, 'danger');
    }
}

// Aplicar los filtros de búsqueda.
function aplicarFiltros() {

    const estado = campo('filtroEstado').value;

    const buscar = campo('filtroDonacion')
        .value.trim().toLowerCase();

    const solicitudes = registros.filter(solicitud => {

        const donacion = donaciones.get(
            solicitud.donacionId
        );

        const titulo = donacion?.titulo || '';

        const coincideEstado =
            !estado || solicitud.estado === estado;

        const coincideDonacion =
            !buscar ||
            titulo.toLowerCase().includes(buscar);

        return coincideEstado && coincideDonacion;
    });

    mostrarSolicitudes(solicitudes);
}

// Formatear las fechas.
function formatearFecha(fecha) {

    return fecha
        ? new Date(fecha).toLocaleString('es-CR')
        : '-';
}

// Formatear los nombres de los estados.
function formatearEstado(estado) {

    if (!estado) {
        return 'No disponible';
    }

    const texto = estado.replaceAll('_', ' ');

    return texto.charAt(0).toUpperCase() +
        texto.slice(1);
}

// Crear una etiqueta para representar un estado.
function crearEtiquetaEstado(estado) {

    const colores = {

        disponible: 'success',
        pendiente: 'warning',
        solicitada: 'warning',
        aceptada: 'success',
        rechazada: 'danger',
        cancelada: 'secondary',
        en_entrega: 'primary',
        entregada: 'success'
    };

    const etiqueta = document.createElement('span');

    etiqueta.className =
        `badge text-bg-${colores[estado] || 'secondary'}`;

    etiqueta.textContent = formatearEstado(estado);

    return etiqueta;
}

// Mostrar las solicitudes en la tabla.
function mostrarSolicitudes(solicitudes) {

    const tabla = campo('tablaSolicitudes');

    tabla.replaceChildren();

    if (solicitudes.length === 0) {

        const fila = tabla.insertRow();
        const celda = fila.insertCell();

        celda.colSpan = 10;
        celda.className = 'text-center text-muted';

        celda.textContent =
            'No se encontraron solicitudes.';

        return;
    }

    solicitudes.forEach(solicitud => {

        const donacion = donaciones.get(
            solicitud.donacionId
        );

        const organizacion = organizaciones.get(
            solicitud.organizacionId
        );

        const familia = familias.get(
            solicitud.familiaId
        );

        const fila = tabla.insertRow();

        // Datos de la donación.
        fila.insertCell().textContent =
            donacion?.titulo || 'Donación no disponible';

        // Datos de la organización.
        fila.insertCell().textContent =
            organizacion?.nombre || 'No disponible';

        // Proteger los datos de las familias.
        fila.insertCell().textContent =
            solicitud.familiaId
                ? usuario.rol === 'organizacion'
                    ? familia?.nombreResponsable ||
                      'No disponible'
                    : 'Familia asociada'
                : 'Sin familia asociada';

        fila.insertCell().textContent =
            solicitud.mensaje || '-';

        // Estado de la solicitud.
        fila.insertCell().appendChild(
            crearEtiquetaEstado(solicitud.estado)
        );

        // Estado actual de la donación.
        fila.insertCell().appendChild(
            crearEtiquetaEstado(donacion?.estado)
        );

        fila.insertCell().textContent =
            formatearFecha(solicitud.fechaSolicitud);

        fila.insertCell().textContent =
            formatearFecha(solicitud.fechaRespuesta);

        fila.insertCell().textContent =
            solicitud.motivoRechazo || '-';

        // Acciones disponibles.
        const acciones = fila.insertCell();

        agregarAcciones(
            acciones,
            solicitud,
            donacion
        );
    });
}


// Crear un botón de acción.
function crearBoton(texto, color, accion) {

    const boton = document.createElement('button');

    boton.type = 'button';

    boton.className =
        `btn btn-${color} btn-sm me-1 mb-1`;

    boton.textContent = texto;

    boton.addEventListener('click', accion);

    return boton;
}

// Mostrar las acciones según el rol y los estados.
function agregarAcciones(celda, solicitud, donacion) {

    const id = solicitud._id;

    // Acciones disponibles para el donante.
    if (usuario.rol === 'donante') {

        if (solicitud.estado === 'pendiente' &&
            donacion?.estado === 'solicitada') {

            celda.appendChild(
                crearBoton('Aceptar', 'success', () => {
                    aceptarSolicitud(id);
                })
            );

            celda.appendChild(
                crearBoton('Rechazar', 'danger', () => {
                    abrirModalRechazo(id);
                })
            );
        }

        if (solicitud.estado === 'aceptada' &&
            donacion?.estado === 'aceptada') {

            celda.appendChild(
                crearBoton('Iniciar entrega', 'primary', () => {
                    iniciarEntrega(id);
                })
            );
        }
    }

    // Acciones disponibles para la organización.
    if (usuario.rol === 'organizacion') {

        if (solicitud.estado === 'pendiente' &&
            donacion?.estado === 'solicitada') {

            celda.appendChild(
                crearBoton('Cancelar', 'danger', () => {
                    cancelarSolicitud(id);
                })
            );
        }

        if (solicitud.estado === 'aceptada' &&
            donacion?.estado === 'en_entrega') {

            celda.appendChild(
                crearBoton('Confirmar entrega', 'success', () => {
                    confirmarEntrega(id);
                })
            );
        }
    }

    // Consultar el historial autorizado.
    celda.appendChild(
        crearBoton('Historial', 'outline-secondary', () => {

            mostrarHistorial(
                solicitud.donacionId,
                donacion?.titulo || 'Donación'
            );
        })
    );
}

// Limpiar los filtros de búsqueda.
function limpiarFiltros() {

    campo('formFiltros').reset();

    aplicarFiltros();
}


// Registrar una nueva solicitud.
async function guardarSolicitud(evento) {

    evento.preventDefault();

    const datos = {

        donacionId:
            campo('donacionId').value,

        familiaId:
            campo('familiaId').value || null,

        mensaje:
            campo('mensaje').value.trim() || null
    };

    if (!datos.donacionId) {

        mostrarAlerta(
            'Debe seleccionar una donación.',
            'warning'
        );

        return;
    }

    campo('btnGuardar').disabled = true;

    try {

        const respuesta = await peticion(API, {
            method: 'POST',
            body: JSON.stringify(datos)
        });

        limpiarFormulario();

        mostrarAlerta(
            respuesta.mensaje ||
            'Solicitud registrada correctamente.'
        );

        await actualizarDatos();

    } catch (error) {

        mostrarAlerta(error.message, 'danger');

    } finally {

        campo('btnGuardar').disabled = false;
    }
}

// Limpiar el formulario de registro.
function limpiarFormulario() {

    campo('formSolicitud').reset();
}

// Actualizar los datos después de una operación.
async function actualizarDatos() {

    campo('seccionHistorial').classList.add('d-none');

    try {

        if (usuario.rol === 'organizacion') {

            await cargarDonacionesDisponibles();

            await cargarFamilias();
        }

    } catch (error) {

        mostrarAlerta(
            'No se pudieron actualizar los selectores: ' +
            error.message,
            'warning'
        );
    }

    await cargarSolicitudes();
}


// Controlar las operaciones en ejecución.
const operacionesPendientes = new Set();

// Ejecutar una acción sobre una solicitud.
async function ejecutarAccion(
    id,
    accion,
    mensajeConfirmacion,
    mensajeExito
) {

    if (operacionesPendientes.has(id)) {
        return;
    }

    if (!window.confirm(mensajeConfirmacion)) {
        return;
    }

    operacionesPendientes.add(id);

    try {

        const respuesta = await peticion(
            `${API}/${id}/${accion}`,
            {
                method: 'PATCH'
            }
        );

        mostrarAlerta(
            respuesta.mensaje || mensajeExito
        );

        await actualizarDatos();

    } catch (error) {

        mostrarAlerta(error.message, 'danger');

    } finally {

        operacionesPendientes.delete(id);
    }
}


// Aceptar una solicitud.
async function aceptarSolicitud(id) {

    await ejecutarAccion(
        id,
        'aceptar',
        '¿Desea aceptar esta solicitud?',
        'Solicitud aceptada correctamente.'
    );
}

// Cancelar una solicitud.
async function cancelarSolicitud(id) {

    await ejecutarAccion(
        id,
        'cancelar',
        '¿Desea cancelar esta solicitud?',
        'Solicitud cancelada correctamente.'
    );
}


// Abrir la ventana de rechazo.
function abrirModalRechazo(id) {

    if (operacionesPendientes.has(id)) {
        return;
    }

    campo('formRechazo').reset();

    campo('solicitudRechazoId').value = id;

    modalRechazo.show();
}

// Rechazar una solicitud.
async function rechazarSolicitud(evento) {

    evento.preventDefault();

    const id = campo('solicitudRechazoId').value;

    const motivoRechazo =
        campo('motivoRechazo').value.trim();

    if (!id || operacionesPendientes.has(id)) {
        return;
    }

    if (!motivoRechazo) {

        campo('motivoRechazo').focus();

        return;
    }

    operacionesPendientes.add(id);

    campo('btnConfirmarRechazo').disabled = true;

    try {

        const respuesta = await peticion(
            `${API}/${id}/rechazar`,
            {
                method: 'PATCH',
                body: JSON.stringify({
                    motivoRechazo
                })
            }
        );

        modalRechazo.hide();

        campo('formRechazo').reset();

        mostrarAlerta(
            respuesta.mensaje ||
            'Solicitud rechazada correctamente.'
        );

        await actualizarDatos();

    } catch (error) {

        modalRechazo.hide();

        mostrarAlerta(error.message, 'danger');

    } finally {

        operacionesPendientes.delete(id);

        campo('btnConfirmarRechazo').disabled = false;
    }
}


// Iniciar la entrega de una donación.
async function iniciarEntrega(id) {

    await ejecutarAccion(
        id,
        'iniciar-entrega',
        '¿Desea iniciar el proceso de entrega?',
        'Proceso de entrega iniciado correctamente.'
    );
}

// Confirmar la recepción de una donación.
async function confirmarEntrega(id) {

    await ejecutarAccion(
        id,
        'confirmar-entrega',
        '¿Confirma que recibió la donación?',
        'Entrega confirmada correctamente.'
    );
}


// Consultar el historial de una donación.
async function mostrarHistorial(donacionId, titulo) {

    const tabla = campo('tablaHistorial');

    tabla.replaceChildren();

    campo('tituloHistorial').textContent =
        `Historial de estados: ${titulo}`;

    campo('seccionHistorial').classList.remove('d-none');

    try {

        const historial = await peticion(
            `${API_HISTORIAL}/donacion/${donacionId}`
        );

        if (historial.length === 0) {

            const fila = tabla.insertRow();
            const celda = fila.insertCell();

            celda.colSpan = 4;
            celda.className = 'text-center text-muted';

            celda.textContent =
                'No hay cambios de estado disponibles.';

        } else {

            historial.forEach(registro => {

                const fila = tabla.insertRow();

                // Estado anterior.
                const anterior = fila.insertCell();

                if (registro.estadoAnterior) {

                    anterior.appendChild(
                        crearEtiquetaEstado(
                            registro.estadoAnterior
                        )
                    );

                } else {

                    anterior.textContent = '-';
                }

                // Estado nuevo.
                fila.insertCell().appendChild(
                    crearEtiquetaEstado(
                        registro.estadoNuevo
                    )
                );

                // Observación.
                fila.insertCell().textContent =
                    registro.observacion || '-';

                // Fecha del cambio.
                fila.insertCell().textContent =
                    formatearFecha(registro.fechaCambio);
            });
        }

        campo('seccionHistorial').scrollIntoView({
            behavior: 'smooth'
        });

    } catch (error) {

        cerrarHistorial();

        mostrarAlerta(error.message, 'danger');
    }
}

// Cerrar la sección del historial.
function cerrarHistorial() {

    campo('seccionHistorial').classList.add('d-none');

    campo('tablaHistorial').replaceChildren();
}


// Inicializar la página de solicitudes.
document.addEventListener('DOMContentLoaded', async () => {

    // Verificar la sesión.
    if (!validarSesion()) {
        return;
    }

    // Configurar la interfaz según el rol.
    configurarInterfaz();

    // Inicializar la ventana modal de Bootstrap.
    modalRechazo = new bootstrap.Modal(
        campo('modalRechazo')
    );

    // Eventos de los filtros.
    campo('formFiltros').addEventListener(
        'submit',
        evento => {

            evento.preventDefault();

            aplicarFiltros();
        }
    );

    campo('filtroEstado').addEventListener(
        'change',
        aplicarFiltros
    );

    campo('filtroDonacion').addEventListener(
        'input',
        aplicarFiltros
    );

    campo('btnLimpiarFiltros').addEventListener(
        'click',
        limpiarFiltros
    );

    // Eventos del formulario de solicitudes.
    campo('formSolicitud').addEventListener(
        'submit',
        guardarSolicitud
    );

    campo('btnLimpiarFormulario').addEventListener(
        'click',
        limpiarFormulario
    );

    // Evento del formulario de rechazo.
    campo('formRechazo').addEventListener(
        'submit',
        rechazarSolicitud
    );

    // Evento para cerrar el historial.
    campo('btnCerrarHistorial').addEventListener(
        'click',
        cerrarHistorial
    );

    // Cargar los datos iniciales.
    await actualizarDatos();
});
