// database/seeds/comunicacion.js
// Datos de prueba del módulo de comunicación (Kembly).
// Se ejecuta en mongosh.
// OJO: borra lo que haya en notificaciones, mensajes y valoraciones de donaciones_cr
// y carga estos datos de prueba.
const dbp = db.getSiblingDB('donaciones_cr');

const base = '6540a1' + '0'.repeat(16);
const oid = (n) => ObjectId(base + n);

dbp.notificaciones.deleteMany({});
dbp.mensajes.deleteMany({});
dbp.valoraciones.deleteMany({});

dbp.notificaciones.insertMany([
  { usuarioDestinoId: oid('01'), tipo: 'solicitud_recibida', mensaje: 'Fundación Esperanza solicitó tu donación Laptop Dell', referenciaId: oid('06'), leida: false, fechaEnvio: new Date('2026-12-01T09:00:00Z') },
  { usuarioDestinoId: oid('01'), tipo: 'solicitud_recibida', mensaje: 'Hogar Luz solicitó tu donación Silla de ruedas', referenciaId: oid('07'), leida: true, fechaEnvio: new Date('2026-12-01T11:00:00Z') },
  { usuarioDestinoId: oid('01'), tipo: 'mensaje', mensaje: 'Tienes un mensaje nuevo sobre tu donación', referenciaId: oid('06'), leida: false, fechaEnvio: new Date('2026-12-02T08:30:00Z') },
  { usuarioDestinoId: oid('02'), tipo: 'solicitud_aceptada', mensaje: 'El donante aceptó tu solicitud', referenciaId: oid('06'), leida: false, fechaEnvio: new Date('2026-12-02T10:00:00Z') },
  { usuarioDestinoId: oid('02'), tipo: 'solicitud_rechazada', mensaje: 'Tu solicitud no fue aceptada', referenciaId: oid('10'), leida: true, fechaEnvio: new Date('2026-12-02T12:00:00Z') },
  { usuarioDestinoId: oid('02'), tipo: 'entrega', mensaje: 'La entrega fue registrada como completada', referenciaId: oid('06'), leida: true, fechaEnvio: new Date('2026-12-03T15:00:00Z') },
  { usuarioDestinoId: oid('03'), tipo: 'solicitud_recibida', mensaje: 'Una organización solicitó tu donación Ropa de invierno', referenciaId: oid('11'), leida: false, fechaEnvio: new Date('2026-12-03T16:00:00Z') },
  { usuarioDestinoId: oid('03'), tipo: 'otro', mensaje: 'Bienvenido a la plataforma', referenciaId: null, leida: false, fechaEnvio: new Date('2026-12-04T08:00:00Z') }
]);

dbp.mensajes.insertMany([
  { solicitudId: oid('06'), remitenteId: oid('01'), contenido: 'Puedo entregarla el sábado por la mañana', leido: true, fechaEnvio: new Date('2026-12-02T08:30:00Z') },
  { solicitudId: oid('06'), remitenteId: oid('08'), contenido: 'Perfecto, el sábado a las 9 estaré allí', leido: true, fechaEnvio: new Date('2026-12-02T09:10:00Z') },
  { solicitudId: oid('06'), remitenteId: oid('01'), contenido: 'Le envío la ubicación exacta', leido: false, fechaEnvio: new Date('2026-12-02T09:20:00Z') },
  { solicitudId: oid('07'), remitenteId: oid('08'), contenido: 'Buenas tardes, ¿sigue disponible la silla?', leido: true, fechaEnvio: new Date('2026-12-03T14:00:00Z') },
  { solicitudId: oid('07'), remitenteId: oid('01'), contenido: 'Sí, está disponible', leido: false, fechaEnvio: new Date('2026-12-03T14:30:00Z') },
  { solicitudId: oid('10'), remitenteId: oid('02'), contenido: '¿Podemos coordinar la entrega para el lunes?', leido: false, fechaEnvio: new Date('2026-12-04T10:00:00Z') },
  { solicitudId: oid('11'), remitenteId: oid('03'), contenido: 'Gracias por aceptar, ¿a qué hora paso?', leido: false, fechaEnvio: new Date('2026-12-04T11:00:00Z') }
]);

dbp.valoraciones.insertMany([
  { solicitudId: oid('06'), evaluadorId: oid('08'), evaluadoId: oid('01'), puntuacion: 5, comentario: 'Entrega puntual y muy amable', fecha: new Date('2026-12-03T17:00:00Z') },
  { solicitudId: oid('07'), evaluadorId: oid('08'), evaluadoId: oid('01'), puntuacion: 4, comentario: 'Todo bien, un poco de retraso', fecha: new Date('2026-12-04T17:00:00Z') },
  { solicitudId: oid('10'), evaluadorId: oid('08'), evaluadoId: oid('01'), puntuacion: 5, comentario: null, fecha: new Date('2026-12-05T17:00:00Z') },
  { solicitudId: oid('11'), evaluadorId: oid('02'), evaluadoId: oid('03'), puntuacion: 3, comentario: 'Cumplió, pero faltó comunicación', fecha: new Date('2026-12-05T18:00:00Z') },
  { solicitudId: oid('12'), evaluadorId: oid('02'), evaluadoId: oid('03'), puntuacion: 2, comentario: 'No llegó a la hora acordada', fecha: new Date('2026-12-05T19:00:00Z') },
  { solicitudId: oid('06'), evaluadorId: oid('01'), evaluadoId: oid('08'), puntuacion: 4, comentario: 'Buena organización', fecha: new Date('2026-12-03T18:00:00Z') },
  { solicitudId: oid('10'), evaluadorId: oid('01'), evaluadoId: oid('08'), puntuacion: 5, comentario: 'Excelente trato', fecha: new Date('2026-12-05T20:00:00Z') },
  { solicitudId: oid('11'), evaluadorId: oid('01'), evaluadoId: oid('04'), puntuacion: 4, comentario: null, fecha: new Date('2026-12-05T21:00:00Z') }
]);

print('Datos de prueba cargados');