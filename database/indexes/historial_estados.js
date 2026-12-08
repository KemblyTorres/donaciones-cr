db = db.getSiblingDB("donaciones_cr");

// Índice compuesto por donación y fecha de cambio.
db.historial_estados.createIndex({
    donacionId: 1,
    fechaCambio: -1
});