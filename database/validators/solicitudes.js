// Selecciona la base de datos del proyecto.
db = db.getSiblingDB("donaciones_cr");

// Crea la colección de solicitudes.
db.createCollection("solicitudes", {

    // Define las reglas de validación de los documentos.
    validator: {
        $jsonSchema: {
            bsonType: "object",

            // Campos obligatorios de cada solicitud.
            required: [
                "donacionId",
                "organizacionId",
                "donanteId",
                "estado",
                "fechaSolicitud"
            ],

            // Define los tipos de datos y restricciones.
            properties: {

                // Identificador único de la solicitud.
                _id: {
                    bsonType: "objectId"
                },

                // Referencia a la donación solicitada.
                donacionId: {
                    bsonType: "objectId"
                },

                // Organización que realiza la solicitud.
                organizacionId: {
                    bsonType: "objectId"
                },

                // Familia beneficiaria asignada a la solicitud.
                familiaId: {
                    bsonType: ["objectId", "null"]
                },

                // Usuario propietario de la donación.
                donanteId: {
                    bsonType: "objectId"
                },

                // Mensaje opcional de la organización.
                mensaje: {
                    bsonType: ["string", "null"]
                },

                // Estados permitidos de la solicitud.
                estado: {
                    bsonType: "string",
                    enum: [
                        "pendiente",
                        "aceptada",
                        "rechazada",
                        "cancelada"
                    ]
                },

                // Motivo por el cual se rechaza la solicitud.
                motivoRechazo: {
                    bsonType: ["string", "null"]
                },

                // Fecha de creación de la solicitud.
                fechaSolicitud: {
                    bsonType: "date"
                },

                // Fecha en que el donante responde.
                fechaRespuesta: {
                    bsonType: ["date", "null"]
                }
            }
        }
    },

    // Valida todas las inserciones y actualizaciones.
    validationLevel: "strict",

    // Rechaza documentos que incumplan las validaciones.
    validationAction: "error"
});