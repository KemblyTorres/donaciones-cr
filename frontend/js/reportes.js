// frontend/js/reportes.js
const API = '/api/reportes';

function mostrarMensaje(contenedor, texto, clase) {
  contenedor.innerHTML = '';
  const div = document.createElement('div');
  div.className = 'alert alert-' + clase + ' mb-0';
  div.textContent = texto;
  contenedor.appendChild(div);
}

function crearTabla(encabezados, filas) {
  const tabla = document.createElement('table');
  tabla.className = 'table table-sm table-hover align-middle mb-0';

  const thead = document.createElement('thead');
  const filaEncabezado = document.createElement('tr');
  encabezados.forEach(function (texto) {
    const th = document.createElement('th');
    th.textContent = texto;
    filaEncabezado.appendChild(th);
  });
  thead.appendChild(filaEncabezado);
  tabla.appendChild(thead);

  const tbody = document.createElement('tbody');
  filas.forEach(function (valores) {
    const tr = document.createElement('tr');
    valores.forEach(function (valor) {
      const td = document.createElement('td');
      td.textContent = valor;
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
  tabla.appendChild(tbody);

  const envoltura = document.createElement('div');
  envoltura.className = 'table-responsive';
  envoltura.appendChild(tabla);
  return envoltura;
}

function dibujarEstrellas(valor) {
  const llenas = Math.round(valor);
  return '★'.repeat(llenas) + '☆'.repeat(5 - llenas);
}

// Hace la consulta y entrega los datos a la función que los dibuja
async function consultar(url, contenedor, pintar) {
  try {
    const respuesta = await fetch(url);
    const datos = await respuesta.json();
    if (!respuesta.ok) {
      mostrarMensaje(contenedor, datos.mensaje || 'No se pudo cargar el reporte', 'warning');
      return;
    }
    contenedor.innerHTML = '';
    pintar(datos, contenedor);
  } catch (error) {
    mostrarMensaje(contenedor, 'No se pudo conectar con el servidor', 'danger');
  }
}

// Reporte 1: ranking de usuarios mejor valorados
function cargarReporte1() {
  const minimo = document.getElementById('r1Minimo').value;
  const contenedor = document.getElementById('r1Resultado');
  let url = API + '/valoraciones/ranking';
  if (minimo !== '') url += '?minimo=' + minimo;

  consultar(url, contenedor, function (datos, destino) {
    const filas = datos.map(function (d, i) {
      return [
        i + 1,
        d.evaluadoId,
        dibujarEstrellas(d.promedio) + ' ' + d.promedio.toFixed(2),
        d.total
      ];
    });
    destino.appendChild(crearTabla(['#', 'Usuario', 'Promedio', 'Valoraciones'], filas));
  });
}

// Reporte 2: distribución de puntuaciones
function cargarReporte2() {
  const contenedor = document.getElementById('r2Resultado');

  consultar(API + '/valoraciones/distribucion', contenedor, function (datos, destino) {
    const cantidades = {};
    let total = 0;
    datos.forEach(function (d) {
      cantidades[d.puntuacion] = d.cantidad;
      total += d.cantidad;
    });

    for (let puntos = 5; puntos >= 1; puntos--) {
      const cantidad = cantidades[puntos] || 0;
      const porcentaje = total > 0 ? Math.round((cantidad / total) * 100) : 0;

      const fila = document.createElement('div');
      fila.className = 'd-flex align-items-center mb-2';

      const etiqueta = document.createElement('span');
      etiqueta.className = 'me-2 text-warning';
      etiqueta.style.width = '60px';
      etiqueta.textContent = puntos + ' ★';
      fila.appendChild(etiqueta);

      const progreso = document.createElement('div');
      progreso.className = 'progress flex-grow-1';
      progreso.style.height = '20px';
      const barra = document.createElement('div');
      barra.className = 'progress-bar bg-success';
      barra.style.width = porcentaje + '%';
      barra.textContent = cantidad > 0 ? cantidad : '';
      progreso.appendChild(barra);
      fila.appendChild(progreso);

      const texto = document.createElement('span');
      texto.className = 'ms-2 text-muted';
      texto.style.width = '50px';
      texto.textContent = porcentaje + '%';
      fila.appendChild(texto);

      destino.appendChild(fila);
    }
  });
}

// Reporte 3: notificaciones por tipo
function cargarReporte3() {
  const usuario = document.getElementById('r3Usuario').value.trim();
  const estado = document.getElementById('r3Estado').value;
  const contenedor = document.getElementById('r3Resultado');

  const params = new URLSearchParams();
  if (usuario) params.append('usuarioDestinoId', usuario);
  if (estado) params.append('leida', estado);

  consultar(API + '/notificaciones/por-tipo?' + params.toString(), contenedor, function (datos, destino) {
    const filas = datos.map(function (d) {
      return [d.tipo.replace(/_/g, ' '), d.total];
    });
    destino.appendChild(crearTabla(['Tipo', 'Total'], filas));
  });
}

// Reporte 4: actividad de mensajes por solicitud
function cargarReporte4() {
  const estado = document.getElementById('r4Estado').value;
  const contenedor = document.getElementById('r4Resultado');

  const params = new URLSearchParams();
  if (estado) params.append('leido', estado);

  consultar(API + '/mensajes/actividad?' + params.toString(), contenedor, function (datos, destino) {
    const filas = datos.map(function (d) {
      return [d.solicitudId, d.totalMensajes];
    });
    destino.appendChild(crearTabla(['Solicitud', 'Mensajes'], filas));
  });
}

document.getElementById('form1').addEventListener('submit', function (e) {
  e.preventDefault();
  cargarReporte1();
});
document.getElementById('btn2').addEventListener('click', cargarReporte2);
document.getElementById('form3').addEventListener('submit', function (e) {
  e.preventDefault();
  cargarReporte3();
});
document.getElementById('form4').addEventListener('submit', function (e) {
  e.preventDefault();
  cargarReporte4();
});

cargarReporte1();
cargarReporte2();
cargarReporte3();
cargarReporte4();