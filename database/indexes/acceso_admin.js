{
const dbp = db.getSiblingDB('donaciones_cr');

// 1. Usuarios: correo único
dbp.usuarios.createIndex(
    { correo: 1 },
    { unique: true, name: 'correo_1' }
);

// 2. Organizaciones: cédula jurídica única
dbp.organizaciones.createIndex(
    { cedulaJuridica: 1 },
    { unique: true, name: 'cedulaJuridica_1' }
);

// 3. Categorías: nombre único
dbp.categorias.createIndex(
    { nombre: 1 },
    { unique: true, name: 'nombre_1' }
);

// 4. Incidencias: índice compuesto
dbp.incidencias.createIndex(
    { estado: 1, fechaReporte: -1 },
    { name: 'estado_1_fechaReporte_-1' }
);

print('Índices de acceso y administración creados correctamente');
}