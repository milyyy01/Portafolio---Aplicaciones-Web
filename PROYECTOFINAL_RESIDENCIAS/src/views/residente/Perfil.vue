<script setup>
import ResidenteVolverLayout from '@/layouts/ResidenteVolverLayout.vue'
import { ref, reactive } from 'vue'
import { leerPerfilResidente, guardarPerfilResidente, comprobanteEstaFirmado, leerEstadoResidente } from '@/utils/datos'

const perfil = reactive(leerPerfilResidente())
const editando = ref(false)
const guardado = ref(false)
const compromisoFirmado = comprobanteEstaFirmado()
const estado = leerEstadoResidente()   // 'pendiente' | 'aprobado' | 'activo'

// copia temporal para cancelar
let copia = {}

function iniciarEdicion() {
  copia = { ...perfil }
  editando.value = true
  guardado.value = false
}

function cancelar() {
  Object.assign(perfil, copia)
  editando.value = false
}

function guardar() {
  guardarPerfilResidente({ ...perfil })
  editando.value = false
  guardado.value = true
  setTimeout(() => { guardado.value = false }, 3000)
}
</script>

<template>
  <ResidenteVolverLayout clase="vista-perfil" titulo="Mi perfil">
    <main class="contenido">

      <!-- Avatar + nombre -->
      <section class="cabecera-perfil">
        <div class="avatar-grande">{{ perfil.nombre.split(' ').map(p => p[0]).slice(0,2).join('') }}</div>
        <div>
          <h2>{{ perfil.nombre }}</h2>
          <p class="carrera-txt">{{ perfil.carrera }} · {{ perfil.sede }}</p>
          <span class="chip-rol">Residente</span>
          <span :class="['chip-estado-proceso', estado]">
            {{ estado === 'sin-ficha' ? 'Ficha pendiente' : estado === 'pendiente' ? 'En proceso' : estado === 'aprobado' ? 'Aprobado' : 'Activo' }}
          </span>
        </div>
      </section>

      <!-- Alerta guardado -->
      <div class="alerta-exito" v-if="guardado">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg>
        Cambios guardados correctamente.
      </div>

      <!-- Datos personales -->
      <section class="tarjeta">
        <div class="tarjeta-cabecera">
          <h3>Datos personales</h3>
          <button v-if="!editando" type="button" class="boton-editar" @click="iniciarEdicion">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-6M18.5 2.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4z"/></svg>
            Editar
          </button>
        </div>

        <div v-if="!editando" class="campos-vista">
          <div class="campo"><span class="campo-label">Nombre completo</span><span class="campo-valor">{{ perfil.nombre }}</span></div>
          <div class="campo"><span class="campo-label">Cédula de identidad</span><span class="campo-valor">{{ perfil.cedula }}</span></div>
          <div class="campo"><span class="campo-label">Correo institucional</span><span class="campo-valor">{{ perfil.correo }}</span></div>
          <div class="campo"><span class="campo-label">Teléfono</span><span class="campo-valor">{{ perfil.telefono }}</span></div>
          <div class="campo"><span class="campo-label">Carrera</span><span class="campo-valor">{{ perfil.carrera }}</span></div>
          <div class="campo"><span class="campo-label">Sede</span><span class="campo-valor">{{ perfil.sede }}</span></div>
        </div>

        <form v-else class="campos-form" @submit.prevent="guardar">
          <label>
            Nombre completo
            <input type="text" v-model="perfil.nombre" required>
          </label>
          <label>
            Cédula de identidad
            <input type="text" v-model="perfil.cedula" maxlength="13">
          </label>
          <label>
            Correo institucional
            <input type="email" v-model="perfil.correo">
          </label>
          <label>
            Teléfono
            <input type="tel" v-model="perfil.telefono" maxlength="15">
          </label>
          <label>
            Carrera
            <input type="text" v-model="perfil.carrera">
          </label>
          <label>
            Sede
            <select v-model="perfil.sede">
              <option>Manta</option>
              <option>Chone</option>
              <option>El Carmen</option>
            </select>
          </label>
          <div class="botones-form">
            <button type="button" class="boton-cancelar" @click="cancelar">Cancelar</button>
            <button type="submit" class="boton-guardar">Guardar cambios</button>
          </div>
        </form>
      </section>

      <!-- Info de residencia (solo si ya tiene habitación asignada) -->
      <section v-if="estado === 'activo'" class="tarjeta">
        <h3>Mi residencia</h3>
        <div class="campos-vista">
          <div class="campo"><span class="campo-label">Modalidad</span><span class="campo-valor">{{ perfil.modalidad }}</span></div>
          <div class="campo"><span class="campo-label">Habitación</span><span class="campo-valor">{{ perfil.habitacion }} · {{ perfil.bloque }}</span></div>
          <div class="campo">
            <span class="campo-label">Documento de compromiso</span>
            <span :class="['campo-valor', 'chip-estado', compromisoFirmado ? 'firmado' : 'pendiente']">
              <svg v-if="compromisoFirmado" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg>
              <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l2 2"/></svg>
              {{ compromisoFirmado ? 'Firmado' : 'Pendiente' }}
            </span>
          </div>
          <div class="campo"><span class="campo-label">Período activo</span><span class="campo-valor">2026-2</span></div>
        </div>
      </section>

    </main>
  </ResidenteVolverLayout>
</template>

<style lang="scss">
.vista-perfil {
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

.barra-superior {
  background: var(--azul-oscuro);
  color: #fff;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 22px 20px;
}

.contenido { padding: 22px 20px 48px; }

/* Cabecera */
.cabecera-perfil {
  display: flex;
  align-items: center;
  gap: 18px;
  margin-bottom: 20px;
}
.avatar-grande {
  width: 64px; height: 64px; border-radius: 50%;
  background: #26285a; color: #fff;
  font-size: 22px; font-weight: 700;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.cabecera-perfil h2 { font-size: 20px; font-weight: 700; line-height: 1.1; }
.carrera-txt { font-size: 11px; color: #6b6b7b; margin-top: 4px; }
.chip-rol {
  display: inline-block; margin-top: 8px;
  background: #ecebf6; color: #26285a;
  font-size: 10px; font-weight: 700; border-radius: 20px;
  padding: 3px 10px;
}
.chip-estado-proceso {
  display: inline-block; margin-top: 6px;
  font-size: 10px; font-weight: 700; border-radius: 20px;
  padding: 3px 10px;
}
.chip-estado-proceso.pendiente { background: #fff0d6; color: #8a5a00; }
.chip-estado-proceso.aprobado  { background: #e4f3e8; color: #1e7a46; }
.chip-estado-proceso.activo    { background: #26285a; color: #fff; }

/* Alerta */
.alerta-exito {
  display: flex; align-items: center; gap: 8px;
  background: #e4f3e8; border: 1px solid #c9e6d0; color: #1e7a46;
  font-size: 12px; font-weight: 600;
  border-radius: 8px; padding: 10px 14px;
  margin-bottom: 16px;
}
.alerta-exito svg { width: 16px; height: 16px; flex-shrink: 0; }

/* Tarjetas */
.tarjeta {
  background: #f7f7fb;
  border: 1px solid #e2e2ea;
  border-radius: 14px;
  padding: 18px 16px;
  margin-bottom: 14px;
}
.tarjeta h3 { font-size: 14px; font-weight: 700; }
.tarjeta-cabecera { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; }

.boton-editar {
  display: flex; align-items: center; gap: 5px;
  background: #26285a; color: #fff; border: 0;
  border-radius: 6px; padding: 7px 12px;
  font: inherit; font-size: 11px; font-weight: 600; cursor: pointer;
}
.boton-editar svg { width: 14px; height: 14px; }
.boton-editar:hover { background: #1d1f46; }

/* Vista campos */
.campos-vista { margin-top: 14px; display: flex; flex-direction: column; gap: 2px; }
.campo {
  display: flex; justify-content: space-between; align-items: center;
  padding: 11px 0;
  border-bottom: 1px solid #eaeaf2;
}
.campo:last-child { border-bottom: 0; }
.campo-label { font-size: 11px; color: #6b6b7b; }
.campo-valor { font-size: 12px; font-weight: 600; text-align: right; }

/* chips estado */
.chip-estado {
  display: inline-flex; align-items: center; gap: 5px;
  font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 20px;
}
.chip-estado svg { width: 13px; height: 13px; }
.firmado { background: #e4f3e8; color: #1e7a46; }
.pendiente { background: #fff0d6; color: #8a5a00; }

/* Formulario edición */
.campos-form { margin-top: 16px; display: flex; flex-direction: column; gap: 14px; }
.campos-form label { display: flex; flex-direction: column; font-size: 11px; font-weight: 600; color: #6b6b7b; gap: 5px; }
.campos-form input,
.campos-form select {
  padding: 10px 12px;
  border: 1px solid #d5d5dc;
  border-radius: 8px;
  font: inherit; font-size: 13px; color: #26285a;
  background: #fff;
}
.campos-form input:focus,
.campos-form select:focus { outline: 2px solid #26285a; border-color: transparent; }

.botones-form { display: flex; gap: 10px; margin-top: 6px; }
.boton-cancelar {
  flex: 1; padding: 12px; border: 1px solid #d5d5dc; border-radius: 8px;
  background: #fff; color: #26285a; font: inherit; font-size: 12px; font-weight: 600; cursor: pointer;
}
.boton-guardar {
  flex: 2; padding: 12px; border: 0; border-radius: 8px;
  background: #26285a; color: #fff; font: inherit; font-size: 12px; font-weight: 600; cursor: pointer;
}
.boton-guardar:hover { background: #1d1f46; }

/* Versión escritorio */
@media (min-width: 900px) {
  & { background: #fff; }
  .pantalla { max-width: none; }
  .barra-superior { padding: 22px max(32px, calc((100% - 756px) / 2)); }
  .barra-superior h1 { font-size: 20px; }
  .contenido { max-width: 820px; margin: 0 auto; padding: 40px 32px 56px; }
  .avatar-grande { width: 80px; height: 80px; font-size: 28px; }
  .cabecera-perfil h2 { font-size: 26px; }
  .carrera-txt { font-size: 13px; }
  .tarjeta { padding: 24px 22px; }
  .tarjeta h3 { font-size: 16px; }
  .campo-label { font-size: 13px; }
  .campo-valor { font-size: 13px; }
  .campos-form { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .botones-form { grid-column: 1 / -1; }
}

}
</style>
