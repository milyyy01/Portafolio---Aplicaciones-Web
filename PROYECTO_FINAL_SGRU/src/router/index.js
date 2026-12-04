import { createRouter, createWebHashHistory } from 'vue-router'
import { leerSesion } from '@/utils/utilidades'
import { leerEstadoResidente } from '@/utils/datos'

const rutas = [
  { path: '/', redirect: '/inicio' },
  { path: '/inicio', component: () => import('../views/residente/InicioWeb.vue'), meta: { title: 'SGRU - Sistema de Gestión de Residencia Universitaria' } },
  { path: '/login', component: () => import('../views/residente/Login.vue'), meta: { title: 'SGRU - Iniciar sesión' } },

  // ── Residente ────────────────────────────────────────────────────────
  // Accesibles siempre (cualquier estado)
  { path: '/residente/bienvenida', component: () => import('../views/residente/Bienvenida.vue'), meta: { title: 'SGRU - Bienvenida', rol: 'residente' } },
  { path: '/residente/inicio',     component: () => import('../views/residente/InicioResidente.vue'), meta: { title: 'SGRU - Inicio del estudiante', rol: 'residente' } },
  { path: '/residente/solicitud',     component: () => import('../views/residente/SolicitudCupo.vue'), meta: { title: 'SGRU - Solicitud de cupo', rol: 'residente' } },
  { path: '/residente/ver-solicitud', component: () => import('../views/residente/VerSolicitud.vue'),  meta: { title: 'SGRU - Mi solicitud', rol: 'residente' } },
  { path: '/residente/perfil',     component: () => import('../views/residente/Perfil.vue'), meta: { title: 'SGRU - Mi perfil', rol: 'residente' } },

  // Solo si estado === 'aprobado' | 'activo'
  { path: '/residente/compromiso', component: () => import('../views/residente/Compromiso.vue'), meta: { title: 'SGRU - Documento de compromiso', rol: 'residente', estadoMin: 'aprobado' } },

  // Solo si estado === 'activo'
  { path: '/residente/incidencias',    component: () => import('../views/residente/Incidencia.vue'), meta: { title: 'SGRU - Reportar incidencia', rol: 'residente', estadoMin: 'activo' } },
  { path: '/residente/notificaciones', component: () => import('../views/residente/Notificaciones.vue'), meta: { title: 'SGRU - Notificaciones', rol: 'residente', estadoMin: 'activo' } },
  { path: '/residente/residencia',     component: () => import('../views/residente/Residencia.vue'), meta: { title: 'SGRU - Mi residencia', rol: 'residente', estadoMin: 'activo' } },

  // ── Administrador ─────────────────────────────────────────────────────
  { path: '/admin/inicio',              component: () => import('../views/administrador/InicioAdmin.vue'), meta: { title: 'SGRU - Inicio del administrador', rol: 'administrador' } },
  { path: '/admin/solicitudes',         component: () => import('../views/administrador/ListaSolicitudes.vue'), meta: { title: 'SGRU - Solicitudes de cupo', rol: 'administrador' } },
  { path: '/admin/solicitudes/detalle', component: () => import('../views/administrador/DetalleSolicitud.vue'), meta: { title: 'SGRU - Detalle de solicitud de cupo', rol: 'administrador' } },
  { path: '/admin/usuarios',            component: () => import('../views/administrador/Usuarios.vue'), meta: { title: 'SGRU - Usuarios registrados', rol: 'administrador' } },
  { path: '/admin/habitaciones',        component: () => import('../views/administrador/Habitaciones.vue'), meta: { title: 'SGRU - Habitaciones', rol: 'administrador' } },
  { path: '/admin/tickets',             component: () => import('../views/administrador/Tickets.vue'), meta: { title: 'SGRU - Tickets de mantenimiento', rol: 'administrador' } },
  { path: '/admin/reportes',            component: () => import('../views/administrador/Reportes.vue'), meta: { title: 'SGRU - Reportes institucionales', rol: 'administrador' } },
  { path: '/admin/perfil',              component: () => import('../views/administrador/PerfilAdmin.vue'), meta: { title: 'SGRU - Mi perfil', rol: 'administrador' } },

  { path: '/:resto(.*)*', redirect: '/inicio' }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes: rutas,
  scrollBehavior: () => ({ top: 0 })
})

// Orden de estados para comparar jerarquía
const ORDEN_ESTADO = { pendiente: 0, aprobado: 1, activo: 2 }

router.beforeEach((to) => {
  const { rol, estadoMin } = to.meta

  // Si la ruta no requiere rol, dejar pasar
  if (!rol) return true

  // Verificar sesión activa con el rol correcto
  const sesion = leerSesion()
  if (!sesion || sesion.rol !== rol) return '/login'

  // Para residentes: verificar que el estado sea suficiente
  if (rol === 'residente' && estadoMin) {
    const estadoActual   = leerEstadoResidente()
    const nivelActual    = ORDEN_ESTADO[estadoActual]  ?? 0
    const nivelRequerido = ORDEN_ESTADO[estadoMin]     ?? 0

    if (nivelActual < nivelRequerido) {
      // Redirigir al inicio con el estado actual (mostrará la vista correcta)
      return '/residente/inicio'
    }
  }

  return true
})

router.afterEach((to) => { if (to.meta.title) document.title = to.meta.title })

export default router
