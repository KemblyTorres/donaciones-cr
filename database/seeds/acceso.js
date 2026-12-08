// database/seeds/acceso.js
// Datos de prueba de acceso y administración: usuarios, organizaciones, categorias e incidencias.
// Se ejecuta en mongosh (Compass: _MONGOSH).
// OJO: borra lo que haya en esas 4 colecciones de donaciones_cr y carga estos datos.
// Los IDs coinciden con los que usan los seeds de donaciones, campañas, solicitudes y comunicación.
{
  const dbp = db.getSiblingDB('donaciones_cr');

  // Hash bcrypt (las contraseñas reales no se guardan en el repositorio)
  const hashAdmin = '$2b$10$EfLuEFBxLNOgLk4asHbnxOHG0Fy5Byh.m6fFLqcelPX02QgNCueue';
  const hashDemo = '$2b$10$MmHiL.cZLGt/STSRw4EUOOVERiENpY9X7RhieldKxEzJOh8EsWrB.';

  const a = (n) => ObjectId('6540a1' + '0'.repeat(16) + n);        // IDs 6540a1...
  const b = (n) => ObjectId('65000000000000000000' + '00' + n);    // IDs 6500...

  dbp.usuarios.deleteMany({});
  dbp.organizaciones.deleteMany({});
  dbp.categorias.deleteMany({});
  dbp.incidencias.deleteMany({});

  // ---------- Organizaciones ----------
  dbp.organizaciones.insertMany([
    { _id: a('02'), nombre: 'Fundación Esperanza', cedulaJuridica: '3-006-123456', descripcion: 'Apoyo a familias en pobreza', provincia: 'San José', canton: 'Desamparados', direccion: '200 m norte de la iglesia', representante: { nombre: 'Carlos Mora', telefono: '+506 7000 1111' }, estadoVerificacion: 'verificada', fechaRegistro: new Date('2026-11-02T10:05:00Z') },
    { _id: a('0b'), nombre: 'Hogar Luz', cedulaJuridica: '3-006-654321', descripcion: 'Albergue para adultos mayores', provincia: 'Heredia', canton: 'Heredia', direccion: 'Frente al parque central', representante: { nombre: 'Rosa Jiménez', telefono: '+506 7000 2222' }, estadoVerificacion: 'verificada', fechaRegistro: new Date('2026-11-03T09:00:00Z') },
    { _id: b('04'), nombre: 'Albergue Esperanza Viva', cedulaJuridica: '3-006-777888', descripcion: 'Atención a familias en emergencia', provincia: 'Alajuela', canton: 'Alajuela', direccion: '100 m sur del hospital', representante: { nombre: 'Marta Solano', telefono: '+506 7000 3333' }, estadoVerificacion: 'verificada', fechaRegistro: new Date('2026-11-04T09:00:00Z') },
    { _id: b('07'), nombre: 'Comedor Nuevo Amanecer', cedulaJuridica: '3-006-999000', descripcion: 'Comedor comunitario', provincia: 'Cartago', canton: 'Cartago', direccion: 'Barrio Los Ángeles', representante: { nombre: 'Luis Quesada', telefono: '+506 7000 4444' }, estadoVerificacion: 'pendiente', fechaRegistro: new Date('2026-12-06T09:00:00Z') }
  ]);

  // ---------- Usuarios ----------
  // Contraseña de los usuarios de demostración: ver el grupo (administrador distinta al resto)
  dbp.usuarios.insertMany([
    { _id: b('09'), nombre: 'Administrador', correo: 'admin@donacionescr.com', passwordHash: hashAdmin, telefono: '+506 2222 0000', rol: 'administrador', organizacionId: null, estadoCuenta: 'activo', fechaRegistro: new Date('2026-11-01T08:00:00Z') },
    { _id: a('01'), nombre: 'María González', correo: 'maria@ejemplo.com', passwordHash: hashDemo, telefono: '+506 8888 0000', rol: 'donante', organizacionId: null, estadoCuenta: 'activo', fechaRegistro: new Date('2026-11-02T10:00:00Z') },
    { _id: a('03'), nombre: 'Lucía Vargas', correo: 'lucia@ejemplo.com', passwordHash: hashDemo, telefono: '+506 8888 0003', rol: 'donante', organizacionId: null, estadoCuenta: 'activo', fechaRegistro: new Date('2026-11-02T10:10:00Z') },
    { _id: b('01'), nombre: 'Pedro Salas', correo: 'pedro@ejemplo.com', passwordHash: hashDemo, telefono: '+506 8888 0001', rol: 'donante', organizacionId: null, estadoCuenta: 'activo', fechaRegistro: new Date('2026-11-02T10:20:00Z') },
    { _id: a('08'), nombre: 'Carlos Mora', correo: 'carlos@fundacionesperanza.org', passwordHash: hashDemo, telefono: '+506 7000 1111', rol: 'organizacion', organizacionId: a('02'), estadoCuenta: 'activo', fechaRegistro: new Date('2026-11-02T10:30:00Z') },
    { _id: a('02'), nombre: 'Andrea Solís', correo: 'andrea@fundacionesperanza.org', passwordHash: hashDemo, telefono: '+506 7000 1112', rol: 'organizacion', organizacionId: a('02'), estadoCuenta: 'activo', fechaRegistro: new Date('2026-11-02T10:40:00Z') },
    { _id: a('04'), nombre: 'Rosa Jiménez', correo: 'rosa@hogarluz.org', passwordHash: hashDemo, telefono: '+506 7000 2222', rol: 'organizacion', organizacionId: a('0b'), estadoCuenta: 'activo', fechaRegistro: new Date('2026-11-03T09:10:00Z') },
    { _id: b('06'), nombre: 'Marta Solano', correo: 'marta@albergueviva.org', passwordHash: hashDemo, telefono: '+506 7000 3333', rol: 'organizacion', organizacionId: b('04'), estadoCuenta: 'activo', fechaRegistro: new Date('2026-11-04T09:10:00Z') }
  ]);

  // ---------- Categorias ----------
  dbp.categorias.insertMany([
    { _id: b('01'), nombre: 'Electrónicos', descripcion: 'Computadoras, celulares y otros equipos', activa: true },
    { _id: b('02'), nombre: 'Ropa', descripcion: 'Ropa y calzado en buen estado', activa: true },
    { _id: b('03'), nombre: 'Muebles', descripcion: 'Camas, mesas, sillas y más', activa: true },
    { _id: b('05'), nombre: 'Alimentos no perecederos', descripcion: 'Productos enlatados y secos', activa: true },
    { _id: b('08'), nombre: 'Juguetes', descripcion: 'Juguetes y material didáctico', activa: true }
  ]);

  // ---------- Incidencias ----------
  dbp.incidencias.insertMany([
    { reportadoPorId: a('08'), donacionId: null, tipo: 'no_entrega', descripcion: 'El donante no llegó a la entrega acordada', estado: 'abierta', respuestaAdmin: null, atendidaPorId: null, fechaReporte: new Date('2026-12-04T10:00:00Z'), fechaResolucion: null },
    { reportadoPorId: a('01'), donacionId: null, tipo: 'datos_falsos', descripcion: 'La organización indicó datos que no coinciden', estado: 'resuelta', respuestaAdmin: 'Se verificó con la organización y se corrigieron los datos', atendidaPorId: b('09'), fechaReporte: new Date('2026-12-02T09:00:00Z'), fechaResolucion: new Date('2026-12-03T15:00:00Z') }
  ]);

  // Indices unicos (los mismos que declaran los modelos de Mongoose)
  dbp.usuarios.createIndex({ correo: 1 }, { unique: true });
  dbp.organizaciones.createIndex({ cedulaJuridica: 1 }, { unique: true });
  dbp.categorias.createIndex({ nombre: 1 }, { unique: true });

  print('Seed de acceso y administración cargado en donaciones_cr');
}