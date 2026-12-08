// database/validators/donaciones.js
// Se ejecuta en mongosh.

{
  const dbp = db.getSiblingDB('donaciones_cr');

  const reglas = {
    $jsonSchema: {
      bsonType: 'object',
      required: [
        'donanteId',
        'categoriaId',
        'titulo',
        'descripcion',
        'cantidad',
        'estadoArticulo',
        'ubicacion',
        'estado',
        'fechaPublicacion',
        'fechaActualizacion'
      ],
      properties: {
        donanteId: {
          bsonType: 'objectId'
        },
        categoriaId: {
          bsonType: 'objectId'
        },
        campanaId: {
          bsonType: ['objectId', 'null']
        },
        titulo: {
          bsonType: 'string',
          minLength: 1
        },
        descripcion: {
          bsonType: 'string',
          minLength: 1
        },
        cantidad: {
          bsonType: ['int', 'long', 'double', 'decimal'],
          minimum: 1,
          multipleOf: 1
        },
        estadoArticulo: {
          bsonType: 'string',
          enum: ['nuevo', 'buen estado', 'usado']
        },
        ubicacion: {
          bsonType: 'object',
          required: ['provincia', 'canton', 'detalle'],
          properties: {
            provincia: {
              bsonType: 'string',
              minLength: 1
            },
            canton: {
              bsonType: 'string',
              minLength: 1
            },
            detalle: {
              bsonType: 'string'
            }
          }
        },
        fotos: {
          bsonType: 'array',
          maxItems: 5,
          items: {
            bsonType: 'object',
            required: ['url', 'nombreArchivo'],
            properties: {
              url: {
                bsonType: 'string',
                minLength: 1
              },
              nombreArchivo: {
                bsonType: 'string',
                minLength: 1
              }
            }
          }
        },
        estado: {
          bsonType: 'string',
          enum: [
            'disponible',
            'solicitada',
            'aceptada',
            'en_entrega',
            'entregada',
            'cancelada'
          ]
        },
        fechaPublicacion: {
          bsonType: 'date'
        },
        fechaActualizacion: {
          bsonType: 'date'
        }
      }
    }
  };

  if (dbp.getCollectionNames().includes('donaciones')) {
    dbp.runCommand({
      collMod: 'donaciones',
      validator: reglas,
      validationLevel: 'strict',
      validationAction: 'error'
    });
  } else {
    dbp.createCollection('donaciones', {
      validator: reglas,
      validationLevel: 'strict',
      validationAction: 'error'
    });
  }

  print('Validator de donaciones configurado');

  // Índices de la colección donaciones

{
  const dbp = db.getSiblingDB('donaciones_cr');

  dbp.donaciones.createIndex({
    estado: 1,
    categoriaId: 1,
    'ubicacion.provincia': 1
  });

  dbp.donaciones.createIndex({
    donanteId: 1,
    fechaPublicacion: -1
  });

  dbp.donaciones.createIndex({
    titulo: 'text',
    descripcion: 'text'
  }, {
    default_language: 'spanish'
  });

  dbp.donaciones.createIndex({
    campanaId: 1
  });

  print('Índices de donaciones configurados');
}
}