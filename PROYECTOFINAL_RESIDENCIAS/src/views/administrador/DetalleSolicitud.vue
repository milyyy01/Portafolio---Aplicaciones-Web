<script setup>
import AdminLayout from '@/layouts/AdminLayout.vue'
import { ref, computed, onMounted } from 'vue'
import { leerSolicitudPorId, leerSolicitudSeleccionadaId, aceptarSolicitud, rechazarSolicitud } from '@/utils/datos'
import { geocodificarLugar, calcularPuntajeTotal } from '@/services/geoService'

// Leer el ID que el admin seleccionó en la lista
const SOLICITUD_ID = leerSolicitudSeleccionadaId()

const solicitud = ref(leerSolicitudPorId(SOLICITUD_ID))
const estadoActual = computed(() => solicitud.value?.estado ?? 'Pendiente')

const geoDistancia = ref(solicitud.value?.distanciaKm ?? null)
const puntaje      = ref(solicitud.value?.puntaje ?? null)

onMounted(async () => {
  // Si la solicitud ya trae distanciaKm y puntaje (guardados al enviarla),
  // no hace falta volver a llamar a OpenStreetMap.
  if (geoDistancia.value !== null && puntaje.value !== null) return

  const canton = solicitud.value?.canton
  if (!canton) return
  const geo = await geocodificarLugar(canton)
  if (geo) {
    geoDistancia.value = geo.distanciaKm
    puntaje.value = calcularPuntajeTotal({
      distanciaKm:  geo.distanciaKm,
      beca:         solicitud.value?.beca         ?? 'No',
      ingreso:      solicitud.value?.ingreso       ?? '',
      dependientes: solicitud.value?.dependientes ?? '0',
      discapacidad: solicitud.value?.discapacidad ?? 'No'
    })
  }
})

const mensajeAccion = ref(
  estadoActual.value === 'Aprobada' ? 'Solicitud aprobada.' :
  estadoActual.value === 'Rechazada' ? 'Solicitud rechazada.' : ''
)
const mostrarMotivo = ref(false)
const motivo = ref('')
const errorMotivo = ref('')
const mensajeRechazo = ref('')

function cerrarMotivo() {
  mostrarMotivo.value = false
  motivo.value = ''
  errorMotivo.value = ''
  mensajeRechazo.value = ''
}

function aceptar() {
  cerrarMotivo()
  aceptarSolicitud(SOLICITUD_ID)
  solicitud.value = leerSolicitudPorId(SOLICITUD_ID)
  mensajeAccion.value = 'Solicitud aceptada y guardada correctamente.'
}

function rechazar() {
  mensajeAccion.value = ''
  mensajeRechazo.value = ''
  mostrarMotivo.value = true
}

// El motivo es obligatorio (mínimo 10 caracteres)
function confirmarRechazo() {
  const texto = motivo.value.trim()
  mensajeRechazo.value = ''
  if (texto === '') {
    errorMotivo.value = 'Escribe el motivo del rechazo.'
  } else if (texto.length < 10) {
    errorMotivo.value = 'El motivo debe tener al menos 10 caracteres.'
  } else {
    rechazarSolicitud(SOLICITUD_ID, texto)
    solicitud.value = leerSolicitudPorId(SOLICITUD_ID)
    mensajeRechazo.value = 'Solicitud rechazada y guardada correctamente.'
    setTimeout(() => cerrarMotivo(), 2000)
  }
}
</script>


<template>
  <AdminLayout clase="vista-detalle-solicitud" pestana="Solicitudes de cupo">

    <main class="contenido">
      <div class="cabecera-pagina">
        <div>
          <h1>Detalle de solicitud de cupo</h1>
          <p class="periodo-texto">Período 2026-2 · Bienestar estudiantil</p>
          <p class="titulo-seccion">ESTUDIANTES</p>
        </div>
        <a href="#/admin/solicitudes" class="etiqueta-chip volver">&larr; Volver</a>
      </div>

      <div class="columnas">
        <section class="tarjeta estudiante">
          <div class="identidad">
            <span class="avatar">{{ solicitud?.iniciales }}</span>
            <div>
              <h2>{{ solicitud?.nombre?.toUpperCase() }}</h2>
              <p>{{ solicitud?.carrera }} — {{ solicitud?.sede }}</p>
            </div>
            <span :class="['insignia', (solicitud?.prioridad ?? 'Media').toLowerCase()]">Prioridad<br>{{ solicitud?.prioridad ?? 'Media' }}</span>
          </div>
          <hr>

          <h3>Ficha Socioeconómica</h3>
          <dl>
            <dt>Cantón de procedencia</dt><dd>{{ solicitud?.canton ?? '—' }}</dd>
            <dt>Distancia al campus</dt>
            <dd>
              <span v-if="geoDistancia">{{ geoDistancia }} km (OpenStreetMap)</span>
              <span v-else>Calculando…</span>
            </dd>
            <dt>Beca activa</dt>              <dd>{{ solicitud?.beca ?? '—' }}</dd>
            <dt v-if="solicitud?.tipoBeca">Tipo de beca</dt><dd v-if="solicitud?.tipoBeca">{{ solicitud.tipoBeca }}</dd>
            <dt>Ingreso familiar</dt>         <dd>{{ solicitud?.ingreso ?? '—' }}</dd>
            <dt>Dependientes en el hogar</dt> <dd>{{ solicitud?.dependientes ?? '—' }}</dd>
            <dt>Situación actual</dt>         <dd>{{ solicitud?.vivienda ?? '—' }}</dd>
          </dl>

          <h3>Documento Adjuntos</h3>
          <ul class="documentos">
            <li><svg class="icono-doc" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg><span>Cédula de identidad.pdf</span><svg class="icono-ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg></li>
            <li><svg class="icono-doc" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg><span>Certificado de matrícula.pdf</span><svg class="icono-ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg></li>
            <li><svg class="icono-doc" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg><span>Certificado socioeconómico.pdf</span><svg class="icono-ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg></li>
          </ul>
        </section>

        <div class="lado-derecho">
          <section class="tarjeta puntaje">
            <h3>Puntaje de Prioridad</h3>
            <div v-if="puntaje !== null">
              <p class="puntos">{{ puntaje }}/100</p>
              <div class="barra-puntaje">
                <div class="barra-relleno"
                  :style="{ width: puntaje + '%' }"
                  :class="puntaje >= 70 ? 'alta' : puntaje >= 40 ? 'media' : 'baja'"
                ></div>
              </div>
              <p class="nota">Calculado con OpenStreetMap · Distancia, beca, ingreso y dependientes</p>
            </div>
            <p v-else class="nota">Calculando puntaje con OpenStreetMap…</p>
          </section>

          <section class="tarjeta acciones">
            <button type="button" class="boton aceptar" id="botonAceptar" @click="aceptar">Aceptar solicitud</button>
            <button type="button" class="boton rechazar" id="botonRechazar" @click="rechazar">Rechazar solicitud</button>
            <p class="exito" id="mensajeAccion" v-if="mensajeAccion">{{ mensajeAccion }}</p>
          </section>

          <section class="tarjeta motivo" id="cajaMotivo" v-if="mostrarMotivo">
            <label for="motivoRechazo">Motivo del rechazo</label>
            <textarea id="motivoRechazo" v-model="motivo" :class="{ invalido: errorMotivo }" @input="errorMotivo = ''" rows="4" maxlength="300" placeholder="Escribe la razón por la que se rechaza la solicitud"></textarea>
            <small class="error" id="errorMotivo">{{ errorMotivo }}</small>
            <div class="botones-motivo">
              <button type="button" class="boton-cancelar" id="botonCancelarMotivo" @click="cerrarMotivo">Cancelar</button>
              <button type="button" class="boton-confirmar" id="botonConfirmarRechazo" @click="confirmarRechazo">Confirmar rechazo</button>
            </div>
            <p class="exito" id="mensajeRechazo" v-if="mensajeRechazo">{{ mensajeRechazo }}</p>
          </section>
        </div>
      </div>
    </main>
  </AdminLayout>
</template>

<style lang="scss">
.vista-detalle-solicitud {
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

.error { display: block; color: #c0392b; font-size: 11px; margin-top: 6px; }
.error:empty { display: none; }
.exito { font-size: 11px; color: #1e7a46; margin-top: 12px; }

.titulo-seccion { font-size: 8px; font-weight: 600; color: #5a5a6e; margin-top: 22px; }
a.etiqueta-chip { text-decoration: none; }

.columnas { display: grid; grid-template-columns: 1fr 1fr; gap: 50px; margin-top: 14px; align-items: start; }
.tarjeta { background: #fff; border-radius: 14px; padding: 22px 20px; }
.lado-derecho { display: flex; flex-direction: column; gap: 28px; }

.identidad { display: flex; align-items: center; gap: 14px; }
.avatar { width: 48px; height: 48px; border-radius: 50%; background: var(--lila-claro); font-size: 15px; font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.identidad h2 { font-size: 24px; font-weight: 700; line-height: 1.1; }
.identidad p { font-size: 12px; color: #5a5a6e; margin-top: 4px; }
.insignia { margin-left: auto; text-align: center; font-size: 9px; font-weight: 600; padding: 8px 14px; border-radius: 14px; line-height: 1.2; }

hr { border: 0; border-top: 3px solid var(--azul-oscuro); margin: 18px 0 22px; }

.tarjeta h3 { font-size: 17px; font-weight: 500; }
dl { display: grid; grid-template-columns: 170px 1fr; row-gap: 10px; margin: 16px 0 26px; font-size: 12px; }
dd { font-weight: 700; }

.documentos { list-style: none; margin-top: 14px; display: flex; flex-direction: column; gap: 8px; }
.documentos li { display: flex; align-items: center; gap: 10px; background: var(--lila); border-radius: 4px; padding: 6px 10px; font-size: 12px; width: 265px; max-width: 100%; }
.documentos li span { flex: 1; }
.icono-doc { width: 18px; height: 18px; color: #14143a; }
.icono-ok { width: 14px; height: 14px; color: #1e7a46; }

.puntaje h3 { font-size: 11px; font-weight: 700; }
.puntos { font-size: 38px; font-weight: 800; color: #14143a; margin-top: 16px; }
.nota { font-size: 11px; color: #5a5a6e; margin-top: 10px; }

.barra-puntaje { height: 6px; background: #e0e0ec; border-radius: 3px; margin-top: 12px; overflow: hidden; }
.barra-relleno { height: 100%; border-radius: 3px; transition: width 0.6s ease; }
.barra-relleno.alta  { background: #c0392b; }
.barra-relleno.media { background: #e67e22; }
.barra-relleno.baja  { background: #27ae60; }

/* Botones de acción */
.acciones {
  display: flex;
  gap: 18px;
  align-items: stretch;
  width: auto;
  padding: 22px 20px;
}

.boton {
  flex: 1;
  width: auto;
  padding: 14px 18px;
  border: 0;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 700;
  color: #fff;
  cursor: pointer;
}
.aceptar { background: #54548a; }
.aceptar:hover { background: #46467a; }
.rechazar { background: var(--lila); }
.rechazar:hover { background: #77759f; }

/* Motivo de rechazo */
.motivo { padding: 22px 20px; }
.motivo label { display: block; font-size: 12px; font-weight: 700; }
.motivo textarea {
  width: 100%; min-height: 100px; margin-top: 10px; padding: 12px;
  border: 1px solid var(--borde); border-radius: 8px;
  font: inherit; font-size: 12px; color: var(--azul-oscuro); resize: vertical;
}
.motivo textarea.invalido { border-color: #c0392b; }
.botones-motivo { display: flex; gap: 12px; margin-top: 14px; }
.boton-cancelar, .boton-confirmar { padding: 12px 0; border-radius: 6px; font-size: 11px; font-weight: 700; cursor: pointer; }
.boton-cancelar { width: 34%; background: #fff; border: 1px solid var(--borde); color: var(--azul-oscuro); }
.boton-confirmar { flex: 1; background: #54548a; border: 0; color: #fff; }
.boton-confirmar:hover { background: #46467a; }

@media (max-width: 800px) {
  .columnas { grid-template-columns: 1fr; gap: 24px; }
  .acciones { width: 100%; }
  .identidad h2 { font-size: 18px; }
  dl { grid-template-columns: 140px 1fr; }
  .contenido, .barra-superior, .pestanas { padding-left: 16px; padding-right: 16px; }
}
}
</style>
