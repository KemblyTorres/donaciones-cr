db = db.getSiblingDB("donaciones_cr");

// Índice compuesto por donación y estado.
db.solicitudes.createIndex({
    donacionId: 1,
    estado: 1
});

// Índice compuesto por organización y estado.
db.solicitudes.createIndex({
    organizacionId: 1,
    estado: 1
});