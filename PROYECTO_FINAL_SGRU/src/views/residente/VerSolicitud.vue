<script setup>
import ResidenteVolverLayout from '@/layouts/ResidenteVolverLayout.vue'
import { ref, onMounted, computed } from 'vue'
import { leerSolicitudResidente } from '@/utils/datos'
import { geocodificarLugar, calcularPuntajeTotal } from '@/services/geoService'

// Datos reales de la solicitud enviada por el residente
const sol = leerSolicitudResidente()

// Documentos por defecto (en un sistema real vendrían en la solicitud)
const DOCUMENTOS = [
  'Cédula de identidad.pdf',
  'Certificado de matrícula.pdf',
  'Certificado socioeconómico.pdf'
]

const geoDistancia = ref(sol?.distanciaKm ?? null)
const puntaje      = ref(sol?.puntaje     ?? null)

onMounted(async () => {
  // Si ya vienen en la solicitud, no llamar a OpenStreetMap de nuevo
  if (geoDistancia.value !== null && puntaje.value !== null) return
  if (!sol?.canton) return
  const geo = await geocodificarLugar(sol.canton)
  if (geo) {
    geoDistancia.value = geo.distanciaKm
    puntaje.value = calcularPuntajeTotal({
      distanciaKm:  geo.distanciaKm,
      beca:         sol.beca         ?? 'No',
      ingreso:      sol.ingreso       ?? '',
      dependientes: sol.dependientes ?? '0',
      discapacidad: sol.discapacidad ?? 'No'
    })
  }
})

const ESTADO_META = {
  Pendiente: { clase: 'pendiente', icono: '⏳', texto: 'En revisión' },
  Aprobada:  { clase: 'aprobada',  icono: '✓',  texto: 'Aprobada'   },
  Rechazada: { clase: 'rechazada', icono: '✗',  texto: 'Rechazada'  }
}
const estadoMeta = computed(() => ESTADO_META[sol?.estado ?? 'Pendiente'])
</script>

<template>
  <ResidenteVolverLayout clase="vista-ver-solicitud" titulo="Mi solicitud">
    <div class="pagina">

      <!-- ══ HERO ══════════════════════════════════════════════════════ -->
      <header class="hero">
        <div class="hero-texto">
          <p class="periodo-txt">Período 2026-2 · Bienestar Estudiantil</p>
          <h1>Solicitud de cupo</h1>
          <p class="nombre-txt">{{ sol?.nombre ?? 'Residente' }}</p>
        </div>
        <span :class="['badge-estado', estadoMeta.clase]">
          <span class="badge-icono">{{ estadoMeta.icono }}</span>
          {{ estadoMeta.texto }}
        </span>
      </header>

      <!-- ══ CUERPO (dos columnas en desktop) ═══════════════════════════ -->
      <div class="cuerpo">

        <!-- Columna principal -->
        <div class="columna-principal">

          <!-- Datos personales -->
          <section class="card">
            <div class="card-titulo">
              <span class="num">1</span>
              <h2>Datos personales</h2>
            </div>
            <div class="campos">
              <div class="campo-fila">
                <span class="campo-label">Nombre completo</span>
                <span class="campo-valor">{{ sol?.nombre ?? '—' }}</span>
              </div>
              <div class="campo-fila">
                <span class="campo-label">Cédula</span>
                <span class="campo-valor">{{ sol?.cedula ?? '—' }}</span>
              </div>
              <div class="campo-fila">
                <span class="campo-label">Correo</span>
                <span class="campo-valor">{{ sol?.correo ?? '—' }}</span>
              </div>
              <div class="campo-fila">
                <span class="campo-label">Teléfono</span>
                <span class="campo-valor">{{ sol?.telefono ?? '—' }}</span>
              </div>
              <div class="campo-fila">
                <span class="campo-label">Carrera</span>
                <span class="campo-valor">{{ sol?.carrera ?? '—' }}</span>
              </div>
              <div class="campo-fila">
                <span class="campo-label">Sede</span>
                <span class="campo-valor">{{ sol?.sede ?? '—' }}</span>
              </div>
            </div>
          </section>

          <!-- Ficha socioeconómica -->
          <section class="card">
            <div class="card-titulo">
              <span class="num">2</span>
              <h2>Ficha socioeconómica</h2>
            </div>
            <div class="campos">
              <div class="campo-fila">
                <span class="campo-label">Cantón de procedencia</span>
                <span class="campo-valor">
                  {{ sol?.canton ?? '—' }}
                  <span class="km-tag" v-if="geoDistancia">· {{ geoDistancia }} km a ULEAM</span>
                  <span class="km-tag cargando" v-else-if="sol?.canton">· calculando…</span>
                </span>
              </div>
              <div class="campo-fila">
                <span class="campo-label">Beca activa</span>
                <span class="campo-valor">{{ sol?.beca ?? '—' }}</span>
              </div>
              <div class="campo-fila" v-if="sol?.beca === 'Sí'">
                <span class="campo-label">Tipo de beca</span>
                <span class="campo-valor">{{ sol?.tipoBeca ?? '—' }}</span>
              </div>
              <div class="campo-fila">
                <span class="campo-label">Ingreso familiar</span>
                <span class="campo-valor">{{ sol?.ingreso ?? '—' }}</span>
              </div>
              <div class="campo-fila">
                <span class="campo-label">Dependientes</span>
                <span class="campo-valor">{{ sol?.dependientes ?? '—' }}</span>
              </div>
              <div class="campo-fila">
                <span class="campo-label">Discapacidad</span>
                <span class="campo-valor">{{ sol?.discapacidad ?? '—' }}</span>
              </div>
              <div class="campo-fila">
                <span class="campo-label">Vivienda actual</span>
                <span class="campo-valor">{{ sol?.vivienda ?? '—' }}</span>
              </div>
            </div>
          </section>

          <!-- Documentos -->
          <section class="card">
            <div class="card-titulo">
              <span class="num">3</span>
              <h2>Documentos adjuntos</h2>
            </div>
            <ul class="docs-lista">
              <li v-for="doc in DOCUMENTOS" :key="doc" class="doc-item">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/>
                  <path d="M14 3v5h5M9 13h6M9 17h6"/>
                </svg>
                <span>{{ doc }}</span>
                <span class="doc-ok">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M5 13l4 4L19 7"/>
                  </svg>
                </span>
              </li>
            </ul>
          </section>

          <!-- Rechazo -->
          <section class="card card-rechazo" v-if="sol?.estado === 'Rechazada' && sol?.motivo">
            <div class="card-titulo">
              <span class="num rojo">!</span>
              <h2>Motivo del rechazo</h2>
            </div>
            <p class="motivo-txt">{{ sol.motivo }}</p>
          </section>
        </div>

        <!-- Columna lateral (puntaje + estado) -->
        <aside class="columna-lateral">

          <!-- Puntaje -->
          <div class="card card-puntaje">
            <p class="puntaje-etiqueta">Puntaje de prioridad</p>
            <div class="puntaje-circulo">
              <span class="puntaje-num" v-if="puntaje !== null">{{ puntaje }}</span>
              <span class="puntaje-num puntaje-cargando" v-else>…</span>
              <span class="puntaje-den">/100</span>
            </div>
            <div class="barra-bg">
              <div
                class="barra-fill"
                :style="{ width: (puntaje ?? 0) + '%' }"
                :class="puntaje >= 70 ? 'fill-alta' : puntaje >= 40 ? 'fill-media' : 'fill-baja'"
              ></div>
            </div>
            <p class="puntaje-prioridad" :class="puntaje >= 70 ? 'txt-alta' : puntaje >= 40 ? 'txt-media' : 'txt-baja'" v-if="puntaje !== null">
              Prioridad {{ puntaje >= 70 ? 'Alta' : puntaje >= 40 ? 'Media' : 'Baja' }}
            </p>
            <p class="puntaje-fuente" v-if="geoDistancia">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 2C8.1 2 5 5.1 5 9c0 5.3 7 13 7 13s7-7.7 7-13c0-3.9-3.1-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/>
              </svg>
              {{ geoDistancia }} km · OpenStreetMap
            </p>
          </div>

          <!-- Estado timeline -->
          <div class="card card-timeline">
            <p class="timeline-titulo">Estado de la solicitud</p>
            <ol class="timeline">
              <li class="tl-item tl-done">
                <span class="tl-punto"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg></span>
                <div><strong>Ficha enviada</strong><small>Solicitud recibida</small></div>
              </li>
              <li :class="['tl-item', solicitud?.estado !== 'Pendiente' ? 'tl-done' : 'tl-espera']">
                <span class="tl-punto">
                  <svg v-if="solicitud?.estado !== 'Pendiente'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg>
                  <span v-else>2</span>
                </span>
                <div><strong>Evaluación</strong><small>Revisión del administrador</small></div>
              </li>
              <li :class="['tl-item', solicitud?.estado === 'Aprobada' ? 'tl-done' : 'tl-espera']">
                <span class="tl-punto">
                  <svg v-if="solicitud?.estado === 'Aprobada'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg>
                  <span v-else>3</span>
                </span>
                <div><strong>Asignación</strong><small>Habitación asignada</small></div>
              </li>
              <li :class="['tl-item tl-last', solicitud?.estado === 'Aprobada' ? 'tl-done' : 'tl-espera']">
                <span class="tl-punto">
                  <svg v-if="solicitud?.estado === 'Aprobada'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg>
                  <span v-else>4</span>
                </span>
                <div><strong>Compromiso</strong><small>Documento firmado</small></div>
              </li>
            </ol>
          </div>

        </aside>
      </div>
    </div>
  </ResidenteVolverLayout>
</template>

<style lang="scss">
.vista-ver-solicitud {
& {
  --azul:   #26285a;
  --lila:   #8785b0;
  --borde:  #e0e0ec;
  --fondo:  #f3f3f9;
  --gris:   #6b6b7b;
  font-family: 'Inter', Arial, sans-serif;
  color: var(--azul);
  background: var(--fondo);
  min-height: 100vh;
}
a { color: inherit; text-decoration: none; }
svg { flex-shrink: 0; }

/* ══ Barra superior del layout ═══════════════════════════ */
.barra-superior {
  background: var(--azul);
  color: #fff;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 13px 20px;
  position: sticky; top: 0; z-index: 10;
}
.barra-superior a {
  color: #fff;
  font-size: 20px;
  line-height: 1;
  text-decoration: none;
  opacity: 0.8;
  padding: 4px 6px;
  border-radius: 6px;
  transition: opacity 0.15s;
}
.barra-superior a:hover { opacity: 1; background: rgba(255,255,255,.12); }
.barra-superior h1 { font-size: 16px; font-weight: 700; }

.pagina { max-width: 960px; margin: 0 auto; padding: 24px 16px 56px; }

/* ══ Hero ══════════════════════════════════════════════════════════ */
.hero {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 24px;
}
.periodo-txt { font-size: 11px; color: var(--gris); font-weight: 500; letter-spacing: 0.3px; }
.hero h1 { font-size: 26px; font-weight: 800; margin-top: 4px; }
.nombre-txt { font-size: 13px; color: var(--gris); margin-top: 2px; }

.badge-estado {
  display: flex; align-items: center; gap: 7px;
  font-size: 12px; font-weight: 700;
  padding: 7px 16px; border-radius: 999px;
  white-space: nowrap; flex-shrink: 0; margin-top: 6px;
}
.badge-estado .badge-icono { font-size: 13px; }
.badge-estado.pendiente { background: #fff3d4; color: #8a5a00; border: 1px solid #f5d472; }
.badge-estado.aprobada  { background: #e4f3e8; color: #1e7a46; border: 1px solid #a8d8b4; }
.badge-estado.rechazada { background: #fde8e8; color: #a01010; border: 1px solid #f5a8a8; }

/* ══ Layout dos columnas ═══════════════════════════════════════════ */
.cuerpo {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.columna-principal { display: flex; flex-direction: column; gap: 16px; }
.columna-lateral   { display: flex; flex-direction: column; gap: 16px; }

/* ══ Card base ═════════════════════════════════════════════════════ */
.card {
  background: #fff;
  border: 1px solid var(--borde);
  border-radius: 14px;
  padding: 20px 22px;
}
.card-titulo {
  display: flex; align-items: center; gap: 12px;
  margin-bottom: 18px;
}
.card-titulo h2 { font-size: 15px; font-weight: 700; }
.num {
  width: 26px; height: 26px; border-radius: 50%; flex-shrink: 0;
  background: var(--azul); color: #fff;
  font-size: 11px; font-weight: 800;
  display: flex; align-items: center; justify-content: center;
}
.num.rojo { background: #c0392b; }

/* ══ Campos ════════════════════════════════════════════════════════ */
.campos { display: flex; flex-direction: column; gap: 0; }
.campo-fila {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid #f0f0f8;
  font-size: 12.5px;
}
.campo-fila:last-child { border-bottom: none; }
.campo-label { color: var(--gris); font-weight: 500; min-width: 140px; flex-shrink: 0; }
.campo-valor { font-weight: 700; text-align: right; }

.km-tag { font-weight: 600; color: #3a5fc8; font-size: 11px; }
.km-tag.cargando { color: #aaa; }

/* ══ Documentos ════════════════════════════════════════════════════ */
.docs-lista { list-style: none; display: flex; flex-direction: column; gap: 8px; }
.doc-item {
  display: flex; align-items: center; gap: 10px;
  background: #f8f8fc; border: 1px solid var(--borde);
  border-radius: 8px; padding: 10px 14px; font-size: 12px; font-weight: 600;
}
.doc-item > svg:first-child { width: 18px; height: 18px; color: var(--azul); }
.doc-item > span { flex: 1; }
.doc-ok {
  width: 22px; height: 22px; border-radius: 50%;
  background: #e4f3e8; display: flex; align-items: center; justify-content: center;
}
.doc-ok svg { width: 12px; height: 12px; color: #1e7a46; }

/* ══ Rechazo ═══════════════════════════════════════════════════════ */
.card-rechazo { border-color: #f5a8a8; background: #fff8f8; }
.card-rechazo h2 { color: #a01010; }
.motivo-txt { font-size: 13px; color: #7a2020; line-height: 1.6; }

/* ══ Puntaje card ══════════════════════════════════════════════════ */
.card-puntaje {
  background: var(--azul); color: #fff;
  border-color: transparent; text-align: center;
}
.puntaje-etiqueta { font-size: 11px; font-weight: 600; opacity: 0.7; letter-spacing: 0.5px; text-transform: uppercase; }
.puntaje-circulo { margin: 14px 0 10px; display: flex; align-items: baseline; justify-content: center; gap: 4px; }
.puntaje-num { font-size: 64px; font-weight: 900; line-height: 1; }
.puntaje-num.puntaje-cargando { opacity: 0.4; font-size: 40px; }
.puntaje-den { font-size: 18px; font-weight: 600; opacity: 0.5; }

.barra-bg { height: 6px; background: rgba(255,255,255,.2); border-radius: 3px; overflow: hidden; }
.barra-fill { height: 100%; border-radius: 3px; transition: width 0.8s ease; }
.barra-fill.fill-alta  { background: #e74c3c; }
.barra-fill.fill-media { background: #f39c12; }
.barra-fill.fill-baja  { background: #2ecc71; }

.puntaje-prioridad { font-size: 13px; font-weight: 700; margin-top: 10px; }
.txt-alta  { color: #ff9999; }
.txt-media { color: #ffd080; }
.txt-baja  { color: #80e6a0; }

.puntaje-fuente {
  display: flex; align-items: center; justify-content: center; gap: 5px;
  font-size: 10px; opacity: 0.5; margin-top: 10px;
}
.puntaje-fuente svg { width: 13px; height: 13px; }

/* ══ Timeline ══════════════════════════════════════════════════════ */
.card-timeline { }
.timeline-titulo { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: var(--gris); margin-bottom: 16px; }
.timeline { list-style: none; display: flex; flex-direction: column; gap: 0; }
.tl-item {
  display: flex; align-items: flex-start; gap: 12px;
  position: relative; padding-bottom: 18px;
}
.tl-item.tl-last { padding-bottom: 0; }
.tl-item:not(.tl-last)::before {
  content: '';
  position: absolute; left: 12px; top: 28px;
  width: 2px; bottom: 0;
  background: var(--borde);
}
.tl-item.tl-done:not(.tl-last)::before { background: var(--azul); }

.tl-punto {
  width: 26px; height: 26px; border-radius: 50%; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  font-size: 11px; font-weight: 700; z-index: 1;
}
.tl-done .tl-punto { background: var(--azul); color: #fff; }
.tl-done .tl-punto svg { width: 13px; height: 13px; }
.tl-espera .tl-punto { background: #ebebf5; color: var(--gris); }

.tl-item div { padding-top: 2px; }
.tl-item strong { display: block; font-size: 12px; font-weight: 700; }
.tl-item small { font-size: 10px; color: var(--gris); margin-top: 2px; display: block; }

/* ══ Desktop ═══════════════════════════════════════════════════════ */
@media (min-width: 760px) {
  .pagina { padding: 32px 32px 60px; }
  .hero h1 { font-size: 32px; }

  .cuerpo {
    flex-direction: row;
    align-items: flex-start;
  }
  .columna-principal { flex: 1; min-width: 0; }
  .columna-lateral   { width: 260px; flex-shrink: 0; position: sticky; top: 20px; }

  .campo-fila { font-size: 13px; }
  .campo-label { min-width: 160px; }
  .puntaje-num { font-size: 72px; }
  .card-titulo h2 { font-size: 16px; }
}

}
</style>
