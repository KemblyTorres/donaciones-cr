const API_URL = "http://localhost:5000/api";

const loginForm = document.getElementById("loginForm");
const mensaje = document.getElementById("mensaje");
const loginButton = document.getElementById("loginButton");

loginForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const correo = document.getElementById("correo").value;
  const password = document.getElementById("password").value;

  mensaje.textContent = "Iniciando sesión...";
  mensaje.style.color = "#167653";
  loginButton.disabled = true;

  try {
    const respuesta = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        correo: correo,
        password: password,
      }),
    });

    const datos = await respuesta.json();

    if (!respuesta.ok) {
      throw new Error(datos.mensaje || "No se pudo iniciar sesión");
    }

    localStorage.setItem("token", datos.usuario.token);

    const usuario = { ...datos.usuario };
    delete usuario.token;

    localStorage.setItem("usuario", JSON.stringify(usuario));

    mensaje.textContent = "¡Inicio de sesión exitoso!";
    mensaje.style.color = "green";

    if (datos.usuario.rol === "administrador") {
      window.location.href = "pages/admin.html";
    } else if (datos.usuario.rol === "donante") {
      mensaje.textContent =
        "Inicio exitoso. Próximamente tendrás tu panel de donante.";
    } else if (datos.usuario.rol === "organizacion") {
      mensaje.textContent =
        "Inicio exitoso. Próximamente tendrás tu panel de organización.";
    }
  } catch (error) {
    mensaje.textContent = error.message;
    mensaje.style.color = "red";
  } finally {
    loginButton.disabled = false;
  }
});
