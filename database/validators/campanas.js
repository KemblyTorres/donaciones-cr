// database/validators/campanas.js
// Se ejecuta en mongosh.

{
  const dbp = db.getSiblingDB('donaciones_cr');

  const reglas = {
    $jsonSchema: {
      bsonType: 'object',
      required: [
        'organizacionId',
        'titulo',
        'descripcion',
        'tipo',
        'fechaInicio',
        'fechaFin',
        'estado'
      ],
      properties: {
        organizacionId: {
          bsonType: 'objectId'
        },
        titulo: {
          bsonType: 'string',
          minLength: 1
        },
        descripcion: {
          bsonType: 'string',
          minLength: 1
        },
        tipo: {
          bsonType: 'string',
          enum: ['temporada', 'emergencia']
        },
        categoriasIds: {
          bsonType: 'array',
          items: {
            bsonType: 'objectId'
          }
        },
        fechaInicio: {
          bsonType: 'date'
        },
        fechaFin: {
          bsonType: 'date'
        },
        estado: {
          bsonType: 'string',
          enum: [
            'activa',
            'finalizada',
            'cancelada'
          ]
        }
      }
    }
  };

  if (dbp.getCollectionNames().includes('campanas')) {
    dbp.runCommand({
      collMod: 'campanas',
      validator: reglas,
      validationLevel: 'strict',
      validationAction: 'error'
    });
  } else {
    dbp.createCollection('campanas', {
      validator: reglas,
      validationLevel: 'strict',
      validationAction: 'error'
    });
  }

  print('Validator de campanas configurado');

  // Índices de la colección campanas

{
  const dbp = db.getSiblingDB('donaciones_cr');

  dbp.campanas.createIndex({
    estado: 1,
    fechaFin: 1
  });

  dbp.campanas.createIndex({
    organizacionId: 1,
    estado: 1
  });

  dbp.campanas.createIndex({
    tipo: 1,
    estado: 1
  });

  print('Índices de campañas configurados');
}
}