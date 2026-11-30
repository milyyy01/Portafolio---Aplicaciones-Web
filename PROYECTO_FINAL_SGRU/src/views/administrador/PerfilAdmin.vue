<script setup>
import AdminLayout from '@/layouts/AdminLayout.vue'
import { ref, reactive } from 'vue'
import { leerPerfilAdmin, guardarPerfilAdmin } from '@/utils/datos'

const perfil = reactive(leerPerfilAdmin())
const editando = ref(false)
const guardado = ref(false)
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
  guardarPerfilAdmin({ ...perfil })
  editando.value = false
  guardado.value = true
  setTimeout(() => { guardado.value = false }, 3000)
}
</script>

<template>
  <AdminLayout clase="vista-perfil-admin" pestana="Mi perfil">
    <main class="contenido">

      <div class="cabecera-pagina">
        <div>
          <a href="#/admin/inicio" class="enlace-panel">← Volver al panel</a>
          <h1>Mi perfil</h1>
          <p class="periodo-texto">Administración · Bienestar estudiantil</p>
        </div>
      </div>

      <!-- Alerta guardado -->
      <div class="alerta-exito" v-if="guardado">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg>
        Cambios guardados correctamente.
      </div>

      <div class="columnas">
        <!-- Tarjeta izquierda: avatar + datos -->
        <section class="tarjeta perfil-card">
          <div class="cabecera-perfil">
            <div class="avatar-grande">{{ perfil.iniciales || perfil.nombre.split(' ').map(p=>p[0]).slice(0,2).join('') }}</div>
            <div>
              <h2>{{ perfil.nombre }}</h2>
              <p class="cargo-txt">{{ perfil.cargo }}</p>
              <span class="chip-rol">Administrador</span>
            </div>
          </div>

          <hr class="separador">

          <div v-if="!editando" class="campos-vista">
            <div class="campo"><span class="campo-label">Nombre completo</span><span class="campo-valor">{{ perfil.nombre }}</span></div>
            <div class="campo"><span class="campo-label">Correo institucional</span><span class="campo-valor">{{ perfil.correo }}</span></div>
            <div class="campo"><span class="campo-label">Teléfono</span><span class="campo-valor">{{ perfil.telefono }}</span></div>
            <div class="campo"><span class="campo-label">Cargo</span><span class="campo-valor">{{ perfil.cargo }}</span></div>
            <div class="campo"><span class="campo-label">Departamento</span><span class="campo-valor">{{ perfil.departamento }}</span></div>
          </div>

          <form v-else class="campos-form" @submit.prevent="guardar">
            <label>
              Nombre completo
              <input type="text" v-model="perfil.nombre" required>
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
              Cargo
              <input type="text" v-model="perfil.cargo">
            </label>
            <label>
              Departamento
              <input type="text" v-model="perfil.departamento">
            </label>
            <div class="botones-form">
              <button type="button" class="boton-cancelar" @click="cancelar">Cancelar</button>
              <button type="submit" class="boton-guardar">Guardar cambios</button>
            </div>
          </form>

          <button v-if="!editando" type="button" class="boton-editar" @click="iniciarEdicion">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-6M18.5 2.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4z"/></svg>
            Editar perfil
          </button>
        </section>

        <!-- Tarjeta derecha: estadísticas rápidas -->
        <section class="tarjeta stats-card">
          <h3>Resumen del período</h3>
          <ul class="stats-lista">
            <li>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h6"/></svg>
              <div><strong>47</strong><span>Solicitudes pendientes</span></div>
            </li>
            <li>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18v-7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v7M3 15h18M7 9V6h10v3"/></svg>
              <div><strong>102</strong><span>Residentes activos</span></div>
            </li>
            <li>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18v3h3l6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/></svg>
              <div><strong>8</strong><span>Tickets abiertos</span></div>
            </li>
            <li>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M10 21v-4h4v4"/></svg>
              <div><strong>85 %</strong><span>Ocupación total</span></div>
            </li>
          </ul>
        </section>
      </div>

    </main>
  </AdminLayout>
</template>

<style lang="scss">
.vista-perfil-admin {
& {
  font-family: 'Inter', Arial, sans-serif;
  color: var(--azul-oscuro);
  background: var(--fondo);
}

a { color: inherit; text-decoration: none; }

.barra-superior {
  background: var(--azul-oscuro); color: #fff;
  display: flex; justify-content: space-between; align-items: center;
  padding: 14px 34px;
}

.pestanas {
  background: #fff; border-bottom: 1px solid var(--borde);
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

.contenido { max-width: 1120px; margin: 0 auto; padding: 36px 34px 48px; }

.cabecera-pagina { margin-bottom: 24px; }
.cabecera-pagina h1 { font-size: 26px; font-weight: 800; color: var(--titulo, var(--azul-oscuro)); margin-top: 8px; }
.periodo-texto { font-size: 10px; color: var(--gris); margin-top: 6px; }
.enlace-panel { font-size: 11px; color: var(--gris); }

/* Alerta */
.alerta-exito {
  display: flex; align-items: center; gap: 8px;
  background: #e4f3e8; border: 1px solid #c9e6d0; color: #1e7a46;
  font-size: 12px; font-weight: 600;
  border-radius: 8px; padding: 10px 14px;
  margin-bottom: 20px;
}
.alerta-exito svg { width: 16px; height: 16px; flex-shrink: 0; }

/* Layout */
.columnas { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; align-items: start; }

.tarjeta {
  background: #fff; border: 1px solid var(--borde);
  border-radius: 14px; padding: 24px 22px;
}
.tarjeta h3 { font-size: 16px; font-weight: 700; margin-bottom: 18px; }

/* Cabecera perfil */
.cabecera-perfil { display: flex; align-items: center; gap: 18px; }
.avatar-grande {
  width: 72px; height: 72px; border-radius: 50%;
  background: var(--azul-oscuro, #26285a); color: #fff;
  font-size: 24px; font-weight: 700;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.cabecera-perfil h2 { font-size: 22px; font-weight: 700; line-height: 1.1; }
.cargo-txt { font-size: 12px; color: var(--gris); margin-top: 4px; }
.chip-rol {
  display: inline-block; margin-top: 8px;
  background: #ecebf6; color: #26285a;
  font-size: 10px; font-weight: 700; border-radius: 20px;
  padding: 3px 10px;
}

.separador { border: 0; border-top: 1px solid var(--borde); margin: 20px 0; }

/* Campos vista */
.campos-vista { display: flex; flex-direction: column; gap: 2px; }
.campo {
  display: flex; justify-content: space-between; align-items: center;
  padding: 11px 0; border-bottom: 1px solid #eaeaf2;
}
.campo:last-child { border-bottom: 0; }
.campo-label { font-size: 11px; color: var(--gris); }
.campo-valor { font-size: 12px; font-weight: 600; }

/* Formulario edición */
.campos-form { display: flex; flex-direction: column; gap: 14px; margin-bottom: 14px; }
.campos-form label { display: flex; flex-direction: column; font-size: 11px; font-weight: 600; color: var(--gris); gap: 5px; }
.campos-form input {
  padding: 10px 12px; border: 1px solid var(--borde);
  border-radius: 8px; font: inherit; font-size: 13px;
  color: var(--azul-oscuro); background: #fff;
}
.campos-form input:focus { outline: 2px solid var(--azul-oscuro); border-color: transparent; }

.botones-form { display: flex; gap: 10px; }
.boton-cancelar {
  flex: 1; padding: 12px; border: 1px solid var(--borde); border-radius: 8px;
  background: #fff; color: var(--azul-oscuro); font: inherit; font-size: 12px; font-weight: 600; cursor: pointer;
}
.boton-guardar {
  flex: 2; padding: 12px; border: 0; border-radius: 8px;
  background: var(--azul-oscuro); color: #fff; font: inherit; font-size: 12px; font-weight: 600; cursor: pointer;
}
.boton-guardar:hover { background: #1d1f46; }

.boton-editar {
  display: inline-flex; align-items: center; gap: 6px; margin-top: 20px;
  background: var(--azul-oscuro); color: #fff; border: 0;
  border-radius: 7px; padding: 10px 16px;
  font: inherit; font-size: 12px; font-weight: 700; cursor: pointer;
}
.boton-editar svg { width: 14px; height: 14px; }
.boton-editar:hover { background: #1d1f46; }

/* Stats */
.stats-lista { list-style: none; display: flex; flex-direction: column; gap: 0; }
.stats-lista li {
  display: flex; align-items: center; gap: 14px;
  padding: 14px 0; border-bottom: 1px solid var(--borde);
}
.stats-lista li:last-child { border-bottom: 0; }
.stats-lista li svg { width: 20px; height: 20px; color: var(--gris); flex-shrink: 0; }
.stats-lista li div { flex: 1; }
.stats-lista strong { display: block; font-size: 22px; font-weight: 700; }
.stats-lista span { font-size: 11px; color: var(--gris); margin-top: 2px; display: block; }

@media (max-width: 800px) {
  .columnas { grid-template-columns: 1fr; }
  .contenido, .barra-superior, .pestanas { padding-left: 16px; padding-right: 16px; }
}

}
</style>
