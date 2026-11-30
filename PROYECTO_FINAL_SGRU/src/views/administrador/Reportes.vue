<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { leerIncidencias, generarDescarga, escaparXml } from '@/utils/almacenamiento'

const OCUPACION_GENERAL = 78;
const BECAS_OTORGADAS = 96;
const TIEMPO_RESPUESTA_HORAS = 22;

/* -Calcular el reporte con las incidencias guardadas- */
function calcularReporte() {
  const incidencias = leerIncidencias();
  const abiertas = incidencias.filter(function (i) { return ['Abierta', 'Pendiente', 'En proceso'].includes(i.estado); }).length;

  // Contar cuántas incidencias hay de cada tipo
  const conteo = {};
  incidencias.forEach(function (i) { conteo[i.tipo] = (conteo[i.tipo] || 0) + 1; });

  const tipos = Object.keys(conteo)
    .map(function (tipo) {
      return {
        tipo: tipo,
        cantidad: conteo[tipo],
        porcentaje: Math.round((conteo[tipo] / incidencias.length) * 100)
      };
    })
    .sort(function (a, b) { return b.cantidad - a.cantidad; })
    .slice(0, 3);

  return {
    periodo: '2026-2',
    generado: new Date().toISOString(),
    indicadores: {
      ocupacionGeneral: OCUPACION_GENERAL,
      becasOtorgadas: BECAS_OTORGADAS,
      incidenciasAbiertas: abiertas,
      tiempoRespuestaHoras: TIEMPO_RESPUESTA_HORAS
    },
    ocupacionPorSede: [{ sede: 'Manta', porcentaje: OCUPACION_GENERAL }],
    tiposFrecuentes: tipos
  };
}


/* -Reporte -> XML- */
function reporteAXml(reporte) {
  const ind = reporte.indicadores;
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<reporte periodo="' + escaparXml(reporte.periodo) + '" generado="' + escaparXml(reporte.generado) + '">\n';
  xml += '  <indicadores>\n';
  xml += '    <ocupacionGeneral>' + ind.ocupacionGeneral + '</ocupacionGeneral>\n';
  xml += '    <becasOtorgadas>' + ind.becasOtorgadas + '</becasOtorgadas>\n';
  xml += '    <incidenciasAbiertas>' + ind.incidenciasAbiertas + '</incidenciasAbiertas>\n';
  xml += '    <tiempoRespuestaHoras>' + ind.tiempoRespuestaHoras + '</tiempoRespuestaHoras>\n';
  xml += '  </indicadores>\n';
  xml += '  <ocupacionPorSede>\n';
  reporte.ocupacionPorSede.forEach(function (s) {
    xml += '    <sede nombre="' + escaparXml(s.sede) + '" porcentaje="' + s.porcentaje + '"/>\n';
  });
  xml += '  </ocupacionPorSede>\n';
  xml += '  <tiposFrecuentes>\n';
  reporte.tiposFrecuentes.forEach(function (t) {
    xml += '    <tipo nombre="' + escaparXml(t.tipo) + '" cantidad="' + t.cantidad + '" porcentaje="' + t.porcentaje + '"/>\n';
  });
  xml += '  </tiposFrecuentes>\n';
  xml += '</reporte>';
  return xml;
}


const reporte = ref(calcularReporte())
const mensajeExportar = ref('')

// Si se agrega una incidencia en otra pestaña, se actualiza sola
const actualizar = () => { reporte.value = calcularReporte() }
onMounted(() => window.addEventListener('storage', actualizar))
onUnmounted(() => window.removeEventListener('storage', actualizar))

function exportarJson() {
  generarDescarga(JSON.stringify(calcularReporte(), null, 2), 'reporte_institucional.json', 'application/json')
  mensajeExportar.value = 'Reporte exportado a JSON.'
}
function exportarXml() {
  generarDescarga(reporteAXml(calcularReporte()), 'reporte_institucional.xml', 'application/xml')
  mensajeExportar.value = 'Reporte exportado a XML.'
}
</script>

<template>
  <div class="vista vista-reportes rol-admin">
  <main class="panel">
      <a href="#/admin/inicio" class="enlace-panel">&larr; Volver al panel</a>
      <div class="cabecera">
        <div>
          <h1>Reportes institucionales</h1>
          <p class="subtitulo">Período 2026-2 · Rendición de cuentas</p>
        </div>
        <div class="exportar">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>
          <button type="button" class="boton-exportar" id="botonExportarJson" @click="exportarJson">Exportar JSON</button>
          <button type="button" class="boton-exportar" id="botonExportarXml" @click="exportarXml">Exportar XML</button>
        </div>
      </div>
      <p class="exito" id="mensajeExportar" v-if="mensajeExportar">{{ mensajeExportar }}</p>

      <section class="indicadores">
        <article><p>Ocupación general</p><strong>78%</strong></article>
        <article><p>Becas otorgadas</p><strong>96</strong></article>
        <article><p>Incidencias abiertas</p><strong id="indIncidencias">{{ reporte.indicadores.incidenciasAbiertas }}</strong></article>
        <article><p>T. resp. promedio</p><strong>22h</strong></article>
      </section>

      <section class="bloque">
        <h2>Ocupación por sede</h2>
        <div class="fila-sede">
          <span>Manta</span><strong>78%</strong>
        </div>
        <div class="barra" role="img" aria-label="Ocupación en Manta: 78%"><div class="relleno" style="width: 78%"></div></div>
      </section>

      <section class="bloque separado">
        <h2>Tipos de incidencia más frecuentes</h2>
        <ul class="lista" id="listaTipos">
<li v-if="reporte.tiposFrecuentes.length === 0">Aún no hay incidencias registradas.</li>
<li v-for="t in reporte.tiposFrecuentes" :key="t.tipo"><span>{{ t.tipo }}</span><strong>{{ t.porcentaje }}%</strong></li>
</ul>
      </section>
    </main>
  </div>
</template>

<style lang="scss">
.vista-reportes {
& {
  --azul-oscuro: #26285a;
  --fondo-tarjeta: #efeff7;
  --borde: #e2e2ea;
  --gris: #6b6b7b;
}

& {
  font-family: 'Inter', Arial, sans-serif;
  color: var(--azul-oscuro);
  background: #f4f5fa;
  padding: 24px 16px;
}

.panel {
  max-width: 1000px;
  margin: 0 auto;
  background: #fff;
  border: 1px solid var(--borde);
  border-radius: 16px;
  padding: 32px;
}

.cabecera { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; }
.cabecera h1 { font-size: 28px; font-weight: 700; }
.subtitulo { font-size: 13px; color: var(--gris); margin-top: 12px; }

.exportar { display: flex; align-items: center; gap: 12px; }
.exportar svg { width: 20px; height: 20px; }
.boton-exportar {
  background: #fff; color: var(--azul-oscuro);
  border: 1px solid var(--borde); border-radius: 8px;
  padding: 14px 28px; font-size: 13px; font-weight: 600; cursor: pointer;
}
.boton-exportar:hover { background: #f4f4f8; }
.exito { font-size: 12px; color: #1e7a46; margin-top: 12px; }

.indicadores { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-top: 24px; }
.indicadores article { background: var(--fondo-tarjeta); border-radius: 12px; padding: 22px 20px 24px; }
.indicadores p { font-size: 12px; color: var(--gris); }
.indicadores strong { display: block; font-size: 30px; font-weight: 700; margin-top: 14px; }

.bloque { margin-top: 30px; }
.bloque h2 { font-size: 20px; font-weight: 700; }
.separado { border-top: 1px solid var(--borde); padding-top: 30px; }

.fila-sede { display: flex; justify-content: space-between; font-size: 13px; margin-top: 16px; }
.fila-sede strong { font-size: 13px; }
.barra { height: 10px; background: var(--fondo-tarjeta); border-radius: 5px; margin-top: 12px; overflow: hidden; }
.relleno { height: 100%; background: var(--azul-oscuro); border-radius: 5px; }

.lista { list-style: none; margin-top: 10px; }
.lista li { display: flex; justify-content: space-between; font-size: 13px; padding: 17px 0; border-bottom: 1px solid var(--borde); }

@media (max-width: 700px) {
  .panel { padding: 20px 16px; }
  .cabecera h1 { font-size: 22px; }
  .indicadores { grid-template-columns: repeat(2, 1fr); }
}

}
</style>
