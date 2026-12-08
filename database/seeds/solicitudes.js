// Selecciona la base de datos del proyecto.
db = db.getSiblingDB("donaciones_cr");

// Define los datos de prueba de las solicitudes.
const solicitudes = [
    {
        _id: ObjectId("6540a1000000000000000006"),
        donacionId: ObjectId("6540a1000000000000000005"),
        organizacionId: ObjectId("6540a1000000000000000002"),
        familiaId: ObjectId("6540a1000000000000000003"),
        donanteId: ObjectId("6540a1000000000000000001"),
        mensaje: "Para un estudiante de colegio",
        estado: "pendiente",
        motivoRechazo: null,
        fechaSolicitud: new Date("2026-11-03T09:00:00Z"),
        fechaRespuesta: null
    },
    {
        _id: ObjectId("6540a3000000000000000001"),
        donacionId: ObjectId("6540a4000000000000000001"),
        organizacionId: ObjectId("6540a1000000000000000002"),
        familiaId: ObjectId("6540a2000000000000000001"),
        donanteId: ObjectId("6540a1000000000000000001"),
        mensaje: "La familia necesita mobiliario para su hogar",
        estado: "aceptada",
        motivoRechazo: null,
        fechaSolicitud: new Date("2026-11-07T10:00:00Z"),
        fechaRespuesta: new Date("2026-11-08T14:00:00Z")
    },
    {
        _id: ObjectId("6540a3000000000000000002"),
        donacionId: ObjectId("6540a4000000000000000002"),
        organizacionId: ObjectId("6540a1000000000000000002"),
        familiaId: ObjectId("6540a2000000000000000002"),
        donanteId: ObjectId("6540a1000000000000000001"),
        mensaje: "Se requieren artículos de uso doméstico",
        estado: "rechazada",
        motivoRechazo: "El artículo ya no se encuentra disponible",
        fechaSolicitud: new Date("2026-11-09T08:00:00Z"),
        fechaRespuesta: new Date("2026-11-10T11:00:00Z")
    },
    {
        _id: ObjectId("6540a3000000000000000003"),
        donacionId: ObjectId("6540a4000000000000000003"),
        organizacionId: ObjectId("6540a1000000000000000002"),
        familiaId: ObjectId("6540a2000000000000000003"),
        donanteId: ObjectId("6540a1000000000000000001"),
        mensaje: "Solicitud de artículos para una familia numerosa",
        estado: "cancelada",
        motivoRechazo: null,
        fechaSolicitud: new Date("2026-11-11T09:00:00Z"),
        fechaRespuesta: null
    },
    {
        _id: ObjectId("6540a3000000000000000004"),
        donacionId: ObjectId("6540a4000000000000000004"),
        organizacionId: ObjectId("6540a1000000000000000002"),
        familiaId: null,
        donanteId: ObjectId("6540a1000000000000000001"),
        mensaje: "Artículos para una futura asignación",
        estado: "pendiente",
        motivoRechazo: null,
        fechaSolicitud: new Date("2026-11-12T15:00:00Z"),
        fechaRespuesta: null
    }
];

// Inserta las solicitudes únicamente si no existen.
solicitudes.forEach((solicitud) => {
    db.solicitudes.updateOne(
        { _id: solicitud._id },
        { $setOnInsert: solicitud },
        { upsert: true }
    );
});

// Muestra un mensaje al finalizar la carga.
print("Seed de solicitudes ejecutado correctamente.");