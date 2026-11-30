<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { leerIncidencias, guardarIncidencias } from '@/utils/almacenamiento'

const ESTADOS = ['Pendiente', 'En proceso', 'Resuelto']
const incidencias = ref(leerIncidencias().map((item) => ({
  ...item,
  estado: item.estado === 'Abierta' ? 'Pendiente' : (item.estado || 'Pendiente')
})))
const estadoFiltro = ref('')
const recargar = () => {
  incidencias.value = leerIncidencias().map((item) => ({ ...item, estado: item.estado === 'Abierta' ? 'Pendiente' : (item.estado || 'Pendiente') }))
}
onMounted(() => window.addEventListener('storage', recargar))
onUnmounted(() => window.removeEventListener('storage', recargar))
const incidenciasFiltradas = computed(() => estadoFiltro.value
  ? incidencias.value.filter((item) => item.estado === estadoFiltro.value)
  : incidencias.value)

function fechaLegible(fecha) {
  if (!fecha) return '—'
  const fechaObj = new Date(fecha)
  if (Number.isNaN(fechaObj.getTime())) return fecha
  return fechaObj.toLocaleString('es-EC', { dateStyle: 'short', timeStyle: 'short' })
}

function actualizarEstado(codigo, nuevoEstado) {
  const actualizadas = incidencias.value.map((item) =>
    item.codigo === codigo ? { ...item, estado: nuevoEstado, actualizado: new Date().toISOString() } : item
  )
  if (!guardarIncidencias(actualizadas)) {
    alert('No se pudo actualizar el ticket. Comprueba que hayas iniciado sesión como administrador.')
    return
  }
  incidencias.value = actualizadas
}
</script>

<template>
  <div class="vista vista-tickets-mantenimiento rol-admin">
    <main class="panel">
      <a href="#/admin/inicio" class="enlace-panel">&larr; Volver al panel</a>
      <div class="cabecera">
        <div>
          <h1>Tickets de mantenimiento</h1>
          <p class="subtitulo">Servicios Generales · {{ incidencias.length }} reporte(s)</p>
        </div>
        <select id="filtroEstado" aria-label="Filtrar por estado" v-model="estadoFiltro">
          <option value="">Todos los estados</option>
          <option v-for="item in ESTADOS" :key="item" :value="item">{{ item }}</option>
        </select>
      </div>

      <div class="contenedor-tabla">
        <table v-if="incidenciasFiltradas.length">
          <thead>
            <tr><th>Habitación</th><th>Residente</th><th>Tipo</th><th>Urgencia</th><th>Estado</th><th>Reportado</th><th>Acción</th></tr>
          </thead>
          <tbody>
            <tr v-for="ticket in incidenciasFiltradas" :key="ticket.codigo">
              <td class="habitacion">{{ ticket.habitacion || 'Sin especificar' }}</td>
              <td>{{ ticket.correo || 'Residente' }}</td>
              <td><strong>{{ ticket.tipo }}</strong><small class="descripcion">{{ ticket.descripcion }}</small></td>
              <td><span class="insignia" :class="String(ticket.urgencia || '').toLowerCase()">{{ ticket.urgencia || '—' }}</span></td>
              <td><span class="estado" :class="ticket.estado.toLowerCase().replaceAll(' ', '-')">{{ ticket.estado }}</span></td>
              <td class="fecha">{{ fechaLegible(ticket.fecha) }}</td>
              <td>
                <select class="selector-estado" :aria-label="`Cambiar estado del ticket ${ticket.codigo}`" :value="ticket.estado" @change="actualizarEstado(ticket.codigo, $event.target.value)">
                  <option v-for="item in ESTADOS" :key="item" :value="item">{{ item }}</option>
                </select>
              </td>
            </tr>
          </tbody>
        </table>
        <div v-else class="vacia">
          {{ estadoFiltro ? 'No hay tickets con ese estado.' : 'Todavía no hay incidencias reportadas por los residentes.' }}
        </div>
      </div>
    </main>
  </div>
</template>

<style lang="scss">
.vista-tickets-mantenimiento {
  --azul-oscuro: #26285a; --borde: #e2e2ea; --gris: #6b6b7b;
  font-family: 'Inter', Arial, sans-serif; color: var(--azul-oscuro); background: #f4f5fa; padding: 24px 16px;
  .panel { max-width: 1200px; margin: 0 auto; background: #fff; border: 1px solid var(--borde); border-radius: 16px; padding: 32px; }
  .cabecera { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; }
  .cabecera h1 { font-size: 28px; font-weight: 700; }
  .subtitulo { font-size: 13px; color: var(--gris); margin-top: 12px; }
  select { padding: 12px; border: 1px solid #c9c9e0; border-radius: 8px; font: inherit; font-size: 13px; color: var(--azul-oscuro); background: #fff; }
  .contenedor-tabla { margin-top: 28px; overflow-x: auto; }
  table { width: 100%; min-width: 900px; border-collapse: collapse; font-size: 13px; }
  th { background: #f4f4f8; text-align: left; font-size: 12px; font-weight: 600; color: var(--gris); padding: 16px; }
  th:first-child { border-radius: 8px 0 0 8px; } th:last-child { border-radius: 0 8px 8px 0; }
  td { padding: 16px; border-bottom: 1px solid var(--borde); vertical-align: middle; }
  .habitacion { font-weight: 700; white-space: nowrap; } .fecha { color: var(--gris); white-space: nowrap; }
  .descripcion { display: block; max-width: 240px; margin-top: 5px; color: var(--gris); line-height: 1.4; }
  .insignia, .estado { display: inline-block; font-size: 11px; font-weight: 700; padding: 6px 10px; border-radius: 6px; white-space: nowrap; }
  .alta { background: #fbe5e9; color: #a52d49; } .media { background: #fff0d6; color: #8a5a00; } .baja { background: #e2f1e6; color: #1e7a46; }
  .estado.pendiente { background: #fff0d6; color: #8a5a00; } .estado.en-proceso { background: #e7edff; color: #3556a8; } .estado.resuelto { background: #e2f1e6; color: #1e7a46; }
  .selector-estado { min-width: 125px; padding: 9px; } .vacia { text-align: center; color: var(--gris); padding: 42px 16px; background: #fafafd; border-radius: 10px; }
  @media (max-width: 600px) { .panel { padding: 20px 16px; } .cabecera { flex-direction: column; } .cabecera h1 { font-size: 22px; } }
}
</style>
