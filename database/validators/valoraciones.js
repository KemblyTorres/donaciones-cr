// database/validators/valoraciones.js
// Se ejecuta en mongosh. Crea o actualiza el validator.
const dbp = db.getSiblingDB('donaciones_cr');

const reglas = {
  $jsonSchema: {
    bsonType: 'object',
    required: ['solicitudId', 'evaluadorId', 'evaluadoId', 'puntuacion', 'fecha'],
    properties: {
      solicitudId: { bsonType: 'objectId', description: 'Solicitud entregada que se valora' },
      evaluadorId: { bsonType: 'objectId', description: 'Usuario que califica' },
      evaluadoId: { bsonType: 'objectId', description: 'Usuario calificado' },
      puntuacion: { bsonType: 'number', minimum: 1, maximum: 5, description: 'Valor de 1 a 5' },
      comentario: { bsonType: ['string', 'null'], description: 'Comentario opcional' },
      fecha: { bsonType: 'date', description: 'Fecha de la valoración' }
    }
  }
};

if (dbp.getCollectionNames().includes('valoraciones')) {
  dbp.runCommand({ collMod: 'valoraciones', validator: reglas, validationLevel: 'strict', validationAction: 'error' });
} else {
  dbp.createCollection('valoraciones', { validator: reglas, validationLevel: 'strict', validationAction: 'error' });
}