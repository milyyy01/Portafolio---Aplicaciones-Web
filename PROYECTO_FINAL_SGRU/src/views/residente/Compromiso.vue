<script setup>
import ResidenteVolverLayout from '@/layouts/ResidenteVolverLayout.vue'
import { ref } from 'vue'
import { irA } from '@/utils/navegacion'
import { firmarCompromiso, comprobanteEstaFirmado } from '@/utils/datos'

const condiciones = ref(false)
const lopd = ref(false)
const errorCondiciones = ref('')
const errorLopd = ref('')
const exito = ref(false)
const yaFirmado = ref(comprobanteEstaFirmado())

function enviar() {
  // Evita volver a registrar una firma que ya existe para esta cuenta.
  if (yaFirmado.value || comprobanteEstaFirmado()) {
    yaFirmado.value = true
    return
  }
  exito.value = false
  errorCondiciones.value = condiciones.value ? '' : 'Debes aceptar las condiciones del documento de compromiso.'
  errorLopd.value = lopd.value ? '' : 'Debes declarar que conoces la política de tratamiento de datos.'
  if (errorCondiciones.value || errorLopd.value) return
  firmarCompromiso()   // Guarda en localStorage
  yaFirmado.value = true
  exito.value = true
  setTimeout(() => irA('/residente/inicio'), 1500)
}
</script>

<template>
  <ResidenteVolverLayout clase="vista-documento-compromiso" titulo="Documento de compromiso">

      <main class="contenido">
        <div class="periodo">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h6"/></svg>
          <span>Residencia universitaria — período 2026-2</span>
        </div>

        <section class="clausula">
          <h2>1. Condiciones de permanencia</h2>
          <p>El residente se compromete a cumplir el horario de ingreso y salida establecido, así como las normas de convivencia del bloque asignado.</p>
        </section>
        <section class="clausula">
          <h2>2. Responsabilidad sobre mobiliario</h2>
          <p>Cualquier daño al mobiliario asignado será reportado mediante el módulo de incidencias y evaluado por Servicios Generales.</p>
        </section>
        <section class="clausula">
          <h2>3. Causales de terminación</h2>
          <p>El incumplimiento reiterado de las normas de convivencia podrá derivar en la pérdida del cupo asignado.</p>
        </section>

        <section v-if="yaFirmado" class="estado-firmado" aria-live="polite">
          <div class="icono-firmado" aria-hidden="true">✓</div>
          <h2>Documento firmado</h2>
          <p>Tu aceptación de las condiciones y de la política de tratamiento de datos ya está registrada en esta cuenta.</p>
          <a href="#/residente/inicio" class="boton-principal enlace-inicio">Volver al inicio</a>
        </section>

        <form v-else id="formulario" novalidate @submit.prevent="enviar">
          <label class="declaracion">
            <input type="checkbox" id="aceptoCondiciones" v-model="condiciones" @change="errorCondiciones = ''">
            <span>He leído y acepto las condiciones del documento de compromiso.</span>
          </label>
          <small class="error" id="error-aceptoCondiciones">{{ errorCondiciones }}</small>
          <label class="declaracion">
            <input type="checkbox" id="aceptoLopd" v-model="lopd" @change="errorLopd = ''">
            <span>Declaro conocer la política de tratamiento de datos personales (LOPDP).</span>
          </label>
          <small class="error" id="error-aceptoLopd">{{ errorLopd }}</small>

          <button type="submit" class="boton-principal">Firmar y continuar</button>
          <p class="exito" id="mensajeExito" v-if="exito">Documento firmado. Redirigiendo...</p>
        </form>
      </main>
  </ResidenteVolverLayout>
</template>

<style lang="scss">
.vista-documento-compromiso {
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

.error { display: block; color: var(--rojo); font-size: 10px; margin-top: 4px; }
.error:empty { display: none; }

.exito[hidden] { display: none; }

.estado-firmado { margin-top: 28px; padding: 22px; border: 1px solid #c9e6d0; border-radius: 10px; background: #f0f8f2; }
.estado-firmado h2 { margin: 10px 0 8px; font-size: 18px; color: #1e7a46; }
.estado-firmado p { margin: 0; color: #53645a; font-size: 13px; line-height: 1.6; }
.icono-firmado { width: 34px; height: 34px; display: grid; place-items: center; border-radius: 50%; background: #d9efdf; color: #1e7a46; font-weight: 800; font-size: 20px; }
.enlace-inicio { display: inline-flex; width: auto; min-width: 190px; padding: 14px 20px; margin-top: 20px; text-decoration: none; justify-content: center; }

.periodo {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #e9e9f2;
  border-radius: 8px;
  padding: 12px 14px;
  font-size: 12px;
  font-weight: 500;
}
.periodo svg { width: 16px; height: 16px; flex-shrink: 0; }

.clausula { margin-top: 26px; }
.clausula h2 { font-size: 16px; font-weight: 700; }
.clausula p { font-size: 12px; line-height: 1.6; color: #8a8a99; margin-top: 10px; }

form { margin-top: 26px; padding-top: 22px; border-top: 1px solid var(--borde); }
.declaracion { display: flex; gap: 12px; align-items: flex-start; font-size: 12px; line-height: 1.5; margin-top: 14px; }
.declaracion:first-child { margin-top: 0; }
.declaracion input { width: 16px; height: 16px; margin-top: 2px; flex-shrink: 0; }

.boton-principal {
  width: 100%;
  margin-top: 22px;
  padding: 16px 0;
  background: var(--azul-oscuro);
  color: #fff;
  border: 0;
  border-radius: 8px;
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

/* Vista de computadora */
@media (min-width: 900px) {
  & { background: #fff; }
  .pantalla { max-width: none; }
  .barra-superior { padding: 22px max(32px, calc((100% - 696px) / 2)); }
  .barra-superior h1 { font-size: 20px; }
  .contenido { max-width: 760px; margin: 0 auto; padding: 40px 32px 56px; }
  .periodo { font-size: 14px; padding: 14px 18px; }
  .clausula { margin-top: 32px; }
  .clausula h2 { font-size: 19px; }
  .clausula p { font-size: 14px; }
  .declaracion { font-size: 14px; }
  .boton-principal { width: 320px; font-size: 14px; }
}

}
</style>
