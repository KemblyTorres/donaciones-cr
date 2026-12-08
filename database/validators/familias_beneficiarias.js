// Selecciona la base de datos del proyecto.
db = db.getSiblingDB("donaciones_cr");

// Crea la colección de familias beneficiarias.
db.createCollection("familias_beneficiarias", {

    // Define las reglas de validación de los documentos.
    validator: {
        $jsonSchema: {
            bsonType: "object",

            // Campos obligatorios de cada documento.
            required: [
                "organizacionId",
                "nombreResponsable",
                "identificacionResponsable",
                "provincia",
                "canton",
                "cantidadIntegrantes",
                "condicionVulnerabilidad",
                "estado",
                "fechaRegistro"
            ],

            // Define los tipos de datos y restricciones.
            properties: {

                // Identificador único de la familia.
                _id: {
                    bsonType: "objectId"
                },

                // Referencia a la organización responsable.
                organizacionId: {
                    bsonType: "objectId",
                    description: "Organización que registra y valida la familia"
                },

                // Datos del responsable del hogar.
                nombreResponsable: {
                    bsonType: "string",
                    minLength: 1,
                    description: "Nombre del responsable del hogar"
                },

                identificacionResponsable: {
                    bsonType: "string",
                    minLength: 1,
                    description: "Identificación del responsable del hogar"
                },

                // Campo opcional de contacto.
                telefono: {
                    bsonType: ["string", "null"],
                    description: "Teléfono de contacto"
                },

                // Ubicación geográfica de la familia.
                provincia: {
                    bsonType: "string",
                    enum: [
                        "San José",
                        "Alajuela",
                        "Cartago",
                        "Heredia",
                        "Guanacaste",
                        "Puntarenas",
                        "Limón"
                    ]
                },

                canton: {
                    bsonType: "string",
                    minLength: 1
                },

                // Cantidad de integrantes: número entero positivo.
                cantidadIntegrantes: {
                    bsonType: ["int", "long", "double", "decimal"],
                    minimum: 1,
                    multipleOf: 1,
                    description: "Cantidad de integrantes del hogar"
                },

                // Describe la situación de vulnerabilidad.
                condicionVulnerabilidad: {
                    bsonType: "string",
                    minLength: 1
                },

                // Estados permitidos para la familia.
                estado: {
                    bsonType: "string",
                    enum: ["activa", "inactiva"]
                },

                // Fecha de registro de la familia.
                fechaRegistro: {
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