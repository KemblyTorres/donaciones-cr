// Datos de prueba del módulo de campañas
{
    const dbp = db.getSiblingDB('donaciones_cr');

    const organizacionId = ObjectId('650000000000000000000004');
    const categoriaRopa = ObjectId('650000000000000000000002');
    const categoriaMuebles = ObjectId('650000000000000000000003');

    const campanas = [
        {
            _id: ObjectId('670000000000000000000001'),
            organizacionId: organizacionId,
            titulo: 'Campaña navideña',
            descripcion: 'Recolección de ropa para familias necesitadas',
            tipo: 'temporada',
            categoriasIds: [categoriaRopa],
            fechaInicio: ISODate('2026-12-01T00:00:00Z'),
            fechaFin: ISODate('2026-12-31T23:59:59Z'),
            estado: 'activa'
        },
        {
            _id: ObjectId('670000000000000000000002'),
            organizacionId: organizacionId,
            titulo: 'Ayuda a familias afectadas',
            descripcion: 'Recolección de bienes para familias en emergencia',
            tipo: 'emergencia',
            categoriasIds: [
                categoriaRopa,
                categoriaMuebles
            ],
            fechaInicio: ISODate('2026-12-01T00:00:00Z'),
            fechaFin: ISODate('2026-12-31T23:59:59Z'),
            estado: 'activa'
        }
    ];

    campanas.forEach(campana => {
        dbp.campanas.updateOne(
            { _id: campana._id },
            { $setOnInsert: campana },
            { upsert: true }
        );
    });

    print('Datos de prueba de campañas cargados');
}