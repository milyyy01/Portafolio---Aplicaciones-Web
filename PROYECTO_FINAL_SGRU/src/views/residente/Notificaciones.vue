<script setup>
import ResidenteVolverLayout from '@/layouts/ResidenteVolverLayout.vue'
import { computed } from 'vue'
import { leerSolicitudResidente, leerEstadoResidente, comprobanteEstaFirmado } from '@/utils/datos'
import { leerIncidencias } from '@/utils/almacenamiento'
const solicitud = leerSolicitudResidente()
const estado = leerEstadoResidente()
const firmado = comprobanteEstaFirmado()
const incidencias = leerIncidencias()
const notificaciones = computed(() => {
  const items = []
  if (solicitud) {
    const clase = solicitud.estado === 'Aprobada' ? 'aprobada' : solicitud.estado === 'Rechazada' ? 'alerta' : 'neutra'
    items.push({ id: 'solicitud', clase, titulo: solicitud.estado === 'Aprobada' ? 'Solicitud aprobada' : solicitud.estado === 'Rechazada' ? 'Solicitud rechazada' : 'Solicitud en revisión', detalle: solicitud.estado === 'Rechazada' ? (solicitud.motivo || 'Revisa el motivo del rechazo.') : `Tu solicitud de residencia está: ${solicitud.estado.toLowerCase()}.`, fecha: solicitud.fecha || '' })
  }
  if (estado === 'activo') items.push({ id: 'habitacion', clase: 'aprobada', titulo: 'Habitación asignada', detalle: 'Tu asignación de residencia está activa.', fecha: '' })
  if (firmado) items.push({ id: 'compromiso', clase: 'neutra', titulo: 'Documento de compromiso firmado', detalle: 'Tu aceptación quedó guardada en tu cuenta.', fecha: '' })
  incidencias.forEach(i => items.push({ id: i.codigo, clase: i.estado === 'Resuelto' ? 'aprobada' : 'neutra', titulo: `Incidencia: ${i.tipo}`, detalle: `Habitación ${i.habitacion}: ${i.estado}. ${i.descripcion}`, fecha: i.fecha ? new Date(i.fecha).toLocaleDateString('es-EC') : '' }))
  return items.reverse()
})
</script>

<template>
  <ResidenteVolverLayout clase="vista-panel-notificaciones" titulo="Notificaciones">

      <main class="contenido">
        <article v-for="item in notificaciones" :key="item.id" :class="['notificacion', item.clase]">
          <div>
            <h2>{{ item.titulo }}</h2>
            <p>{{ item.detalle }}</p>
            <time v-if="item.fecha">{{ item.fecha }}</time>
          </div>
        </article>
        <p v-if="notificaciones.length === 0" class="vacio">No tienes notificaciones por el momento.</p>
      </main>
  </ResidenteVolverLayout>
</template>

<style lang="scss">
.vista-panel-notificaciones {
& {
  font-family: 'Inter', Arial, sans-serif;
  color: var(--azul-oscuro);
  background: #eceef3;
}

.pantalla {
  max-width: 480px;
  min-height: 100vh;
  margin: 0 auto;
  background: #fff;
}

/* Barra superior con flecha de regreso */
.barra-superior {
  background: var(--azul-oscuro);
  color: #fff;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 22px 20px;
}

.contenido { padding: 22px 20px 32px; }

.notificacion {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  border-radius: 8px;
  padding: 16px 14px;
}
.notificacion + .notificacion { margin-top: 12px; }
.notificacion svg { width: 18px; height: 18px; flex-shrink: 0; margin-top: 1px; }
.notificacion h2 { font-size: 13px; font-weight: 700; }
.notificacion p { font-size: 12px; color: #6b6b7b; margin-top: 8px; }
.notificacion time { display: block; font-size: 11px; color: #8a8a99; margin-top: 10px; }

.aprobada { background: #e4f3e8; border: 1px solid #c9e6d0; color: #1e7a46; }
.aprobada p, .aprobada time { color: #2f8a57; }

.neutra { background: #f4f4f8; }

.alerta { background: #fff3dc; border: 1px solid #f5e0b0; color: #8a5a00; }
.alerta p, .alerta time { color: #9a6a10; }

/* Vista de computadora */
@media (min-width: 900px) {
  & { background: #fff; }
  .pantalla { max-width: none; }
  .barra-superior { padding: 22px max(32px, calc((100% - 696px) / 2)); }
  .barra-superior h1 { font-size: 20px; }
  .contenido { max-width: 760px; margin: 0 auto; padding: 40px 32px 56px; }
  .notificacion { padding: 20px 18px; gap: 16px; }
  .notificacion svg { width: 22px; height: 22px; }
  .notificacion h2 { font-size: 15px; }
  .notificacion p { font-size: 13px; }
  .notificacion time { font-size: 12px; }
}

}
</style>
