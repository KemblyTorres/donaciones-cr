const API = '/api/donaciones';

const campo = id => document.getElementById(id);

let pagina = 1;
let registros = [];

// Realizar peticiones a la API
async function peticion(url, opciones = {}) {

    const respuesta = await fetch(url, opciones);
    const datos = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(
            datos.mensaje || 'Error en la operación'
        );
    }

    return datos;
}

// Mostrar mensajes
function mostrarAlerta(mensaje, tipo = 'success') {

    const alerta = document.createElement('div');

    alerta.className = 'alert alert-' + tipo;
    alerta.textContent = mensaje;

    campo('alerta').replaceChildren(alerta);
}

// Listar donaciones con filtros
async function cargarDonaciones() {

    try {

        const parametros = new URLSearchParams({
            buscar: campo('buscar').value,
            categoriaId: campo('categoriaFiltro').value.trim(),
            provincia: campo('provinciaFiltro').value,
            estadoArticulo: campo('estadoFiltro').value,
            pagina: pagina,
            limite: 10
        });

        const datos = await peticion(
            API + '?' + parametros
        );

        mostrarDonaciones(datos.donaciones);

        mostrarPaginacion(datos.totalPaginas);

    } catch (error) {

        mostrarAlerta(error.message, 'danger');
    }
}

// Mostrar donaciones en la tabla
function mostrarDonaciones(datos) {

    registros = datos;

    const tabla = campo('tablaDonaciones');

    tabla.replaceChildren();

    if (datos.length === 0) {

        const fila = tabla.insertRow();
        const celda = fila.insertCell();

        celda.colSpan = 5;
        celda.textContent = 'No hay donaciones registradas';

        return;
    }

    datos.forEach(donacion => {

        const fila = tabla.insertRow();

        const valores = [
            donacion.titulo,
            donacion.cantidad,
            donacion.ubicacion?.provincia || '',
            donacion.estado
        ];

        valores.forEach(valor => {

            fila.insertCell().textContent = valor;
        });

        const acciones = fila.insertCell();

        if (donacion.estado === 'disponible') {

            const editar = document.createElement('button');

            editar.className = 'btn btn-warning btn-sm me-2';
            editar.textContent = 'Editar';

            editar.onclick = () =>
                editarDonacion(donacion._id);

            const cancelar = document.createElement('button');

            cancelar.className = 'btn btn-danger btn-sm';
            cancelar.textContent = 'Cancelar';

            cancelar.onclick = () =>
                cancelarDonacion(donacion._id);

            acciones.append(editar, cancelar);
        }
    });
}

// Paginación
function mostrarPaginacion(totalPaginas) {

    const contenedor = campo('paginacion');

    contenedor.replaceChildren();

    if (totalPaginas === 0) return;

    const anterior = document.createElement('button');

    anterior.className = 'btn btn-outline-success';
    anterior.textContent = 'Anterior';
    anterior.disabled = pagina <= 1;

    anterior.onclick = () => {

        pagina--;
        cargarDonaciones();
    };

    const texto = document.createElement('span');

    texto.className = 'align-self-center';

    texto.textContent =
        `Página ${pagina} de ${totalPaginas}`;

    const siguiente = document.createElement('button');

    siguiente.className = 'btn btn-outline-success';
    siguiente.textContent = 'Siguiente';
    siguiente.disabled = pagina >= totalPaginas;

    siguiente.onclick = () => {

        pagina++;
        cargarDonaciones();
    };

    contenedor.append(anterior, texto, siguiente);
}

// Crear o actualizar una donación
campo('formDonacion').addEventListener(
    'submit', async evento => {

    evento.preventDefault();

    const id = campo('donacionId').value;

    // Obtener fotografías
    const urls = campo('fotos').value
        .split('\n')
        .map(url => url.trim())
        .filter(url => url !== '');

    if (urls.length > 5) {

        mostrarAlerta(
            'Solo se permiten 5 fotografías',
            'warning'
        );

        return;
    }

    // Comprobar las URLs
    for (const url of urls) {

        try {

            const direccion = new URL(url);

            if (
                direccion.protocol !== 'http:' &&
                direccion.protocol !== 'https:'
            ) {
                throw new Error();
            }

        } catch {

            mostrarAlerta(
                'Ingrese URLs de fotografías válidas',
                'warning'
            );

            return;
        }
    }

    const fotos = urls.map((url, indice) => ({

        url: url,
        nombreArchivo: 'foto_' + (indice + 1)
    }));

    const datos = {

        donanteId: campo('donanteId').value.trim(),

        categoriaId: campo('categoriaId').value.trim(),

        titulo: campo('titulo').value.trim(),

        descripcion: campo('descripcion').value.trim(),

        cantidad: Number(campo('cantidad').value),

        estadoArticulo: campo('estadoArticulo').value,

        fotos: fotos,

        ubicacion: {

            provincia: campo('provincia').value,

            canton: campo('canton').value.trim(),

            detalle: campo('detalle').value.trim()
        }
    };

    try {

        await peticion(id ? API + '/' + id : API, {

            method: id ? 'PUT' : 'POST',

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify(datos)
        });

        limpiarFormulario();

        mostrarAlerta(
            id ? 'Donación actualizada correctamente'
               : 'Donación publicada correctamente'
        );

        cargarDonaciones();

    } catch (error) {

        mostrarAlerta(error.message, 'danger');
    }
});

// Cargar una donación para editar
function editarDonacion(id) {

    const donacion = registros.find(
        d => d._id === id
    );

    if (!donacion) return;

    campo('donacionId').value = donacion._id;

    campo('donanteId').value = donacion.donanteId;

    campo('categoriaId').value = donacion.categoriaId;

    campo('titulo').value = donacion.titulo;

    campo('descripcion').value = donacion.descripcion;

    campo('cantidad').value = donacion.cantidad;

    campo('estadoArticulo').value = donacion.estadoArticulo;

    campo('provincia').value = donacion.ubicacion.provincia;

    campo('canton').value = donacion.ubicacion.canton;

    campo('detalle').value = donacion.ubicacion.detalle;

    campo('fotos').value = (donacion.fotos || [])
        .map(foto => foto.url)
        .join('\n');

    campo('formDonacion').scrollIntoView({

        behavior: 'smooth'
    });
}

// Cancelar una donación
async function cancelarDonacion(id) {

    const donacion = registros.find(
        d => d._id === id
    );

    if (!donacion) return;

    if (!confirm('¿Desea cancelar esta donación?')) {
        return;
    }

    try {

        await peticion(API + '/' + id + '/cancelar', {

            method: 'PUT',

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify({

                donanteId: donacion.donanteId
            })
        });

        mostrarAlerta(
            'Donación cancelada correctamente'
        );

        cargarDonaciones();

    } catch (error) {

        mostrarAlerta(error.message, 'danger');
    }
}

// Limpiar formulario
function limpiarFormulario() {

    campo('formDonacion').reset();

    campo('donacionId').value = '';
}

campo('btnLimpiar').onclick = limpiarFormulario;

// Aplicar filtros
campo('formFiltros').addEventListener(
    'submit', evento => {

    evento.preventDefault();

    pagina = 1;

    cargarDonaciones();
});

// Consultar donaciones de un donante
campo('btnMisDonaciones').onclick = async () => {

    const id = campo('buscarDonante').value.trim();

    if (!id) {

        mostrarAlerta(
            'Ingrese el ID del donante',
            'warning'
        );

        return;
    }

    try {

        const datos = await peticion(
            API + '/mis/' + encodeURIComponent(id)
        );

        mostrarDonaciones(datos);

        campo('paginacion').replaceChildren();

    } catch (error) {

        mostrarAlerta(error.message, 'danger');
    }
};

// Volver al catálogo
campo('btnCatalogo').onclick = () => {

    pagina = 1;

    cargarDonaciones();
};

// Cargar donaciones al abrir la página
cargarDonaciones();