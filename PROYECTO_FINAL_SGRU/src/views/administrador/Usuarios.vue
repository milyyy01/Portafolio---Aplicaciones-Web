<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { leerUsuarios } from '@/utils/utilidades'
import { leerSolicitudes, leerEstadoDe } from '@/utils/datos'
import { leerIncidencias } from '@/utils/almacenamiento'

const ETIQUETA_ESTADO = { 'sin-ficha': 'Sin solicitud', pendiente: 'Pendiente', aprobado: 'Aprobado', activo: 'Activo' }

const usuarios = ref([])
const busqueda = ref('')
const abierto = ref('')

function cargar() {
  const solicitudes = leerSolicitudes()
  const incidencias = leerIncidencias()
  usuarios.value = leerUsuarios().map((u) => {
    const correo = u.correo.toLowerCase()
    return {
      ...u,
      solicitud: [...solicitudes].reverse().find((s) => s.correo?.toLowerCase() === correo) ?? null,
      incidencias: incidencias.filter((i) => String(i.correo || '').toLowerCase() === correo),
      estado: u.rol === 'administrador' ? 'Administrador' : (ETIQUETA_ESTADO[leerEstadoDe(correo)] ?? 'Sin solicitud')
    }
  })
}
cargar()
onMounted(() => window.addEventListener('storage', cargar))
onUnmounted(() => window.removeEventListener('storage', cargar))

const filtrados = computed(() => {
  const q = busqueda.value.trim().toLowerCase()
  return q ? usuarios.value.filter((u) => `${u.nombre} ${u.correo}`.toLowerCase().includes(q)) : usuarios.value
})

function fechaLegible(fecha) {
  if (!fecha) return '—'
  const f = new Date(fecha)
  return Number.isNaN(f.getTime()) ? fecha : f.toLocaleString('es-EC', { dateStyle: 'short', timeStyle: 'short' })
}
function alternar(correo) { abierto.value = abierto.value === correo ? '' : correo }
</script>

<template>
  <div class="vista vista-usuarios-admin rol-admin">
    <main class="panel">
      <a href="#/admin/inicio" class="enlace-panel">&larr; Volver al panel</a>
      <div class="cabecera">
        <div>
          <h1>Usuarios registrados</h1>
          <p class="subtitulo">{{ usuarios.length }} cuenta(s) · solicitudes e incidencias por usuario</p>
        </div>
        <input id="busquedaUsuario" type="search" v-model="busqueda" placeholder="Buscar por nombre o correo" aria-label="Buscar usuario">
      </div>

      <div class="contenedor-tabla">
        <table v-if="filtrados.length">
          <thead>
            <tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Registro</th><th>Trámite</th><th>Incidencias</th><th></th></tr>
          </thead>
          <tbody>
            <template v-for="u in filtrados" :key="u.correo">
              <tr>
                <td><strong>{{ u.nombre }}</strong></td>
                <td>{{ u.correo }}</td>
                <td>{{ u.rol }}</td>
                <td class="fecha">{{ u.registrado ? fechaLegible(u.registrado) : 'Cuenta de demostración' }}</td>
                <td><span class="estado">{{ u.estado }}</span></td>
                <td>{{ u.incidencias.length }}</td>
                <td><button v-if="u.rol !== 'administrador'" type="button" class="detalle" @click="alternar(u.correo)">{{ abierto === u.correo ? 'Ocultar' : 'Ver detalle' }}</button></td>
              </tr>
              <tr v-if="abierto === u.correo" class="fila-detalle">
                <td colspan="7">
                  <p><strong>Solicitud de cupo:</strong>
                    <template v-if="u.solicitud">{{ u.solicitud.estado }} · {{ u.solicitud.carrera }} · {{ u.solicitud.sede }} · prioridad {{ u.solicitud.prioridad }} · enviada {{ u.solicitud.fecha }}</template>
                    <template v-else>aún no ha enviado una solicitud.</template>
                  </p>
                  <p><strong>Incidencias:</strong> <template v-if="!u.incidencias.length">ninguna reportada.</template></p>
                  <ul v-if="u.incidencias.length">
                    <li v-for="i in u.incidencias" :key="i.codigo">{{ i.tipo }} · hab. {{ i.habitacion || '—' }} · urgencia {{ i.urgencia || '—' }} · {{ i.estado || 'Pendiente' }} · {{ fechaLegible(i.fecha) }}<br><small>{{ i.descripcion }}</small></li>
                  </ul>
                </td>
              </tr>
            </template>
          </tbody>
        </table>
        <div v-else class="vacia">No hay usuarios que coincidan con la búsqueda.</div>
      </div>
    </main>
  </div>
</template>

<style lang="scss">
.vista-usuarios-admin {
  --azul-oscuro: #26285a; --borde: #e2e2ea; --gris: #6b6b7b;
  font-family: 'Inter', Arial, sans-serif; color: var(--azul-oscuro); background: #f4f5fa; padding: 24px 16px;
  .panel { max-width: 1200px; margin: 0 auto; background: #fff; border: 1px solid var(--borde); border-radius: 16px; padding: 32px; }
  .cabecera { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; }
  .cabecera h1 { font-size: 28px; font-weight: 700; }
  .subtitulo { font-size: 13px; color: var(--gris); margin-top: 12px; }
  input[type="search"] { padding: 12px; border: 1px solid #c9c9e0; border-radius: 8px; font: inherit; font-size: 13px; min-width: 240px; }
  .contenedor-tabla { margin-top: 28px; overflow-x: auto; }
  table { width: 100%; min-width: 900px; border-collapse: collapse; font-size: 13px; }
  th { background: #f4f4f8; text-align: left; font-size: 12px; font-weight: 600; color: var(--gris); padding: 16px; }
  td { padding: 16px; border-bottom: 1px solid var(--borde); vertical-align: middle; }
  .fecha { color: var(--gris); white-space: nowrap; }
  .estado { display: inline-block; font-size: 11px; font-weight: 700; padding: 6px 10px; border-radius: 6px; background: #e7edff; color: #3556a8; white-space: nowrap; }
  .detalle { background: #fff; border: 1px solid #c9c9e0; border-radius: 6px; padding: 8px 12px; font-size: 12px; cursor: pointer; color: var(--azul-oscuro); }
  .fila-detalle td { background: #fafafd; line-height: 1.6; }
  .fila-detalle ul { margin: 6px 0 0 18px; }
  .fila-detalle small { color: var(--gris); }
  .vacia { text-align: center; color: var(--gris); padding: 42px 16px; background: #fafafd; border-radius: 10px; }
  @media (max-width: 600px) { .panel { padding: 20px 16px; } .cabecera { flex-direction: column; } .cabecera h1 { font-size: 22px; } }
}
</style>
