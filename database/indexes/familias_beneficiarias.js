db = db.getSiblingDB("donaciones_cr");

// Índice compuesto por organización y estado.
db.familias_beneficiarias.createIndex({
    organizacionId: 1,
    estado: 1
});