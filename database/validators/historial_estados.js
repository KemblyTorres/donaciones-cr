// Selecciona la base de datos del proyecto.
db = db.getSiblingDB("donaciones_cr");

// Crea la colección de historial de estados.
db.createCollection("historial_estados", {

    // Define las reglas de validación de los documentos.
    validator: {
        $jsonSchema: {
            bsonType: "object",

            // Campos obligatorios de cada registro.
            required: [
                "donacionId",
                "estadoNuevo",
                "usuarioId",
                "fechaCambio"
            ],

            // Define los tipos de datos y restricciones.
            properties: {

                // Identificador único del registro.
                _id: {
                    bsonType: "objectId"
                },

                // Referencia a la donación relacionada.
                donacionId: {
                    bsonType: "objectId"
                },

                // Estado de la donación antes del cambio.
                estadoAnterior: {
                    bsonType: ["string", "null"],
                    enum: [
                        "disponible",
                        "solicitada",
                        "aceptada",
                        "en_entrega",
                        "entregada",
                        "cancelada",
                        null
                    ]
                },

                // Nuevo estado de la donación.
                estadoNuevo: {
                    bsonType: "string",
                    enum: [
                        "disponible",
                        "solicitada",
                        "aceptada",
                        "en_entrega",
                        "entregada",
                        "cancelada"
                    ]
                },

                // Usuario responsable del cambio de estado.
                usuarioId: {
                    bsonType: "objectId"
                },

                // Comentario opcional sobre el cambio.
                observacion: {
                    bsonType: ["string", "null"]
                },

                // Fecha y hora del cambio de estado.
                fechaCambio: {
                    bsonType: "date"
                }
            }
        }
    },

    // Valida todas las inserciones y actualizaciones.
    validationLevel: "strict",

    // Rechaza documentos que incumplan las validaciones.
    validationAction: "error"
});