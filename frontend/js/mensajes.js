// frontend/js/mensajes.js
const API = '/api/mensajes';

const formConversacion = document.getElementById('formConversacion');
const formEnviar = document.getElementById('formEnviar');
const inputSolicitud = document.getElementById('solicitudId');
const inputUsuario = document.getElementById('usuarioId');
const inputTexto = document.getElementById('texto');
const conversacion = document.getElementById('conversacion');
const contador = document.getElementById('contador');
const alerta = document.getElementById('alerta');

function mostrarAlerta(texto, tipo) {
  alerta.innerHTML = '';
  const div = document.createElement('div');
  div.className = 'alert alert-' + tipo;
  div.textContent = texto;
  alerta.appendChild(div);
}

function pintarMensajes(mensajes, miId) {
  conversacion.innerHTML = '';
  contador.textContent = mensajes.length + ' mensaje(s)';

  if (mensajes.length === 0) {
    const vacio = document.createElement('p');
    vacio.className = 'text-center text-muted';
    vacio.textContent = 'Aún no hay mensajes en esta conversación';
    conversacion.appendChild(vacio);
    return;
  }

  mensajes.forEach(function (m) {
    const esMio = m.remitenteId === miId;

    const fila = document.createElement('div');
    fila.className = 'd-flex mb-2 ' + (esMio ? 'justify-content-end' : 'justify-content-start');

    const burbuja = document.createElement('div');
    burbuja.className = 'p-2 rounded ' + (esMio ? 'bg-success text-white' : 'bg-white border');
    burbuja.style.maxWidth = '70%';

    const texto = document.createElement('div');
    texto.textContent = m.contenido;
    burbuja.appendChild(texto);

    const pie = document.createElement('small');
    pie.className = esMio ? 'text-white-50' : 'text-muted';
    let detalle = new Date(m.fechaEnvio).toLocaleString('es-CR');
    if (esMio) detalle += m.leido ? ' · Leído' : ' · Enviado';
    pie.textContent = detalle;
    burbuja.appendChild(pie);

    if (esMio) {
      const eliminar = document.createElement('button');
      eliminar.type = 'button';
      eliminar.className = 'btn btn-link btn-sm text-white p-0 ms-2';
      eliminar.textContent = 'Eliminar';
      eliminar.addEventListener('click', function () {
        eliminarMensaje(m._id);
      });
      burbuja.appendChild(eliminar);
    }

    fila.appendChild(burbuja);
    conversacion.appendChild(fila);
  });

  conversacion.scrollTop = conversacion.scrollHeight;
}

async function marcarLeidos(solicitudId, miId) {
  try {
    await fetch(
      API + '/solicitud/' + solicitudId + '/leidos?usuarioId=' + miId,
      { method: 'PATCH' }
    );
  } catch (error) {
    // Si falla no se interrumpe la conversación
  }
}

async function cargarMensajes() {
  const solicitudId = inputSolicitud.value.trim();
  const miId = inputUsuario.value.trim();
  if (!solicitudId || !miId) {
    mostrarAlerta('Escriba el ID de la solicitud y su ID de usuario', 'warning');
    return;
  }

  try {
    const respuesta = await fetch(API + '?solicitudId=' + solicitudId);
    const datos = await respuesta.json();
    if (!respuesta.ok) {
      mostrarAlerta(datos.mensaje || 'No se pudo cargar la conversación', 'danger');
      return;
    }
    pintarMensajes(datos, miId);

    const hayPendientes = datos.some(function (m) {
      return m.remitenteId !== miId && !m.leido;
    });
    if (hayPendientes) marcarLeidos(solicitudId, miId);
  } catch (error) {
    mostrarAlerta('No se pudo conectar con el servidor', 'danger');
  }
}

async function eliminarMensaje(id) {
  if (!confirm('¿Eliminar este mensaje?')) return;
  try {
    const respuesta = await fetch(API + '/' + id, { method: 'DELETE' });
    const datos = await respuesta.json();
    if (!respuesta.ok) {
      mostrarAlerta(datos.mensaje || 'No se pudo eliminar', 'danger');
      return;
    }
    mostrarAlerta(datos.mensaje, 'success');
    cargarMensajes();
  } catch (error) {
    mostrarAlerta('No se pudo conectar con el servidor', 'danger');
  }
}

formConversacion.addEventListener('submit', function (evento) {
  evento.preventDefault();
  alerta.innerHTML = '';
  cargarMensajes();
});

formEnviar.addEventListener('submit', async function (evento) {
  evento.preventDefault();

  const cuerpo = {
    solicitudId: inputSolicitud.value.trim(),
    remitenteId: inputUsuario.value.trim(),
    contenido: inputTexto.value
  };

  try {
    const respuesta = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cuerpo)
    });
    const datos = await respuesta.json();
    if (!respuesta.ok) {
      mostrarAlerta(datos.mensaje || 'No se pudo enviar el mensaje', 'danger');
      return;
    }
    alerta.innerHTML = '';
    inputTexto.value = '';
    cargarMensajes();
  } catch (error) {
    mostrarAlerta('No se pudo conectar con el servidor', 'danger');
  }
});

// Actualiza la conversación cada 10 segundos
setInterval(function () {
  if (inputSolicitud.value.trim() && inputUsuario.value.trim()) cargarMensajes();
}, 10000);

cargarMensajes();