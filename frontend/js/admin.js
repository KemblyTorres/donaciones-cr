
const API_URL = 'http://localhost:5000/api';

const token = localStorage.getItem('token');

if (!token) {
    window.location.href = '../index.html';
} else {
    verificarAcceso();
}


// VERIFICAR ACCESO ADMINISTRATIVO // 

async function verificarAcceso() {
    try {
        const respuesta = await fetch(`${API_URL}/administracion`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!respuesta.ok) {
            cerrarSesion();
            return;
        }

        const datos = await respuesta.json();

        if (datos.usuario.rol !== 'administrador') {
            cerrarSesion();
            return;
        }

        console.log('Acceso administrativo autorizado');

        // Cargar modulos al entrar
        cargarOrganizaciones();
        cargarCategorias();
        cargarIncidencias();
        cargarUsuarios();

    } catch (error) {
        console.error('Error al verificar el acceso:', error);
        alert('No se pudo conectar con el servidor.');
    }
}


// CERRAR SESIÓN // 

function cerrarSesion() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    window.location.href = '../index.html';
}

document.getElementById('logoutButton').addEventListener('click', cerrarSesion);


// CONSULTAR ORGANIZACIONES // 

async function cargarOrganizaciones() {

    const tabla = document.getElementById('tablaOrganizaciones');

    try {

        const respuesta = await fetch(`${API_URL}/organizaciones`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!respuesta.ok) {
            throw new Error('No se pudieron consultar las organizaciones');
        }

        const organizaciones = await respuesta.json();

        const pendientes = organizaciones.filter(
            organizacion => organizacion.estadoVerificacion === 'pendiente'
        );

        if (pendientes.length === 0) {
            tabla.innerHTML = `
                <tr>
                    <td colspan="6">No hay organizaciones pendientes de verificar.</td>
                </tr>
            `;
            return;
        }

        tabla.innerHTML = pendientes.map(organizacion => `
            <tr>
                <td>${escaparHTML(organizacion.nombre)}</td>
                <td>${escaparHTML(organizacion.cedulaJuridica)}</td>
                <td>${escaparHTML(organizacion.provincia)}</td>
                <td>${escaparHTML(organizacion.representante?.nombre || 'No disponible')}</td>
                <td>
                    <span class="estado-pendiente">Pendiente</span>
                </td>
                <td>
                    <div class="acciones-tabla">
                        <button class="btn-aprobar"
                            data-id="${escaparHTML(organizacion._id)}"
                            data-estado="verificada">
                            Aprobar
                        </button>

                        <button class="btn-rechazar"
                            data-id="${escaparHTML(organizacion._id)}"
                            data-estado="rechazada">
                            Rechazar
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');

    } catch (error) {
        console.error(error);

        tabla.innerHTML = `
            <tr>
                <td colspan="6">Error al cargar las organizaciones.</td>
            </tr>
        `;
    }
}


// APROBAR O RECHAZAR ORGANIZACIONES // 

document.getElementById('tablaOrganizaciones').addEventListener('click', async function(event) {

    const boton = event.target.closest('button[data-id]');

    if (!boton) return;

    const id = boton.dataset.id;
    const estado = boton.dataset.estado;

    const accion = estado === 'verificada' ? 'aprobar' : 'rechazar';

    if (!confirm(`¿Estás seguro de que deseas ${accion} esta organización?`)) {
        return;
    }

    try {

        boton.disabled = true;

        const respuesta = await fetch(
            `${API_URL}/organizaciones/${id}/verificacion`,
            {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    estadoVerificacion: estado
                })
            }
        );

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje || 'No se pudo actualizar la organización');
        }

        alert(resultado.mensaje);

        cargarOrganizaciones();

    } catch (error) {
        alert(error.message);
        boton.disabled = false;
    }

});


// EVITAR INSERTAR HTML NO CONFIABLE // 

function escaparHTML(valor) {
    return String(valor ?? '').replace(/[&<>"']/g, caracter => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[caracter]);
}

// CONSULTAR CATEGORÍAS// 

async function cargarCategorias() {

    const tabla = document.getElementById('tablaCategorias');

    try {

        const respuesta = await fetch(`${API_URL}/categorias`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!respuesta.ok) {
            throw new Error('No se pudieron consultar las categorías');
        }

        const categorias = await respuesta.json();

        if (categorias.length === 0) {
            tabla.innerHTML = `
                <tr>
                    <td colspan="4">No hay categorías registradas.</td>
                </tr>
            `;
            return;
        }

        tabla.innerHTML = categorias.map(categoria => `
            <tr>
                <td>${escaparHTML(categoria.nombre)}</td>

                <td>${escaparHTML(categoria.descripcion || 'Sin descripción')}</td>

                <td>
                    <span class="${categoria.activa ? 'estado-activo' : 'estado-inactivo'}">
                        ${categoria.activa ? 'Activa' : 'Inactiva'}
                    </span>
                </td>

                <td>
                    <div class="acciones-tabla">

                        <button class="btn-editar"
                            data-accion="editar"
                            data-id="${escaparHTML(categoria._id)}"
                            ${!categoria.activa ? 'disabled' : ''}>
                            Editar
                        </button>

                        ${categoria.activa ? `
                            <button class="btn-desactivar"
                                data-accion="desactivar"
                                data-id="${escaparHTML(categoria._id)}">
                                Desactivar
                            </button>
                        ` : ''}

                    </div>
                </td>
            </tr>
        `).join('');

    } catch (error) {

        console.error(error);

        tabla.innerHTML = `
            <tr>
                <td colspan="4">Error al cargar las categorías.</td>
            </tr>
        `;
    }
}



// CREAR Y EDITAR CATEGORÍAS// 

document.getElementById('categoriaForm').addEventListener('submit', async function(event) {

    event.preventDefault();

    const id = document.getElementById('categoriaId').value;

    const nombre = document.getElementById('categoriaNombre').value.trim();

    const descripcion = document.getElementById('categoriaDescripcion').value.trim();

    if (!nombre) {
        alert('El nombre de la categoría es obligatorio');
        return;
    }

    const datos = {
        nombre: nombre,
        descripcion: descripcion
    };

    const metodo = id ? 'PUT' : 'POST';

    const url = id
        ? `${API_URL}/categorias/${id}`
        : `${API_URL}/categorias`;

    const boton = document.getElementById('categoriaSubmit');

    try {

        boton.disabled = true;

        const respuesta = await fetch(url, {
            method: metodo,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(datos)
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje || 'No se pudo guardar la categoría');
        }

        alert(resultado.mensaje);

        limpiarFormularioCategoria();

        cargarCategorias();

    } catch (error) {

        alert(error.message);

    } finally {

        boton.disabled = false;

    }

});



// EDITAR O DESACTIVAR CATEGORÍAS// 

document.getElementById('tablaCategorias').addEventListener('click', async function(event) {

    const boton = event.target.closest('button[data-accion]');

    if (!boton) return;

    const id = boton.dataset.id;

    const accion = boton.dataset.accion;

    if (accion === 'editar') {

        try {

            const respuesta = await fetch(`${API_URL}/categorias`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!respuesta.ok) {
                throw new Error('No se pudieron consultar las categorías');
            }

            const categorias = await respuesta.json();

            const categoria = categorias.find(item => item._id === id);

            if (!categoria) {
                throw new Error('No se encontró la categoría');
            }

            document.getElementById('categoriaId').value = categoria._id;
            document.getElementById('categoriaNombre').value = categoria.nombre;
            document.getElementById('categoriaDescripcion').value = categoria.descripcion || '';

            document.getElementById('tituloFormularioCategoria').textContent = 'Editar categoría';

            document.getElementById('categoriaSubmit').textContent = 'Guardar cambios';

            document.getElementById('cancelarEdicion').classList.remove('hidden');

            document.getElementById('categorias').scrollIntoView({
                behavior: 'smooth'
            });

        } catch (error) {

            alert(error.message);

        }

    }

    if (accion === 'desactivar') {

        if (!confirm('¿Estás seguro de que deseas desactivar esta categoría?')) {
            return;
        }

        try {

            boton.disabled = true;

            const respuesta = await fetch(`${API_URL}/categorias/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const resultado = await respuesta.json();

            if (!respuesta.ok) {
                throw new Error(resultado.mensaje || 'No se pudo desactivar la categoría');
            }

            alert(resultado.mensaje);

            cargarCategorias();

        } catch (error) {

            alert(error.message);
            boton.disabled = false;

        }

    }

});


//  LIMPIAR FORMULARIO //


function limpiarFormularioCategoria() {

    document.getElementById('categoriaForm').reset();

    document.getElementById('categoriaId').value = '';

    document.getElementById('tituloFormularioCategoria').textContent = 'Nueva categoría';

    document.getElementById('categoriaSubmit').textContent = 'Crear categoría';

    document.getElementById('cancelarEdicion').classList.add('hidden');

}

document.getElementById('cancelarEdicion').addEventListener('click', limpiarFormularioCategoria);


// CONSULTAR INCIDENCIAS // 

async function cargarIncidencias() {

    const tabla = document.getElementById('tablaIncidencias');

    try {

        const respuesta = await fetch(`${API_URL}/incidencias`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!respuesta.ok) {
            throw new Error('No se pudieron consultar las incidencias');
        }

        const incidencias = await respuesta.json();

        if (incidencias.length === 0) {
            tabla.innerHTML = `
                <tr>
                    <td colspan="6">No hay incidencias registradas.</td>
                </tr>
            `;
            return;
        }

        tabla.innerHTML = incidencias.map(incidencia => {

            const reportadoPor = incidencia.reportadoPorId?.nombre || 'Usuario no disponible';

            const tipos = {
                publicacion_inapropiada: 'Publicación inapropiada',
                no_entrega: 'No entrega',
                datos_falsos: 'Datos falsos',
                otro: 'Otro'
            };

            const estados = {
                abierta: 'Abierta',
                en_proceso: 'En proceso',
                resuelta: 'Resuelta'
            };

            return `
                <tr>
                    <td>${escaparHTML(tipos[incidencia.tipo] || incidencia.tipo)}</td>

                    <td class="incidencia-descripcion">
                        ${escaparHTML(incidencia.descripcion)}
                    </td>

                    <td>${escaparHTML(reportadoPor)}</td>

                    <td>
                        <span class="estado-incidencia estado-${escaparHTML(incidencia.estado)}">
                            ${escaparHTML(estados[incidencia.estado] || incidencia.estado)}
                        </span>
                    </td>

                    <td>
                        <textarea
                            class="respuesta-incidencia"
                            data-respuesta="${escaparHTML(incidencia._id)}"
                            placeholder="Escribí la respuesta administrativa..."
                            rows="3"
                        >${escaparHTML(incidencia.respuestaAdmin || '')}</textarea>
                    </td>

                    <td>
                        <div class="acciones-incidencia">

                            <select
                                class="estado-select"
                                data-estado="${escaparHTML(incidencia._id)}"
                            >
                                <option value="abierta" ${incidencia.estado === 'abierta' ? 'selected' : ''}>
                                    Abierta
                                </option>

                                <option value="en_proceso" ${incidencia.estado === 'en_proceso' ? 'selected' : ''}>
                                    En proceso
                                </option>

                                <option value="resuelta" ${incidencia.estado === 'resuelta' ? 'selected' : ''}>
                                    Resuelta
                                </option>
                            </select>

                            <button
                                class="btn-responder"
                                data-guardar-incidencia="${escaparHTML(incidencia._id)}"
                            >
                                Guardar
                            </button>

                        </div>
                    </td>
                </tr>
            `;
        }).join('');

    } catch (error) {

        console.error(error);

        tabla.innerHTML = `
            <tr>
                <td colspan="6">Error al cargar las incidencias.</td>
            </tr>
        `;
    }
}



// ACTUALIZAR INCIDENCIAS // 

document.getElementById('tablaIncidencias').addEventListener('click', async function(event) {

    const boton = event.target.closest('button[data-guardar-incidencia]');

    if (!boton) return;

    const id = boton.dataset.guardarIncidencia;

    const campoRespuesta = document.querySelector(
        `textarea[data-respuesta="${id}"]`
    );

    const campoEstado = document.querySelector(
        `select[data-estado="${id}"]`
    );

    const respuestaAdmin = campoRespuesta.value.trim();

    const estado = campoEstado.value;

    if (!respuestaAdmin) {
        alert('Debés escribir una respuesta administrativa.');
        campoRespuesta.focus();
        return;
    }

    const datos = {
        estado: estado,
        respuestaAdmin: respuestaAdmin
    };

    try {

        boton.disabled = true;

        const respuesta = await fetch(`${API_URL}/incidencias/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(datos)
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje || 'No se pudo actualizar la incidencia');
        }

        alert('Incidencia actualizada correctamente.');

        cargarIncidencias();

    } catch (error) {

        alert(error.message);
        boton.disabled = false;

    }

});



// CONSULTAR USUARIOS// 

async function cargarUsuarios() {

    const tabla = document.getElementById('tablaUsuarios');

    try {

        const respuesta = await fetch(`${API_URL}/usuarios`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!respuesta.ok) {
            throw new Error('No se pudieron consultar los usuarios');
        }

        const usuarios = await respuesta.json();

        if (usuarios.length === 0) {
            tabla.innerHTML = `
                <tr>
                    <td colspan="5">No hay usuarios registrados.</td>
                </tr>
            `;
            return;
        }

        tabla.innerHTML = usuarios.map(usuario => {

            const roles = {
                donante: 'Donante',
                organizacion: 'Organización',
                administrador: 'Administrador'
            };

            const esAdministrador = usuario.rol === 'administrador';

            return `
                <tr>
                    <td>${escaparHTML(usuario.nombre)}</td>

                    <td>${escaparHTML(usuario.correo)}</td>

                    <td>${escaparHTML(roles[usuario.rol] || usuario.rol)}</td>

                    <td>
                        <span class="${usuario.estadoCuenta === 'activo' ? 'estado-activo' : 'estado-inactivo'}">
                            ${usuario.estadoCuenta === 'activo' ? 'Activo' : 'Bloqueado'}
                        </span>
                    </td>

                    <td>
                        ${
                            esAdministrador
                            ? '<span class="texto-protegido">Cuenta protegida</span>'
                            : usuario.estadoCuenta === 'activo'
                                ? `
                                    <button
                                        class="btn-bloquear"
                                        data-usuario-id="${escaparHTML(usuario._id)}"
                                        data-nuevo-estado="bloqueado">
                                        Bloquear
                                    </button>
                                `
                                : `
                                    <button
                                        class="btn-activar"
                                        data-usuario-id="${escaparHTML(usuario._id)}"
                                        data-nuevo-estado="activo">
                                        Activar
                                    </button>
                                `
                        }
                    </td>
                </tr>
            `;
        }).join('');

    } catch (error) {

        console.error('Error al cargar usuarios:', error);

        tabla.innerHTML = `
            <tr>
                <td colspan="5">Error al cargar los usuarios.</td>
            </tr>
        `;
    }
}



// BLOQUEAR O ACTIVAR USUARIOS// 

document.getElementById('tablaUsuarios').addEventListener('click', async function(event) {

    const boton = event.target.closest('button[data-usuario-id]');

    if (!boton) return;

    const id = boton.dataset.usuarioId;
    const nuevoEstado = boton.dataset.nuevoEstado;

    const accion = nuevoEstado === 'bloqueado' ? 'bloquear' : 'activar';

    if (!confirm(`¿Estás seguro de que deseas ${accion} esta cuenta?`)) {
        return;
    }

    try {

        boton.disabled = true;

        const respuesta = await fetch(`${API_URL}/usuarios/${id}/estado`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                estadoCuenta: nuevoEstado
            })
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje || 'No se pudo actualizar la cuenta');
        }

        alert(resultado.mensaje);

        cargarUsuarios();

    } catch (error) {

        alert(error.message);
        boton.disabled = false;

    }

});
