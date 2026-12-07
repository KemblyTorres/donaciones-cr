// database/validators/notificaciones.js
// Se ejecuta en mongosh (Compass > botón >_). Crea o actualiza el validator.
const dbp = db.getSiblingDB('donaciones_cr');

const reglas = {
  $jsonSchema: {
    bsonType: 'object',
    required: ['usuarioDestinoId', 'tipo', 'mensaje', 'leida', 'fechaEnvio'],
    properties: {
      usuarioDestinoId: { bsonType: 'objectId', description: 'Usuario que recibe el aviso' },
      tipo: {
        bsonType: 'string',
        enum: ['solicitud_recibida', 'solicitud_aceptada', 'solicitud_rechazada', 'entrega', 'mensaje', 'otro'],
        description: 'Tipo de notificación'
      },
      mensaje: { bsonType: 'string', minLength: 1, description: 'Texto de la notificación' },
      referenciaId: { bsonType: ['objectId', 'null'], description: 'Donación o solicitud relacionada' },
      leida: { bsonType: 'bool', description: 'Indica si fue leída' },
      fechaEnvio: { bsonType: 'date', description: 'Fecha de creación' }
    }
  }
};

if (dbp.getCollectionNames().includes('notificaciones')) {
  dbp.runCommand({ collMod: 'notificaciones', validator: reglas, validationLevel: 'strict', validationAction: 'error' });
} else {
  dbp.createCollection('notificaciones', { validator: reglas, validationLevel: 'strict', validationAction: 'error' });
}