<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { leerPerfilAdmin, leerSolicitudes, leerHabitacionesBloque, seleccionarSolicitud } from '@/utils/datos'
import { leerIncidencias } from '@/utils/almacenamiento'
import { irA } from '@/utils/navegacion'

const perfil = leerPerfilAdmin()

// Tickets reales reportados por los residentes.
const incidencias = ref(leerIncidencias())
const ticketsAbiertos = computed(() => incidencias.value.filter(t => t.estado !== 'Resuelto'))
const ticketsUrgentes = computed(() => ticketsAbiertos.value
  .filter(t => String(t.urgencia || '').toLowerCase() === 'alta')
  .sort((a, b) => new Date(b.fecha || 0) - new Date(a.fecha || 0))
  .slice(0, 3))
function recargarIncidencias() { incidencias.value = leerIncidencias() }
onMounted(() => window.addEventListener('storage', recargarIncidencias))
onUnmounted(() => window.removeEventListener('storage', recargarIncidencias))
function tiempoDesde(fecha) {
  if (!fecha) return 'Fecha no disponible'
  const minutos = Math.max(0, Math.floor((Date.now() - new Date(fecha).getTime()) / 60000))
  if (minutos < 60) return `Hace ${minutos} min`
  const horas = Math.floor(minutos / 60)
  if (horas < 24) return `Hace ${horas} h`
  return `Hace ${Math.floor(horas / 24)} días`
}

// Solicitudes desde localStorage
const todasSolicitudes = leerSolicitudes()
const solicitudesRecientes = [...todasSolicitudes].reverse().slice(0, 4)

// Indicadores dinámicos
const pendientes = todasSolicitudes.filter(s => s.estado === 'Pendiente').length

const BLOQUES = ['Bloque A', 'Bloque B', 'Bloque C']
const CAPACIDAD_TOTAL = BLOQUES.reduce((sum, b) => sum + leerHabitacionesBloque(b).length * 2, 0)
const ocupados = BLOQUES.reduce((sum, b) => {
  return sum + leerHabitacionesBloque(b).reduce((s, h) => s + h.ocupantes, 0)
}, 0)
const libres = CAPACIDAD_TOTAL - ocupados
const pctOcupacion = CAPACIDAD_TOTAL > 0 ? Math.round((ocupados / CAPACIDAD_TOTAL) * 100) : 0

function verDetalle(id) {
  seleccionarSolicitud(id)
  irA('/admin/solicitudes/detalle')
}
</script>

<template>
  <div class="vista vista-pantalla-inicio rol-admin">
  <header class="barra-superior">
      <div class="marca">
        <div class="logo"><svg class="logo-icono" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="20" cy="16" r="6" fill="currentColor"/><path d="M8 32c2-7 8-9 12-9s10 2 12 9" fill="currentColor"/></svg><span class="logo-texto">Uleam</span></div>
        <div class="marca-sgru">
          <strong>SGRU · Bienestar estudiantil</strong>
          <span>Universidad Laica Eloy Alfaro de Manabí</span>
        </div>
      </div>
      <div class="acciones">
        <button type="button" class="usuario" @click="irA('/admin/perfil')">
          <span class="avatar-usuario">{{ perfil.iniciales }}</span>
          <span class="usuario-datos"><strong>{{ perfil.nombre }}</strong><small>{{ perfil.cargo }}</small></span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
        </button>
        <button type="button" class="boton-gestion" data-cerrar-sesion title="Cerrar sesión" aria-label="Cerrar sesión">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/></svg>
          <span class="texto-boton">Cerrar sesión</span>
        </button>
      </div>
    </header>

    <nav class="pestanas" aria-label="Navegación principal">
      <div class="lista-pestanas">
        <a href="#/admin/inicio" class="pestana activa">Inicio</a>
        <a href="#/admin/solicitudes" class="pestana">Solicitudes</a>
        <a href="#/admin/habitaciones" class="pestana">Habitaciones</a>
        <a href="#/admin/usuarios" class="pestana">Usuarios</a>
        <a href="#/admin/tickets" class="pestana">Tickets</a>
        <a href="#/admin/reportes" class="pestana">Reportes</a>
      </div>
      <span class="area">Residencia Manta · 2026-2</span>
    </nav>

    <main class="contenido">
      <div class="cabecera-pagina">
        <div>
          <h1>Panel de Bienestar Estudiantil</h1>
          <p class="subtitulo">Resumen de la residencia universitaria · Período 2026-2</p>
        </div>
        <span class="fecha-chip">13 oct 2026</span>
      </div>

      <section class="indicadores">
        <article>
          <div><p>Solicitudes pendientes</p><strong>{{ pendientes }}</strong><small>Por evaluar en este período</small></div>
          <span class="icono"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h6"/></svg></span>
        </article>
        <article>
          <div><p>Cupos libres</p><strong>{{ libres }}</strong><small>Disponibles en Residencia Manta</small></div>
          <span class="icono"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18v-7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v7M3 15h18M7 9V6h10v3"/></svg></span>
        </article>
        <article>
          <div><p>Tickets abiertos</p><strong>{{ ticketsAbiertos.length }}</strong><small>{{ incidencias.filter(t => t.estado !== 'Resuelto' && String(t.urgencia || '').toLowerCase() === 'alta').length }} requieren atención urgente</small></div>
          <span class="icono"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18v3h3l6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/></svg></span>
        </article>
        <article>
          <div><p>Ocupación %</p><strong>85 %</strong><small>102 de 120 cupos ocupados</small></div>
          <span class="icono"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M10 21v-4h4v4"/></svg></span>
        </article>
      </section>

      <div class="paneles">
        <section class="panel">
          <div class="panel-cabecera">
            <h2>Solicitudes recientes</h2>
            <a href="#/admin/solicitudes" class="ver-todas">Ver todas &rarr;</a>
          </div>
          <p class="panel-subtitulo">Últimas solicitudes recibidas en la sede Manta.</p>
          <div class="contenedor-tabla">
            <table>
              <thead><tr><th>Estudiante</th><th>Prioridad</th><th>Estado</th><th>Envío</th></tr></thead>
              <tbody>
                <tr
                  v-for="s in solicitudesRecientes" :key="s.id"
                  style="cursor:pointer"
                  @click="verDetalle(s.id)"
                >
                  <td><div class="estudiante"><span class="avatar">{{ s.iniciales }}</span><strong>{{ s.nombre }}</strong></div></td>
                  <td><span :class="['insignia', s.prioridad.toLowerCase()]">{{ s.prioridad }}</span></td>
                  <td><span :class="['insignia', s.estado === 'Aprobada' ? 'aprobada' : s.estado === 'Rechazada' ? 'rechazada' : 'revision']">{{ s.estado }}</span></td>
                  <td class="fecha">{{ s.fecha }}</td>
                </tr>
                <tr v-if="solicitudesRecientes.length === 0">
                  <td colspan="4" style="text-align:center;color:#888;padding:20px">No hay solicitudes registradas aún.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section class="panel">
          <div class="panel-cabecera">
            <h2>Tickets urgentes</h2>
            <span class="contador">{{ ticketsUrgentes.length }}</span>
          </div>
          <p class="panel-subtitulo">Prioridad alta · Atención de mantenimiento</p>
          <ul class="tickets" v-if="ticketsUrgentes.length">
            <li v-for="ticket in ticketsUrgentes" :key="ticket.codigo">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18v3h3l6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/></svg>
              <div><strong>{{ ticket.habitacion || 'Habitación sin especificar' }}</strong><span>{{ ticket.tipo }}</span><small>#{{ ticket.codigo }} · {{ tiempoDesde(ticket.fecha) }}</small></div>
              <span class="insignia alta">Alta</span>
            </li>
          </ul>
          <p v-else class="sin-tickets">No hay tickets urgentes pendientes.</p>
        </section>
      </div>

      <section class="panel ocupacion">
        <div class="panel-cabecera">
          <h2>Ocupación de la residencia</h2>
          <span class="capacidad">Capacidad total: 120 cupos</span>
        </div>
        <div class="fila-sede"><strong>Manta</strong><span>{{ ocupados }} ocupados · {{ libres }} libres · {{ pctOcupacion }} %</span></div>
        <div class="barra" role="img" :aria-label="'Ocupación de Manta: ' + pctOcupacion + ' %'"><div class="relleno" :style="{ width: pctOcupacion + '%' }"></div></div>
      </section>

      <footer class="pie">
        <span>Datos de ejemplo · No representan cifras oficiales de la universidad.</span>
        <span>SGRU / ULEAM</span>
      </footer>
    </main>
  </div>
</template>

<style lang="scss">
.vista-pantalla-inicio {
& {
  --azul-oscuro: #26285a;
  --tarjeta: #efeff7;
  --borde: #e2e2ea;
  --gris: #6b6b7b;
  --fondo: #f4f5fa;
}

& {
  font-family: 'Inter', Arial, sans-serif;
  color: var(--azul-oscuro);
  background: var(--fondo);
}

a { color: inherit; text-decoration: none; }
svg { flex-shrink: 0; }

/* Encabezado */
.barra-superior {
  background: var(--azul-oscuro); color: #fff;
  display: flex; justify-content: space-between; align-items: center;
  padding: 16px 32px;
}

.logo { display: inline-flex; flex-direction: column; align-items: center; }
.logo-icono { width: 20px; height: 20px; }
.logo-texto { font-size: 20px; font-weight: 700; letter-spacing: -0.5px; line-height: 1; }
.marca-sgru { border-left: 1px solid rgba(255,255,255,.3); margin-left: 18px; padding-left: 18px; }
.marca-sgru strong { display: block; font-size: 16px; font-weight: 700; }
.marca-sgru span { display: block; font-size: 10px; margin-top: 5px; }

.usuario { display: flex; align-items: center; gap: 10px; background: none; border: 0; color: #fff; cursor: pointer; text-align: left; }
.avatar-usuario { width: 30px; height: 30px; border-radius: 50%; background: #dcdcf0; color: var(--azul-oscuro); font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center; }
.usuario-datos strong { display: block; font-size: 12px; }
.usuario-datos small { display: block; font-size: 10px; margin-top: 3px; }
.usuario > svg { width: 14px; height: 14px; }

/* Pestañas */
.pestanas { background: #fff; border-bottom: 1px solid var(--borde); display: flex; justify-content: space-between; align-items: center; padding: 0 32px; gap: 16px; }
.lista-pestanas { display: flex; gap: 8px; overflow-x: auto; min-width: 0; }
.pestana { font-size: 12px; font-weight: 500; padding: 16px 14px 13px; border-bottom: 2px solid transparent; white-space: nowrap; }
.pestana.activa { font-weight: 700; border-bottom-color: var(--azul-oscuro); }
.area { font-size: 10px; color: var(--gris); white-space: nowrap; }

/* Contenido */
.contenido { max-width: 1120px; margin: 0 auto; padding: 36px 32px 24px; }
.cabecera-pagina { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; }
.cabecera-pagina h1 { font-size: 28px; font-weight: 700; }
.subtitulo { font-size: 12px; color: var(--gris); margin-top: 10px; }
.fecha-chip { background: #e6e6ef; font-size: 11px; font-weight: 600; padding: 8px 12px; border-radius: 8px; white-space: nowrap; }

.indicadores { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; margin-top: 28px; }
.indicadores article { background: var(--tarjeta); border: 1px solid var(--borde); border-radius: 12px; padding: 18px; display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; }
.indicadores p { font-size: 12px; }
.indicadores strong { display: block; font-size: 30px; font-weight: 700; margin-top: 12px; }
.indicadores small { display: block; font-size: 10px; color: var(--gris); margin-top: 14px; }
.icono { width: 36px; height: 36px; background: #fff; border-radius: 8px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.icono svg { width: 18px; height: 18px; }

.paneles { display: grid; grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr); gap: 16px; margin-top: 16px; align-items: start; }
.panel { background: #fff; border: 1px solid var(--borde); border-radius: 12px; padding: 22px 22px 20px; }
.panel-cabecera { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
.panel-cabecera h2 { font-size: 18px; font-weight: 700; }
.panel-subtitulo { font-size: 11px; color: var(--gris); margin-top: 10px; }
.ver-todas { font-size: 11px; font-weight: 600; }
.contador { background: #fde7ea; color: #b3263e; font-size: 11px; font-weight: 700; padding: 6px 10px; border-radius: 6px; }

.contenedor-tabla { margin-top: 18px; overflow-x: auto; }
table { width: 100%; min-width: 460px; border-collapse: collapse; font-size: 12px; }
th { background: var(--tarjeta); text-align: left; font-size: 10px; font-weight: 600; color: var(--gris); padding: 12px 14px; }
td { padding: 12px 14px; border-bottom: 1px solid var(--borde); }
.estudiante { display: flex; align-items: center; gap: 12px; }
.avatar { width: 28px; height: 28px; border-radius: 50%; background: var(--tarjeta); font-size: 10px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
.fecha { color: var(--gris); font-size: 11px; }

.insignia { display: inline-block; font-size: 10px; font-weight: 700; padding: 6px 10px; border-radius: 6px; white-space: nowrap; }

.media, .revision { background: #fff0d6; color: #8a5a00; }
.baja, .aprobada { background: #e2f1e6; color: #1e7a46; }

.tickets { list-style: none; margin-top: 8px; }
.tickets li { display: flex; align-items: center; gap: 12px; padding: 16px 0; border-bottom: 1px solid var(--borde); }
.tickets li > svg { width: 18px; height: 18px; }
.tickets li div { flex: 1; }
.tickets strong { display: block; font-size: 13px; }
.tickets div span { display: block; font-size: 11px; color: var(--gris); margin-top: 5px; }
.tickets small { display: block; font-size: 10px; color: var(--gris); margin-top: 5px; }

.ocupacion { margin-top: 16px; }
.capacidad { font-size: 11px; color: var(--gris); }
.fila-sede { display: flex; justify-content: space-between; gap: 12px; font-size: 12px; margin-top: 14px; }
.barra { height: 10px; background: var(--tarjeta); border-radius: 5px; margin-top: 10px; overflow: hidden; }
.relleno { height: 100%; background: var(--azul-oscuro); border-radius: 5px; }

.pie { display: flex; justify-content: space-between; gap: 12px; font-size: 10px; color: var(--gris); margin-top: 20px; }

@media (max-width: 900px) {
  .barra-superior, .pestanas { padding-left: 16px; padding-right: 16px; }
  .contenido { padding: 24px 16px 20px; }
  .marca-sgru span { display: none; }
  .usuario-datos { display: none; }
  .area { display: none; }
  .cabecera-pagina h1 { font-size: 22px; }
  .indicadores { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .paneles { grid-template-columns: minmax(0, 1fr); }
  .pie { flex-direction: column; }
}
@media (max-width: 480px) {
  .indicadores { grid-template-columns: minmax(0, 1fr); }
}

}
</style>
