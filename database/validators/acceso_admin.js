{
const dbp = db.getSiblingDB('donaciones_cr');

// 1. USUARIOS

dbp.runCommand({
    collMod: 'usuarios',
    validator: {
        $jsonSchema: {
            bsonType: 'object',
            required: [
                'nombre', 'correo', 'passwordHash',
                'rol', 'estadoCuenta', 'fechaRegistro'
            ],
            properties: {
                _id: { bsonType: 'objectId' },
                nombre: { bsonType: 'string' },
                correo: { bsonType: 'string' },
                passwordHash: { bsonType: 'string' },
                telefono: { bsonType: ['string', 'null'] },
                rol: {
                    bsonType: 'string',
                    enum: ['donante', 'organizacion', 'administrador']
                },
                organizacionId: {
                    bsonType: ['objectId', 'null']
                },
                estadoCuenta: {
                    bsonType: 'string',
                    enum: ['activo', 'bloqueado']
                },
                fechaRegistro: { bsonType: 'date' }
            }
        }
    }
});

// 2. ORGANIZACIONES

dbp.runCommand({
    collMod: 'organizaciones',
    validator: {
        $jsonSchema: {
            bsonType: 'object',
            required: [
                'nombre', 'cedulaJuridica', 'provincia',
                'canton', 'representante',
                'estadoVerificacion', 'fechaRegistro'
            ],
            properties: {
                _id: { bsonType: 'objectId' },
                nombre: { bsonType: 'string' },
                cedulaJuridica: { bsonType: 'string' },
                descripcion: { bsonType: ['string', 'null'] },
                provincia: { bsonType: 'string' },
                canton: { bsonType: 'string' },
                direccion: { bsonType: ['string', 'null'] },
                representante: {
                    bsonType: 'object',
                    required: ['nombre', 'telefono'],
                    properties: {
                        nombre: { bsonType: 'string' },
                        telefono: { bsonType: 'string' }
                    }
                },
                estadoVerificacion: {
                    bsonType: 'string',
                    enum: ['pendiente', 'verificada', 'rechazada']
                },
                fechaRegistro: { bsonType: 'date' }
            }
        }
    }
});

// 3. CATEGORÍAS

dbp.runCommand({
    collMod: 'categorias',
    validator: {
        $jsonSchema: {
            bsonType: 'object',
            required: ['nombre', 'activa'],
            properties: {
                _id: { bsonType: 'objectId' },
                nombre: {
                    bsonType: 'string',
                    description: 'Nombre obligatorio de la categoría'
                },
                descripcion: { bsonType: ['string', 'null'] },
                activa: { bsonType: 'bool' }
            }
        }
    }
});


// 4. INCIDENCIAS

dbp.runCommand({
    collMod: 'incidencias',
    validator: {
        $jsonSchema: {
            bsonType: 'object',
            required: [
                'reportadoPorId', 'tipo', 'descripcion',
                'estado', 'fechaReporte'
            ],
            properties: {
                _id: { bsonType: 'objectId' },
                reportadoPorId: { bsonType: 'objectId' },
                donacionId: { bsonType: ['objectId', 'null'] },
                tipo: {
                    bsonType: 'string',
                    enum: [
                        'publicacion_inapropiada',
                        'no_entrega',
                        'datos_falsos',
                        'otro'
                    ]
                },
                descripcion: { bsonType: 'string' },
                estado: {
                    bsonType: 'string',
                    enum: ['abierta', 'en_proceso', 'resuelta']
                },
                respuestaAdmin: { bsonType: ['string', 'null'] },
                atendidaPorId: { bsonType: ['objectId', 'null'] },
                fechaReporte: { bsonType: 'date' },
                fechaResolucion: { bsonType: ['date', 'null'] }
            }
        }
    }
});

print('Validadores de acceso y administración configurados correctamente');
}