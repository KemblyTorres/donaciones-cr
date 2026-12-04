# Donaciones CR

Plataforma web para gestionar donaciones de bienes de primera necesidad y artículos reutilizables destinados a comunidades vulnerables en Costa Rica, con MongoDB como base de datos.

Proyecto final del curso SC-609 Base de Datos NoSQL, Universidad Fidélitas. Grupo 6.

## Equipo y módulos

| Integrante | Módulo | Colecciones |
| Gabriel Sundell | Acceso y administración | usuarios, organizaciones, categorias, incidencias |
| Génesis Espinoza Zúñiga | Donaciones y campañas | donaciones, campanas |
| Joshua Sanchez Vargas | Solicitudes y entregas | solicitudes, familias_beneficiarias, historial_estados |
| Kembly Torres Ureña | Comunicación, valoraciones y reportes | notificaciones, mensajes, valoraciones |

## Estructura del repositorio

backend/              Código del servidor
frontend/             Pantallas de la aplicación
database/validators/  Validators $jsonSchema de cada colección
database/seeds/       Datos de prueba de cada módulo
docs/                 Documento IEEE y diapositivas
docs/capturas/        Capturas para los Anexos

## Base de datos

Base de datos `donaciones_cr`, con 12 colecciones: usuarios, organizaciones, familias_beneficiarias, categorias, donaciones, solicitudes, historial_estados, notificaciones, incidencias, campanas, mensajes y valoraciones.

## Flujo de trabajo con Git

- No se trabaja directamente sobre `main`.
- Cada módulo tiene su propia rama: `modulo-acceso-admin`, `modulo-donaciones`, `modulo-solicitudes` y `modulo-comunicacion`.
- Commits pequeños y frecuentes, con mensajes claros en español.
- Los cambios entran a `main` por pull request, revisado por otro integrante.
- Las credenciales y cadenas de conexión van en un archivo `.env` que nunca se sube. Se sube `.env.example` sin valores reales.

## Cómo ejecutar

Pendiente: se completa cuando el grupo defina las tecnologías.