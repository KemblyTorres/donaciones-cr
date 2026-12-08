// Selecciona la base de datos del proyecto.
db = db.getSiblingDB("donaciones_cr");

// Define los datos de prueba del historial de estados.
const historialEstados = [
    {
        _id: ObjectId("6540a5000000000000000001"),
        donacionId: ObjectId("6540a1000000000000000005"),
        estadoAnterior: null,
        estadoNuevo: "disponible",
        usuarioId: ObjectId("6540a1000000000000000001"),
        observacion: "Publicación inicial de la donación",
        fechaCambio: new Date("2026-11-02T08:00:00Z")
    },
    {
        _id: ObjectId("6540a1000000000000000007"),
        donacionId: ObjectId("6540a1000000000000000005"),
        estadoAnterior: "disponible",
        estadoNuevo: "solicitada",
        usuarioId: ObjectId("6540a1000000000000000008"),
        observacion: "Solicitud de Fundación Esperanza",
        fechaCambio: new Date("2026-11-03T09:00:00Z")
    },
    {
        _id: ObjectId("6540a5000000000000000002"),
        donacionId: ObjectId("6540a4000000000000000001"),
        estadoAnterior: null,
        estadoNuevo: "disponible",
        usuarioId: ObjectId("6540a1000000000000000001"),
        observacion: "Publicación de mobiliario",
        fechaCambio: new Date("2026-11-06T08:00:00Z")
    },
    {
        _id: ObjectId("6540a5000000000000000003"),
        donacionId: ObjectId("6540a4000000000000000001"),
        estadoAnterior: "disponible",
        estadoNuevo: "solicitada",
        usuarioId: ObjectId("6540a1000000000000000008"),
        observacion: "Solicitud de mobiliario para una familia",
        fechaCambio: new Date("2026-11-07T10:00:00Z")
    },
    {
        _id: ObjectId("6540a5000000000000000004"),
        donacionId: ObjectId("6540a4000000000000000001"),
        estadoAnterior: "solicitada",
        estadoNuevo: "aceptada",
        usuarioId: ObjectId("6540a1000000000000000001"),
        observacion: "El donante acepta la solicitud",
        fechaCambio: new Date("2026-11-08T14:00:00Z")
    },
    {
        _id: ObjectId("6540a5000000000000000005"),
        donacionId: ObjectId("6540a4000000000000000001"),
        estadoAnterior: "aceptada",
        estadoNuevo: "en_entrega",
        usuarioId: ObjectId("6540a1000000000000000001"),
        observacion: "Se inicia el proceso de entrega",
        fechaCambio: new Date("2026-11-09T09:00:00Z")
    },
    {
        _id: ObjectId("6540a5000000000000000006"),
        donacionId: ObjectId("6540a4000000000000000001"),
        estadoAnterior: "en_entrega",
        estadoNuevo: "entregada",
        usuarioId: ObjectId("6540a1000000000000000008"),
        observacion: "La organización confirma la recepción",
        fechaCambio: new Date("2026-11-10T15:00:00Z")
    }
];

// Inserta los registros únicamente si no existen.
historialEstados.forEach((registro) => {
    db.historial_estados.updateOne(
        { _id: registro._id },
        { $setOnInsert: registro },
        { upsert: true }
    );
});

// Muestra un mensaje al finalizar la carga.
print("Seed de historial de estados ejecutado correctamente.");