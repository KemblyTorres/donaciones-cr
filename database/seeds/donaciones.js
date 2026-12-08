// Datos de prueba del módulo de donaciones
{
    const dbp = db.getSiblingDB('donaciones_cr');

    const donanteId = ObjectId('650000000000000000000001');
    const categoriaRopa = ObjectId('650000000000000000000002');
    const categoriaMuebles = ObjectId('650000000000000000000003');

    const donaciones = [
        {
            _id: ObjectId('660000000000000000000001'),
            donanteId: donanteId,
            categoriaId: categoriaRopa,
            campanaId: null,
            titulo: 'Ropa para niños',
            descripcion: 'Ropa infantil en buen estado',
            cantidad: 10,
            estadoArticulo: 'buen estado',
            ubicacion: {
                provincia: 'Heredia',
                canton: 'Heredia',
                detalle: 'Heredia centro'
            },
            fotos: [],
            estado: 'disponible',
            fechaPublicacion: new Date(),
            fechaActualizacion: new Date()
        },
        {
            _id: ObjectId('660000000000000000000002'),
            donanteId: donanteId,
            categoriaId: categoriaMuebles,
            campanaId: null,
            titulo: 'Mesa de madera',
            descripcion: 'Mesa para comedor familiar',
            cantidad: 1,
            estadoArticulo: 'usado',
            ubicacion: {
                provincia: 'San José',
                canton: 'Desamparados',
                detalle: 'Centro'
            },
            fotos: [],
            estado: 'disponible',
            fechaPublicacion: new Date(),
            fechaActualizacion: new Date()
        },
        {
            _id: ObjectId('660000000000000000000003'),
            donanteId: donanteId,
            categoriaId: categoriaRopa,
            campanaId: null,
            titulo: 'Abrigos para adultos',
            descripcion: 'Abrigos nuevos para donar',
            cantidad: 5,
            estadoArticulo: 'nuevo',
            ubicacion: {
                provincia: 'Alajuela',
                canton: 'Alajuela',
                detalle: 'Alajuela centro'
            },
            fotos: [],
            estado: 'disponible',
            fechaPublicacion: new Date(),
            fechaActualizacion: new Date()
        }
    ];

    donaciones.forEach(donacion => {
        dbp.donaciones.updateOne(
            { _id: donacion._id },
            { $setOnInsert: donacion },
            { upsert: true }
        );
    });

    print('Datos de prueba de donaciones cargados');
}