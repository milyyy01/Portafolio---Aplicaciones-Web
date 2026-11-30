import router from '@/router'
import { cerrarSesion } from './utilidades'

export function irA(ruta) { router.push(ruta) }

// Reemplaza a los antiguos data-destino, data-cerrar-sesion y href="#" de utilidades.js
export function instalarEventosGlobales() {
  document.addEventListener('click', (e) => {
    const destino = e.target.closest('[data-destino]')
    if (destino) { irA(destino.dataset.destino); return }
    if (e.target.closest('[data-cerrar-sesion]')) { cerrarSesion(); router.replace('/login'); return }
    if (e.target.closest('a[href="#"]')) { e.preventDefault() }
  })
}
