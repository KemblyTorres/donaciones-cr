const FamiliaBeneficiaria = require('../models/familiaBeneficiaria');

// Servicio para gestionar las familias beneficiarias.
class FamiliaBeneficiariaService {

    // Obtiene todas las familias beneficiarias.
    async obtenerTodas() {
        return await FamiliaBeneficiaria.find()
            .sort({ fechaRegistro: -1 });
    }

    // Obtiene una familia por su identificador.
    async obtenerPorId(id) {
        return await FamiliaBeneficiaria.findById(id);
    }

    // Obtiene las familias de una organización.
    async obtenerPorOrganizacion(organizacionId) {
        return await FamiliaBeneficiaria.find({
            organizacionId: organizacionId
        });
    }

    // Obtiene las familias según su estado.
    async obtenerPorEstado(estado) {
        return await FamiliaBeneficiaria.find({
            estado: estado
        });
    }

    // Obtiene las familias de una provincia.
    async obtenerPorProvincia(provincia) {
        return await FamiliaBeneficiaria.find({
            provincia: provincia
        });
    }

    // Registra una nueva familia beneficiaria.
    async crear(datos) {
        const familia = new FamiliaBeneficiaria({
            organizacionId: datos.organizacionId,
            nombreResponsable: datos.nombreResponsable,
            identificacionResponsable: datos.identificacionResponsable,
            telefono: datos.telefono,
            provincia: datos.provincia,
            canton: datos.canton,
            cantidadIntegrantes: datos.cantidadIntegrantes,
            condicionVulnerabilidad: datos.condicionVulnerabilidad,
            estado: 'activa',
            fechaRegistro: new Date()
        });

        return await familia.save();
    }

    // Actualiza los datos permitidos de una familia.
    async actualizar(id, datos) {
        const camposPermitidos = [
            'nombreResponsable',
            'identificacionResponsable',
            'telefono',
            'provincia',
            'canton',
            'cantidadIntegrantes',
            'condicionVulnerabilidad'
        ];

        const cambios = {};

        camposPermitidos.forEach(campo => {
            if (datos[campo] !== undefined) {
                cambios[campo] = datos[campo];
            }
        });

        return await FamiliaBeneficiaria.findByIdAndUpdate(
            id,
            { $set: cambios },
            {
                returnDocument: 'after',
                runValidators: true
            }
        );
    }

    // Desactiva una familia beneficiaria.
    async desactivar(id) {
        return await FamiliaBeneficiaria.findByIdAndUpdate(
            id,
            { $set: { estado: 'inactiva' } },
            {
                returnDocument: 'after',
                runValidators: true
            }
        );
    }

    // Reactiva una familia beneficiaria.
    async activar(id) {
        return await FamiliaBeneficiaria.findByIdAndUpdate(
            id,
            { $set: { estado: 'activa' } },
            {
                returnDocument: 'after',
                runValidators: true
            }
        );
    }
}

// Exporta una instancia del servicio.
module.exports = new FamiliaBeneficiariaService();