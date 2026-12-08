// database/validators/mensajes.js
// Se ejecuta en mongosh. Crea o actualiza el validator.
const dbp = db.getSiblingDB('donaciones_cr');

const reglas = {
  $jsonSchema: {
    bsonType: 'object',
    required: ['solicitudId', 'remitenteId', 'contenido', 'leido', 'fechaEnvio'],
    properties: {
      solicitudId: { bsonType: 'objectId', description: 'Referencia a solicitudes' },
      remitenteId: { bsonType: 'objectId', description: 'Usuario que envía' },
      contenido: { bsonType: 'string', minLength: 1, description: 'Texto del mensaje' },
      leido: { bsonType: 'bool', description: 'Indica si fue leído' },
      fechaEnvio: { bsonType: 'date', description: 'Fecha y hora de envío' }
    }
  }
};

if (dbp.getCollectionNames().includes('mensajes')) {
  dbp.runCommand({ collMod: 'mensajes', validator: reglas, validationLevel: 'strict', validationAction: 'error' });
} else {
  dbp.createCollection('mensajes', { validator: reglas, validationLevel: 'strict', validationAction: 'error' });
}