# SGRU con Vue 3 + Vite + Vue Router

## Cómo ejecutarlo
1. Instala Node.js (versión 20 o superior).
2. En esta carpeta: `npm install`
3. `npm run dev` y abre la dirección que muestra la terminal.
4. Para entregar: `npm run build` genera la carpeta `dist/`.

Para probar: usa una cuenta de demostración o crea la tuya con **Crear cuenta** en la pantalla de inicio de sesión.

## Estructura
- `src/views/residente` y `src/views/administrador`: una pantalla = un componente `.vue`
- `src/layouts/`: encabezados compartidos (`AdminLayout`, `ResidenteVolverLayout`)
- `src/router/index.js`: rutas y protección por rol
- `src/utils/`: sesión, validaciones y almacenamiento (LocalStorage, JSON/XML)
- `src/assets/`: CSS compartido

## Cómo está hecho
- Las 15 pantallas usan reactividad de Vue (`ref`, `reactive`, `computed`, `v-model`, `v-for`, `v-if`).
- Ya no hay `document.getElementById` para mostrar u ocultar elementos ni para leer campos.
- Solo `Habitaciones` y `Reportes` registran un listener global (Escape y evento `storage`), y lo quitan al salir.

## Prueba rápida
`npx vitest run` monta cada pantalla y prueba el flujo de incidencias, el paso 1 de la solicitud y el filtro de solicitudes.

## Crear cuenta y usuarios (administrador)

- En `/login`, el enlace **Crear cuenta** pide nombre, correo y contraseña (6+ caracteres, con confirmación). La cuenta se guarda en `localStorage` (clave `sgruUsuariosDemo`), se crea con rol residente e inicia sesión de inmediato.
- Al volver a entrar con ese correo y contraseña, la cuenta sigue existiendo.
- El administrador tiene la pestaña **Usuarios** (`/admin/usuarios`): lista todas las cuentas con su estado de trámite, su solicitud de cupo y sus incidencias. No muestra contraseñas.
- Las solicitudes siguen en **Solicitudes** y las incidencias en **Tickets**; los residentes nuevos pueden reportar incidencias cuando el administrador les apruebe la solicitud y les asigne habitación.

## Cuentas de demostración SGRU

El inicio de sesión valida correo y contraseña contra un conjunto local de cuentas de prueba. Credenciales:

| Rol | Correo | Contraseña |
|---|---|---|
| Residente 1 | emily.olmedo@uleam.edu.ec | demo123 |
| Residente 2 | estudiante2@uleam.edu.ec | demo123 |
| Residente 3 | estudiante3@uleam.edu.ec | demo123 |
| Administrador | admin@uleam.edu.ec | admin123 |

Los perfiles, estados, compromisos y habitaciones asignadas se asocian al correo de cada residente. Las solicitudes y las incidencias se conservan en colecciones compartidas para el panel administrativo; el residente solo consulta las que corresponden a su correo.

**Flujo sugerido de prueba:** iniciar sesión como estudiante 2, enviar una solicitud; cerrar sesión; entrar como administrador, aprobar la solicitud y asignar una habitación; volver a iniciar sesión como estudiante 2 y verificar su estado, habitación y compromiso. Repetir con estudiante 3 para comprobar que sus datos no se mezclan.

**Alcance:** esta modalidad utiliza `localStorage` y `sessionStorage` del navegador. Los cambios se comparten entre cuentas abiertas en el mismo navegador, pero no entre dispositivos o navegadores distintos. Las contraseñas son exclusivamente de prueba y no constituyen autenticación segura para producción.
