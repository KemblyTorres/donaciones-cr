const API_URL = "http://localhost:5000/api";

const registroForm = document.getElementById("registroForm");
const donanteOption = document.getElementById("donanteOption");
const organizacionOption = document.getElementById("organizacionOption");
const camposOrganizacion = document.getElementById("camposOrganizacion");

const nombre = document.getElementById("nombre");
const correo = document.getElementById("correo");
const telefono = document.getElementById("telefono");
const password = document.getElementById("password");

const mensaje = document.getElementById("mensaje");
const registroButton = document.getElementById("registroButton");

let tipoRegistro = "donante";

function seleccionarTipo(tipo) {
    tipoRegistro = tipo;

    donanteOption.classList.toggle("active", tipo === "donante");
    organizacionOption.classList.toggle("active", tipo === "organizacion");

    camposOrganizacion.classList.toggle("hidden", tipo !== "organizacion");

    if (tipo === "organizacion") {
        nombre.previousElementSibling.textContent = "Nombre de la organización";

        nombre.placeholder = "Nombre de la organización";

        mensaje.textContent = "";
    } else {
        nombre.previousElementSibling.textContent = "Nombre completo";

        nombre.placeholder = "Tu nombre completo";

        mensaje.textContent = "";
    }

    document.getElementById("cedulaJuridica").required = tipo === "organizacion";

    document.getElementById("representante").required = tipo === "organizacion";

    document.getElementById("provincia").required = tipo === "organizacion";

    document.getElementById("canton").required = tipo === "organizacion";
}

donanteOption.addEventListener("click", function () {
    seleccionarTipo("donante");
});

organizacionOption.addEventListener("click", function () {
    seleccionarTipo("organizacion");
});


registroForm.addEventListener('submit', async function(event) {
    event.preventDefault();

    let datos;
    let endpoint;

    if (tipoRegistro === 'organizacion') {

        datos = {
            nombre: nombre.value.trim(),
            cedulaJuridica: document.getElementById('cedulaJuridica').value.trim(),
            representante: document.getElementById('representante').value.trim(),
            provincia: document.getElementById('provincia').value,
            canton: document.getElementById('canton').value.trim(),
            correo: correo.value.trim(),
            telefono: telefono.value.trim(),
            password: password.value
        };

        endpoint = '/registro-organizacion';

    } else {

        datos = {
            nombre: nombre.value.trim(),
            correo: correo.value.trim(),
            telefono: telefono.value.trim(),
            password: password.value,
            rol: 'donante'
        };

        endpoint = '/registro';
    }

    mensaje.textContent = 'Creando cuenta...';
    mensaje.style.color = '#167653';
    registroButton.disabled = true;

    try {
        const respuesta = await fetch(`${API_URL}${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(datos)
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(
                resultado.mensaje || 'No se pudo crear la cuenta'
            );
        }

        mensaje.textContent = tipoRegistro === 'organizacion'
            ? '¡Organización registrada! Tu solicitud está pendiente de verificación.'
            : '¡Cuenta creada correctamente! Ya podés iniciar sesión.';

        mensaje.style.color = 'green';

        registroForm.reset();

    } catch (error) {
        mensaje.textContent = error.message;
        mensaje.style.color = 'red';

    } finally {
        registroButton.disabled = false;
    }
});
