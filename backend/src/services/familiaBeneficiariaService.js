const mongoose = require('mongoose');

const FamiliaBeneficiaria = require(
    '../models/familiaBeneficiaria'
);

// Validar el identificador de la organización.
function validarOrganizacion(organizacionId) {

    if (!mongoose.isObjectIdOrHexString(organizacionId)) {

        throw new Error('Identificador de organización inválido');
    }
}

class FamiliaBeneficiariaService {

    // Obtiene las familias de una organización.
    async obtenerTodas(organizacionId) {

        validarOrganizacion(organizacionId);

        return await FamiliaBeneficiaria.find({
            organizacionId: organizacionId
        }).sort({
            fechaRegistro: -1
        });
    }

    // Obtiene una familia por su identificador y organización.
    async obtenerPorId(id, organizacionId) {

        validarOrganizacion(organizacionId);

        return await FamiliaBeneficiaria.findOne({
            _id: id,
            organizacionId: organizacionId
        });
    }

    // Obtiene las familias de una organización.
    async obtenerPorOrganizacion(organizacionId) {

        validarOrganizacion(organizacionId);

        return await FamiliaBeneficiaria.find({
            organizacionId: organizacionId
        }).sort({
            fechaRegistro: -1
        });
    }

    // Obtiene las familias según su estado y organización.
    async obtenerPorEstado(estado, organizacionId) {

        validarOrganizacion(organizacionId);

        return await FamiliaBeneficiaria.find({
            estado: estado,
            organizacionId: organizacionId
        }).sort({
            fechaRegistro: -1
        });
    }

    // Obtiene las familias según su provincia y organización.
    async obtenerPorProvincia(provincia, organizacionId) {

        validarOrganizacion(organizacionId);

        return await FamiliaBeneficiaria.find({
            provincia: provincia,
            organizacionId: organizacionId
        }).sort({
            fechaRegistro: -1
        });
    }

    // Registra una nueva familia beneficiaria.
    async crear(datos) {

        validarOrganizacion(datos.organizacionId);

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

    // Actualiza una familia de la organización.
    async actualizar(id, datos, organizacionId) {

        validarOrganizacion(organizacionId);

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

        return await FamiliaBeneficiaria.findOneAndUpdate(
            {
                _id: id,
                organizacionId: organizacionId
            },
            {
                $set: cambios
            },
            {
                returnDocument: 'after',
                runValidators: true
            }
        );
    }

    // Desactiva una familia de la organización.
    async desactivar(id, organizacionId) {

        validarOrganizacion(organizacionId);

        return await FamiliaBeneficiaria.findOneAndUpdate(
            {
                _id: id,
                organizacionId: organizacionId
            },
            {
                $set: {
                    estado: 'inactiva'
                }
            },
            {
                returnDocument: 'after',
                runValidators: true
            }
        );
    }

    // Activa una familia de la organización.
    async activar(id, organizacionId) {

        validarOrganizacion(organizacionId);

        return await FamiliaBeneficiaria.findOneAndUpdate(
            {
                _id: id,
                organizacionId: organizacionId
            },
            {
                $set: {
                    estado: 'activa'
                }
            },
            {
                returnDocument: 'after',
                runValidators: true
            }
        );
    }
}

module.exports = new FamiliaBeneficiariaService();