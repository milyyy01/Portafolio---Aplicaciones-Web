<script setup>
import AdminLayout from '@/layouts/AdminLayout.vue'
import { ref, computed } from 'vue'
import { irA } from '@/utils/navegacion'
import { leerSolicitudes, seleccionarSolicitud } from '@/utils/datos'

const solicitudes = ref(leerSolicitudes())
const sede = ref('')
const estado = ref('')

const filtradas = computed(() =>
  solicitudes.value.filter(s =>
    (!sede.value || s.sede === sede.value) &&
    (!estado.value || s.estado === estado.value))
)

const totalPendientes = computed(() => solicitudes.value.filter(s => s.estado === 'Pendiente').length)
const totalAprobadas  = computed(() => solicitudes.value.filter(s => s.estado === 'Aprobada').length)
const totalRechazadas = computed(() => solicitudes.value.filter(s => s.estado === 'Rechazada').length)
</script>

<template>
  <AdminLayout clase="vista-lista-solicitudes" pestana="Solicitudes de cupo">

    <main class="contenido">
      <div class="cabecera-pagina">
        <div>
          <a href="#/admin/inicio" class="enlace-panel">&larr; Volver al panel</a>
          <h1>Solicitudes de cupo</h1>
          <p class="periodo-texto">Período 2026-2 · Bienestar estudiantil</p>
        </div>
        <span class="etiqueta-chip">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/></svg>
          Período 2026-2
        </span>
      </div>

      <p class="titulo-totales">TOTALES GLOBALES</p>
      <section class="totales">
        <article class="total">
          <div><p>Pendientes</p><strong>{{ totalPendientes }}</strong></div>
          <span class="icono-total amarillo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l2 2"/></svg></span>
        </article>
        <article class="total">
          <div><p>Aprobadas</p><strong>{{ totalAprobadas }}</strong></div>
          <span class="icono-total verde"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/></svg></span>
        </article>
        <article class="total">
          <div><p>Rechazadas</p><strong>{{ totalRechazadas }}</strong></div>
          <span class="icono-total rosa"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M9.5 9.5l5 5M14.5 9.5l-5 5"/></svg></span>
        </article>
        <article class="total">
          <div><p>Cupos libres</p><strong>18</strong></div>
          <span class="icono-total lila"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 13l2-7h12l2 7v5H4zM4 13h5l1 2h4l1-2h5"/></svg></span>
        </article>
      </section>

      <section class="tarjeta-tabla">
        <div class="tabla-cabecera">
          <div>
            <h2>Solicitudes registradas</h2>
            <p>Consulta el estado de la solicitud.</p>
          </div>
          <div class="filtros">
            <label>Sede
              <select id="filtroSede" v-model="sede">
                <option value="">Todas las sedes</option>
                <option>Manta</option>
                <option>Chone</option>
                <option>El Carmen</option>
              </select>
            </label>
            <label>Estado
              <select id="filtroEstado" v-model="estado">
                <option value="">Todos los estados</option>
                <option>Pendiente</option>
                <option>Aprobada</option>
                <option>Rechazada</option>
              </select>
            </label>
          </div>
        </div>

        <table>
          <thead>
            <tr><th>Estudiante</th><th>Sede</th><th>Prioridad</th><th>Estado</th><th>Fecha</th></tr>
          </thead>
          <tbody>
        <tr v-for="s in filtradas" :key="s.id" style="cursor: pointer" @click="() => { seleccionarSolicitud(s.id); irA('/admin/solicitudes/detalle') }">
          <td><div class="estudiante"><span class="avatar">{{ s.iniciales }}</span><strong>{{ s.nombre }}</strong></div></td>
          <td>{{ s.sede }}</td>
          <td><span :class="['insignia', s.prioridad.toLowerCase()]">{{ s.prioridad }}</span></td>
          <td><span :class="['insignia', s.estado.toLowerCase()]">{{ s.estado }}</span></td>
          <td class="fecha">{{ s.fecha }}</td>
        </tr>
        <tr v-if="filtradas.length === 0"><td colspan="5" class="vacia">No hay solicitudes con esos filtros.</td></tr>
      </tbody>
        </table>
      </section>

      <footer class="pie">
        <span>Los indicadores corresponden a totales globales; la tabla muestra las solicitudes de referencia.</span>
        <span>SGRU / ULEAM</span>
      </footer>
    </main>
  </AdminLayout>
</template>

<style lang="scss">
.vista-lista-solicitudes {
& {
  font-family: 'Inter', Arial, sans-serif;
  color: var(--azul-oscuro);
  background: var(--fondo);
}

/* Encabezado */
.barra-superior {
  background: var(--azul-oscuro);
  color: #fff;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 34px;
}

.marca strong { display: block; }
.marca span { display: block; font-size: 8px; margin-top: 3px; }

.marca-sgru { border-left: 1px solid rgba(255,255,255,.3); margin-left: 16px; padding-left: 16px; }
.marca-sgru strong { font-size: 14px; }
.marca-sgru span { font-size: 9px; }

/* Pestañas */
.pestanas {
  background: #fff;
  border-bottom: 1px solid var(--borde);
  display: flex; justify-content: space-between; align-items: center;
  padding: 0 34px;
}
.pestana {
  display: flex; align-items: center; gap: 8px;
  padding: 14px 0 12px; font-size: 11px; font-weight: 600;
  color: var(--azul-oscuro); text-decoration: none;
  border-bottom: 2px solid transparent;
}
.pestana.activa { border-bottom-color: var(--lila); }

.area { font-size: 9px; color: var(--gris); }

.contenido { max-width: 1120px; margin: 0 auto; padding: 36px 34px 28px; }
.cabecera-pagina { display: flex; justify-content: space-between; align-items: flex-start; }
.cabecera-pagina h1 { font-size: 26px; font-weight: 800; color: var(--titulo); }

.etiqueta-chip {
  display: inline-flex; align-items: center; gap: 8px;
  background: var(--lila-claro); color: #5b4fa5;
  font-size: 10px; font-weight: 600;
  padding: 10px 14px; border: 0; border-radius: 6px;
}
.etiqueta-chip svg { width: 13px; height: 13px; }

.titulo-totales { font-size: 9px; font-weight: 600; color: #5a5a6e; margin-top: 22px; letter-spacing: .3px; }
.totales { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-top: 10px; }
.total {
  background: var(--lila);
  border-radius: 10px;
  padding: 16px 14px;
  display: flex; justify-content: space-between; align-items: flex-start;
}
.total p { font-size: 10px; font-weight: 600; }
.total strong { display: block; font-size: 28px; font-weight: 700; margin-top: 4px; }
.icono-total { width: 28px; height: 28px; border-radius: 6px; display: flex; align-items: center; justify-content: center; }
.icono-total svg { width: 15px; height: 15px; }
.amarillo { background: #fff3d0; color: #8a5a00; }
.verde { background: #e2f1e6; color: #1e7a46; }
.rosa { background: #fde7ea; color: #b3263e; }
.lila { background: #f1f1f7; color: var(--azul-oscuro); }

.tarjeta-tabla { background: #fff; border: 1px solid var(--borde); border-radius: 12px; margin-top: 24px; overflow: hidden; }
.tabla-cabecera { display: flex; justify-content: space-between; align-items: flex-end; padding: 20px 16px 16px; gap: 16px; }
.tabla-cabecera h2 { font-size: 15px; font-weight: 500; }
.tabla-cabecera p { font-size: 9px; color: var(--gris); margin-top: 6px; }
.filtros { display: flex; gap: 14px; }
.filtros label { font-size: 9px; color: #5a5a6e; }
.filtros select {
  display: block; width: 130px; margin-top: 6px; padding: 9px 10px;
  border: 1px solid var(--borde); border-radius: 6px;
  font: inherit; font-size: 10px; color: var(--azul-oscuro); background: #fff;
}

table { width: 100%; border-collapse: collapse; font-size: 11px; }
th { background: var(--lila-claro); text-align: left; font-size: 9px; font-weight: 600; padding: 12px 16px; color: #5a5a6e; }
td { padding: 14px 16px; border-top: 1px solid var(--borde); }
tbody tr:nth-child(even) td { background: #fafafd; }
td strong { font-weight: 700; }
.estudiante { display: flex; align-items: center; gap: 12px; }
.avatar { width: 26px; height: 26px; border-radius: 50%; background: var(--lila-claro); font-size: 9px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
.fecha { color: var(--gris); }
.vacia { text-align: center; color: var(--gris); padding: 24px; }

.insignia { display: inline-block; font-size: 9px; font-weight: 600; padding: 5px 9px; border-radius: 6px; }

.media { background: #fff0c9; color: #8a5a00; }
.baja { background: #e2f1e6; color: #1e7a46; }
.pendiente { background: #fff0c9; color: #8a5a00; }
.aprobada { background: #e2f1e6; color: #1e7a46; }

.pendiente::before, .aprobada::before, .rechazada::before { content: "\25CF"; font-size: 7px; margin-right: 6px; vertical-align: middle; }

.pie { display: flex; justify-content: space-between; font-size: 8px; color: #5a5a6e; margin-top: 20px; }

@media (max-width: 800px) {
  .totales { grid-template-columns: repeat(2, 1fr); }
  .tabla-cabecera { flex-direction: column; align-items: flex-start; }
  .tarjeta-tabla { overflow-x: auto; }
  table { min-width: 560px; }
  .pie { flex-direction: column; gap: 6px; }
  .contenido, .barra-superior, .pestanas { padding-left: 16px; padding-right: 16px; }
}

}
</style>
