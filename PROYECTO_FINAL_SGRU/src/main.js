import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { instalarEventosGlobales } from './utils/navegacion'
import './assets/base.css'
import './assets/almacenamiento.css'
import './assets/admin.scss'
import './assets/residente.scss'

// Migración: eliminar datos demo si aún están en localStorage
;(function limpiarDatosDemo() {
  try {
    const raw = localStorage.getItem('sgruSolicitudes')
    if (!raw) return
    const lista = JSON.parse(raw)
    // Si alguna solicitud no tiene 'correo' (campo que agregamos con enviarSolicitud),
    // son los datos demo viejos — los borramos para que el sistema arranque limpio.
    const tieneDemoData = Array.isArray(lista) && lista.some(s => !s.correo)
    if (tieneDemoData) {
      localStorage.removeItem('sgruSolicitudes')
      localStorage.removeItem('sgruSolicitudSeleccionada')
      localStorage.removeItem('sgruEstadoResidente')
      localStorage.removeItem('sgruPerfil_residente')
    }
  } catch { /* noop */ }
})()

createApp(App).use(router).mount('#app')
instalarEventosGlobales()

