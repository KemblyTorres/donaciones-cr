# Plataforma Web de Donación de Bienes — donaciones_cr

Proyecto final del curso **SC-609 Base de Datos NoSQL** (Universidad Fidélitas), Grupo 6.

Plataforma web que conecta a personas y organizaciones que quieren donar bienes con familias beneficiarias en Costa Rica. La información se almacena en **MongoDB** (base de datos `donaciones_cr`, 12 colecciones).

## Equipo y módulos

| Integrante | Módulo | Colecciones | Rama |
| Gabriel | Acceso y administración | usuarios, organizaciones, categorias, incidencias | `modulo-acceso-admin` |
| Génesis | Donaciones y campañas | donaciones, campanas | `modulo-donaciones` |
| Joshua | Solicitudes y entregas | solicitudes, familias_beneficiarias, historial_estados | `modulo-solicitudes` |
| Kembly | Comunicación, valoraciones y reportes | notificaciones, mensajes, valoraciones | `modulo-comunicacion` |

## Tecnologías

- **Base de datos:** MongoDB
- **Backend:** Node.js, Express y Mongoose
- **Frontend:** HTML, CSS y JavaScript con Bootstrap (consume la API con `fetch`)

## Estructura del repositorio

```
donaciones-cr/
├── backend/              API (Node.js + Express + Mongoose)
├── frontend/             Pantallas (HTML, CSS, JavaScript, Bootstrap)
├── database/
│   ├── validators/       Validadores $jsonSchema de cada colección
│   └── seeds/            Datos de prueba
├── docs/
│   └── capturas/         Capturas para el documento IEEE
├── .env.example          Plantilla de variables de entorno
└── README.md
```

## Base de datos

- Nombre: `donaciones_cr`
- Los validadores `$jsonSchema` se guardan en `database/validators/` y se aplican en MongoDB.
- Los datos de prueba están en `database/seeds/`.

## Cómo ejecutar

### Requisitos

- Node.js (versión LTS)
- MongoDB en ejecución (local) y MongoDB Compass
- Git

### Pasos

1. Clonar el repositorio:
   ```
   git clone https://github.com/KemblyTorres/donaciones-cr.git
   cd donaciones-cr
   ```
2. Crear el archivo de variables de entorno copiando la plantilla:
   ```
   copy .env.example backend\.env
   ```
   Luego abrir `backend\.env` y poner las credenciales reales de MongoDB. **Este archivo nunca se sube a GitHub.**
3. Instalar dependencias del backend:
   ```
   cd backend
   npm install
   ```
4. Iniciar el servidor:
   ```
   npm run dev
   ```
   El servidor corre en `http://localhost:5000`.
5. Abrir el frontend desde la carpeta `frontend/` (o desde la ruta que sirva el backend).

## Flujo de trabajo con Git

- Cada integrante trabaja **solo en la rama de su módulo**.
- No se hacen cambios directos en `main`.
- Los cambios llegan a `main` mediante **Pull Request**, revisado por al menos otro integrante.
- Commits pequeños y frecuentes, con mensajes claros (por ejemplo: `Agrega login con bcrypt`).
- Antes de empezar a trabajar: `git pull` de `main` y de la propia rama.
- Nunca subir `.env`, contraseñas ni `node_modules/`.