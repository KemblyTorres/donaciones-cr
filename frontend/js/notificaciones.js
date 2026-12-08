// frontend/js/notificaciones.js
const API = '/api/notificaciones';

const formFiltros = document.getElementById('formFiltros');
const formCrear = document.getElementById('formCrear');
const inputUsuario = document.getElementById('usuarioId');
const selEstado = document.getElementById('estado');
const selTipo = document.getElementById('tipo');
const cuerpo = document.getElementById('cuerpo');
const contador = document.getElementById('contador');
const alerta = document.getElementById('alerta');
const btnMarcarTodas = document.getElementById('btnMarcarTodas');

function mostrarAlerta(texto, tipo) {
  alerta.innerHTML = '';
  const div = document.createElement('div');
  div.className = 'alert alert-' + tipo;
  div.textContent = texto;
  alerta.appendChild(div);
}

function crearCelda(texto) {
  const td = document.createElement('td');
  td.textContent = texto;
  return td;
}

function crearBoton(texto, clase, accion) {
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'btn btn-sm ' + clase;
  boton.textContent = texto;
  boton.addEventListener('click', accion);
  return boton;
}

function pintarTabla(notificaciones) {
  cuerpo.innerHTML = '';
  contador.textContent = notificaciones.length + ' notificación(es)';

  if (notificaciones.length === 0) {
    const fila = document.createElement('tr');
    const td = crearCelda('No hay notificaciones para mostrar');
    td.colSpan = 5;
    td.className = 'text-center text-muted';
    fila.appendChild(td);
    cuerpo.appendChild(fila);
    return;
  }

  notificaciones.forEach(function (n) {
    const fila = document.createElement('tr');

    fila.appendChild(crearCelda(n.tipo.replace(/_/g, ' ')));
    fila.appendChild(crearCelda(n.mensaje));
    fila.appendChild(crearCelda(new Date(n.fechaEnvio).toLocaleString('es-CR')));

    const tdEstado = document.createElement('td');
    const badge = document.createElement('span');
    badge.className = n.leida ? 'badge bg-secondary' : 'badge bg-success';
    badge.textContent = n.leida ? 'Leída' : 'Sin leer';
    tdEstado.appendChild(badge);
    fila.appendChild(tdEstado);

    const tdAcciones = document.createElement('td');
    tdAcciones.className = 'text-end';
    if (!n.leida) {
      tdAcciones.appendChild(
        crearBoton('Marcar leída', 'btn-outline-success me-2', function () {
          marcarLeida(n._id);
        })
      );
    }
    tdAcciones.appendChild(
      crearBoton('Eliminar', 'btn-outline-danger', function () {
        eliminar(n._id);
      })
    );
    fila.appendChild(tdAcciones);

    cuerpo.appendChild(fila);
  });
}

async function cargarNotificaciones() {
  const params = new URLSearchParams();
  if (inputUsuario.value.trim()) params.append('usuarioDestinoId', inputUsuario.value.trim());
  if (selEstado.value) params.append('leida', selEstado.value);
  if (selTipo.value) params.append('tipo', selTipo.value);

  try {
    const respuesta = await fetch(API + '?' + params.toString());
    const datos = await respuesta.json();
    if (!respuesta.ok) {
      mostrarAlerta(datos.mensaje || 'No se pudo cargar la información', 'danger');
      return;
    }
    pintarTabla(datos);
  } catch (error) {
    mostrarAlerta('No se pudo conectar con el servidor', 'danger');
  }
}

async function marcarLeida(id) {
  try {
    const respuesta = await fetch(API + '/' + id + '/leida', { method: 'PATCH' });
    const datos = await respuesta.json();
    if (!respuesta.ok) {
      mostrarAlerta(datos.mensaje || 'No se pudo marcar como leída', 'danger');
      return;
    }
    mostrarAlerta('Notificación marcada como leída', 'success');
    cargarNotificaciones();
  } catch (error) {
    mostrarAlerta('No se pudo conectar con el servidor', 'danger');
  }
}

async function eliminar(id) {
  if (!confirm('¿Eliminar esta notificación?')) return;
  try {
    const respuesta = await fetch(API + '/' + id, { method: 'DELETE' });
    const datos = await respuesta.json();
    if (!respuesta.ok) {
      mostrarAlerta(datos.mensaje || 'No se pudo eliminar', 'danger');
      return;
    }
    mostrarAlerta(datos.mensaje, 'success');
    cargarNotificaciones();
  } catch (error) {
    mostrarAlerta('No se pudo conectar con el servidor', 'danger');
  }
}

btnMarcarTodas.addEventListener('click', async function () {
  const usuarioId = inputUsuario.value.trim();
  if (!usuarioId) {
    mostrarAlerta('Escriba el ID del usuario', 'warning');
    return;
  }
  try {
    const respuesta = await fetch(API + '/usuario/' + usuarioId + '/leidas', { method: 'PATCH' });
    const datos = await respuesta.json();
    if (!respuesta.ok) {
      mostrarAlerta(datos.mensaje || 'No se pudieron marcar', 'danger');
      return;
    }
    mostrarAlerta(datos.mensaje + ': ' + datos.modificadas, 'success');
    cargarNotificaciones();
  } catch (error) {
    mostrarAlerta('No se pudo conectar con el servidor', 'danger');
  }
});

formFiltros.addEventListener('submit', function (evento) {
  evento.preventDefault();
  cargarNotificaciones();
});

formCrear.addEventListener('submit', async function (evento) {
  evento.preventDefault();

  const cuerpoPeticion = {
    usuarioDestinoId: document.getElementById('nUsuario').value.trim(),
    tipo: document.getElementById('nTipo').value,
    mensaje: document.getElementById('nMensaje').value
  };
  const referencia = document.getElementById('nReferencia').value.trim();
  if (referencia) cuerpoPeticion.referenciaId = referencia;

  try {
    const respuesta = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cuerpoPeticion)
    });
    const datos = await respuesta.json();
    if (!respuesta.ok) {
      mostrarAlerta(datos.mensaje || 'No se pudo crear la notificación', 'danger');
      return;
    }
    mostrarAlerta('Notificación creada correctamente', 'success');
    formCrear.reset();
    document.getElementById('nUsuario').value = inputUsuario.value;
    cargarNotificaciones();
  } catch (error) {
    mostrarAlerta('No se pudo conectar con el servidor', 'danger');
  }
});

cargarNotificaciones();