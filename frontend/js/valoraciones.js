// frontend/js/valoraciones.js
const API = '/api/valoraciones';

const formFiltros = document.getElementById('formFiltros');
const formCrear = document.getElementById('formCrear');
const inputEvaluado = document.getElementById('evaluadoId');
const cuerpo = document.getElementById('cuerpo');
const contador = document.getElementById('contador');
const alerta = document.getElementById('alerta');
const estrellas = document.getElementById('estrellas');
const promedio = document.getElementById('promedio');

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

function dibujarEstrellas(valor) {
  const llenas = Math.round(valor);
  return '★'.repeat(llenas) + '☆'.repeat(5 - llenas);
}

function pintarTabla(valoraciones) {
  cuerpo.innerHTML = '';
  contador.textContent = valoraciones.length + ' valoración(es)';

  if (valoraciones.length === 0) {
    const fila = document.createElement('tr');
    const td = crearCelda('Este usuario aún no tiene valoraciones');
    td.colSpan = 6;
    td.className = 'text-center text-muted';
    fila.appendChild(td);
    cuerpo.appendChild(fila);
    return;
  }

  valoraciones.forEach(function (v) {
    const fila = document.createElement('tr');

    fila.appendChild(crearCelda(new Date(v.fecha).toLocaleDateString('es-CR')));
    fila.appendChild(crearCelda(v.solicitudId));
    fila.appendChild(crearCelda(v.evaluadorId));

    const tdPuntos = crearCelda(dibujarEstrellas(v.puntuacion) + ' (' + v.puntuacion + ')');
    tdPuntos.className = 'text-warning';
    fila.appendChild(tdPuntos);

    fila.appendChild(crearCelda(v.comentario || '-'));

    const tdAcciones = document.createElement('td');
    tdAcciones.className = 'text-end';
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'btn btn-sm btn-outline-danger';
    boton.textContent = 'Eliminar';
    boton.addEventListener('click', function () {
      eliminar(v._id);
    });
    tdAcciones.appendChild(boton);
    fila.appendChild(tdAcciones);

    cuerpo.appendChild(fila);
  });
}

async function cargarPromedio(evaluadoId) {
  try {
    const respuesta = await fetch(API + '/promedio/' + evaluadoId);
    const datos = await respuesta.json();
    if (!respuesta.ok) {
      estrellas.textContent = '-';
      promedio.textContent = datos.mensaje || '';
      return;
    }
    estrellas.textContent = dibujarEstrellas(datos.promedio);
    promedio.textContent = datos.promedio.toFixed(2) + ' de 5 (' + datos.total + ' valoraciones)';
  } catch (error) {
    promedio.textContent = '';
  }
}

async function cargarValoraciones() {
  const evaluadoId = inputEvaluado.value.trim();
  if (!evaluadoId) {
    mostrarAlerta('Escriba el ID del usuario valorado', 'warning');
    return;
  }

  try {
    const respuesta = await fetch(API + '?evaluadoId=' + evaluadoId);
    const datos = await respuesta.json();
    if (!respuesta.ok) {
      mostrarAlerta(datos.mensaje || 'No se pudo cargar la información', 'danger');
      return;
    }
    pintarTabla(datos);
    cargarPromedio(evaluadoId);
  } catch (error) {
    mostrarAlerta('No se pudo conectar con el servidor', 'danger');
  }
}

async function eliminar(id) {
  if (!confirm('¿Eliminar esta valoración?')) return;
  try {
    const respuesta = await fetch(API + '/' + id, { method: 'DELETE' });
    const datos = await respuesta.json();
    if (!respuesta.ok) {
      mostrarAlerta(datos.mensaje || 'No se pudo eliminar', 'danger');
      return;
    }
    mostrarAlerta(datos.mensaje, 'success');
    cargarValoraciones();
  } catch (error) {
    mostrarAlerta('No se pudo conectar con el servidor', 'danger');
  }
}

formFiltros.addEventListener('submit', function (evento) {
  evento.preventDefault();
  alerta.innerHTML = '';
  cargarValoraciones();
});

formCrear.addEventListener('submit', async function (evento) {
  evento.preventDefault();

  const cuerpoPeticion = {
    solicitudId: document.getElementById('vSolicitud').value.trim(),
    evaluadorId: document.getElementById('vEvaluador').value.trim(),
    evaluadoId: document.getElementById('vEvaluado').value.trim()
  };
  const puntos = document.getElementById('vPuntuacion').value;
  if (puntos !== '') cuerpoPeticion.puntuacion = Number(puntos);
  const comentario = document.getElementById('vComentario').value.trim();
  if (comentario) cuerpoPeticion.comentario = comentario;

  try {
    const respuesta = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cuerpoPeticion)
    });
    const datos = await respuesta.json();
    if (!respuesta.ok) {
      mostrarAlerta(datos.mensaje || 'No se pudo guardar la valoración', 'danger');
      return;
    }
    mostrarAlerta('Valoración guardada correctamente', 'success');
    document.getElementById('vSolicitud').value = '';
    document.getElementById('vComentario').value = '';
    inputEvaluado.value = cuerpoPeticion.evaluadoId;
    cargarValoraciones();
  } catch (error) {
    mostrarAlerta('No se pudo conectar con el servidor', 'danger');
  }
});

cargarValoraciones();