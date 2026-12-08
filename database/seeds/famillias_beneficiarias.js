// Selecciona la base de datos del proyecto.
db = db.getSiblingDB("donaciones_cr");

// Define los datos de prueba de las familias beneficiarias.
const familias = [
    {
        _id: ObjectId("6540a1000000000000000003"),
        organizacionId: ObjectId("6540a1000000000000000002"),
        nombreResponsable: "Ana Rojas",
        identificacionResponsable: "1-1234-5678",
        telefono: "+506 6000 2222",
        provincia: "San José",
        canton: "Desamparados",
        cantidadIntegrantes: 5,
        condicionVulnerabilidad: "Pobreza multidimensional",
        estado: "activa",
        fechaRegistro: new Date("2026-11-02T10:10:00Z")
    },
    {
        _id: ObjectId("6540a2000000000000000001"),
        organizacionId: ObjectId("6540a1000000000000000002"),
        nombreResponsable: "Laura Méndez",
        identificacionResponsable: "2-0000-0001",
        telefono: "+506 6000 0001",
        provincia: "Alajuela",
        canton: "Central",
        cantidadIntegrantes: 4,
        condicionVulnerabilidad: "Desempleo y bajos ingresos",
        estado: "activa",
        fechaRegistro: new Date("2026-11-03T09:00:00Z")
    },
    {
        _id: ObjectId("6540a2000000000000000002"),
        organizacionId: ObjectId("6540a1000000000000000002"),
        nombreResponsable: "Carlos Jiménez",
        identificacionResponsable: "3-0000-0002",
        telefono: null,
        provincia: "Cartago",
        canton: "La Unión",
        cantidadIntegrantes: 3,
        condicionVulnerabilidad: "Recursos económicos limitados",
        estado: "activa",
        fechaRegistro: new Date("2026-11-04T11:00:00Z")
    },
    {
        _id: ObjectId("6540a2000000000000000003"),
        organizacionId: ObjectId("6540a1000000000000000002"),
        nombreResponsable: "María Vargas",
        identificacionResponsable: "4-0000-0003",
        telefono: "+506 6000 0003",
        provincia: "Heredia",
        canton: "Central",
        cantidadIntegrantes: 6,
        condicionVulnerabilidad: "Inseguridad alimentaria",
        estado: "activa",
        fechaRegistro: new Date("2026-11-05T14:00:00Z")
    },
    {
        _id: ObjectId("6540a2000000000000000004"),
        organizacionId: ObjectId("6540a1000000000000000002"),
        nombreResponsable: "Pedro Salas",
        identificacionResponsable: "6-0000-0004",
        telefono: "+506 6000 0004",
        provincia: "Puntarenas",
        canton: "Central",
        cantidadIntegrantes: 2,
        condicionVulnerabilidad: "Vulnerabilidad económica",
        estado: "inactiva",
        fechaRegistro: new Date("2026-11-06T08:00:00Z")
    }
];

// Inserta las familias únicamente si no existen.
familias.forEach((familia) => {
    db.familias_beneficiarias.updateOne(
        { _id: familia._id },
        { $setOnInsert: familia },
        { upsert: true }
    );
});

// Muestra un mensaje al finalizar la carga.
print("Seed de familias beneficiarias ejecutado correctamente.");