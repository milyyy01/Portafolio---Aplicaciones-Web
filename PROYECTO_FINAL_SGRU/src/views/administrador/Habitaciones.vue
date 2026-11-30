<script setup>
import { ref, computed, nextTick, onMounted, onUnmounted, watch } from 'vue'
import AdminLayout from '@/layouts/AdminLayout.vue'
import {
  leerHabitacionesBloque,
  asignarEstudianteHabitacion,
  leerSolicitudes
} from '@/utils/datos'

const CAPACIDAD = 2

// Bloque activo
const bloque = ref('Bloque B')

// Habitaciones reactivas (se recargan al cambiar bloque)
const habitaciones = ref(leerHabitacionesBloque(bloque.value))

watch(bloque, (nuevoBloque) => {
  habitaciones.value = leerHabitacionesBloque(nuevoBloque)
  // Si la habitación seleccionada ya no existe en el nuevo bloque, resetear
  if (!habitaciones.value.find(h => h.numero === seleccionada.value)) {
    seleccionada.value = habitaciones.value[0]?.numero ?? ''
  }
})

// Computed: stats del bloque actual
const totalResidentesBloque = computed(() =>
  habitaciones.value.reduce((s, h) => s + h.ocupantes, 0)
)
const habitacionesOcupadas = computed(() =>
  habitaciones.value.filter(h => h.ocupantes > 0).length
)

// Estudiantes aprobados (leídos de solicitudes)
const estudiantesAprobados = computed(() => {
  const sols = leerSolicitudes().filter(s => s.estado === 'Aprobada')
  return sols.map(s => ({
    nombre: s.nombre,
    cedula: s.cedula || '',
    correo: s.correo,
    iniciales: s.iniciales,
    detalle: `${s.sede} · Prioridad ${s.prioridad}`
  }))
})

// Estado de selección y modal
const seleccionada = ref(habitaciones.value[0]?.numero ?? '')
const modalAbierto = ref(false)
const buscador = ref(null)
const texto = ref('')
const elegido = ref(null)
const errorModal = ref('')
const mensajeModal = ref('')
const modalExito = ref(false)

const habitacionActual = computed(() =>
  habitaciones.value.find(h => h.numero === seleccionada.value)
)

const filtrados = computed(() => {
  const t = texto.value.trim().toLowerCase()
  return estudiantesAprobados.value.filter(
    e => e.nombre.toLowerCase().includes(t) || e.cedula.includes(t) || e.correo.toLowerCase().includes(t)
  )
})

const detalleModal = computed(() => {
  const h = habitacionActual.value
  if (!h) return ''
  return `Habitación ${h.numero} · ${bloque.value}, piso 2 · ${h.ocupantes} de ${CAPACIDAD} cupos ocupados`
})

async function abrirModal() {
  elegido.value = null
  texto.value = ''
  errorModal.value = ''
  mensajeModal.value = ''
  modalExito.value = false
  modalAbierto.value = true
  await nextTick()
  buscador.value?.focus()
}
function cerrarModal() { modalAbierto.value = false }

function elegirEstudiante(e) {
  elegido.value = e.correo
  errorModal.value = ''
  mensajeModal.value = ''
}

function confirmar() {
  errorModal.value = ''
  mensajeModal.value = ''
  modalExito.value = false
  const h = habitacionActual.value
  if (!elegido.value) {
    errorModal.value = 'Selecciona un estudiante para continuar.'
    return
  }
  if (h.estado === 'mantenimiento') {
    errorModal.value = 'La habitación está en mantenimiento y no se puede asignar.'
    return
  }
  if (h.ocupantes >= CAPACIDAD) {
    errorModal.value = 'La habitación no tiene cupos disponibles.'
    return
  }

  // Guardar asignación real en localStorage
  const exito = asignarEstudianteHabitacion(bloque.value, h.numero, elegido.value)
  if (exito) {
    // Recargar habitaciones del bloque actual
    habitaciones.value = leerHabitacionesBloque(bloque.value)
    modalExito.value = true
    mensajeModal.value = 'Asignación guardada correctamente.'
    setTimeout(() => cerrarModal(), 1800)
  } else {
    errorModal.value = 'No se pudo completar la asignación.'
  }
}

const alEscape = (e) => { if (e.key === 'Escape' && modalAbierto.value) cerrarModal() }
onMounted(() => document.addEventListener('keydown', alEscape))
onUnmounted(() => document.removeEventListener('keydown', alEscape))
</script>


<template>
  <AdminLayout clase="vista-asignar-habitaciones" pestana="Habitaciones">

    <main class="contenido">
      <div class="cabecera-pagina">
        <div>
          <a href="#/admin/inicio" class="enlace-panel">&larr; Volver al panel</a>
          <h1>Habitaciones</h1>
          <p class="periodo-texto">Período 2026-2 · Bienestar estudiantil</p>
        </div>
        <select id="selectorBloque" class="selector-bloque" aria-label="Bloque" v-model="bloque">
          <option>Bloque A</option>
          <option>Bloque B</option>
          <option>Bloque C</option>
        </select>
      </div>

      <p class="bloque-piso" id="textoBloque">{{ bloque }} - Piso 2</p>
      <div class="stats-bloque">
        <span>Residentes: <strong>{{ totalResidentesBloque }}</strong></span>
        <span class="sep">·</span>
        <span>Habitaciones con residentes: <strong>{{ habitacionesOcupadas }}</strong></span>
      </div>

      <ul class="leyenda">
        <li><span class="cuadro verde">&minus;</span>Disponible</li>
        <li><span class="cuadro roja">&minus;</span>Ocupada</li>
        <li><span class="cuadro amarilla">&minus;</span>En mantenimiento</li>
      </ul>

      <section class="cuadricula" id="cuadricula">
        <button v-for="h in habitaciones" :key="h.numero" type="button"
          :class="['habitacion', h.estado, { seleccionada: h.numero === seleccionada }]"
          @click="seleccionada = h.numero">
          <span>Habitación {{ h.numero }}</span><strong>{{ h.etiqueta }}</strong>
        </button>
      </section>

      <div class="seleccion">
        <p>Habitación seleccionada: <span id="textoSeleccion">{{ seleccionada }}</span></p>
        <button type="button" class="boton-asignar" id="botonAsignar" @click="abrirModal">Asignar estudiante</button>
      </div>
    </main>

    <!-- Ventana: asignar estudiante a la habitación -->
    <div class="fondo-modal" id="modal" v-if="modalAbierto" @click.self="cerrarModal">
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="tituloModal">
        <button type="button" class="cerrar" id="botonCerrar" aria-label="Cerrar" @click="cerrarModal">&times;</button>
        <h2 id="tituloModal">Asignar estudiante</h2>
        <p class="modal-detalle" id="detalleModal">{{ detalleModal }}</p>

        <label for="buscador" class="modal-etiqueta">Buscar estudiante aprobado</label>
        <input type="text" id="buscador" ref="buscador" v-model="texto" placeholder="Nombre o cédula" autocomplete="off">

        <ul class="lista-estudiantes" id="listaEstudiantes">
          <li v-for="e in filtrados" :key="e.correo">
            <button type="button" class="estudiante" :class="{ elegido: elegido === e.correo }" @click="elegirEstudiante(e)">
              <span class="avatar">{{ e.iniciales }}</span>
              <span class="datos"><strong>{{ e.nombre }}</strong><small>{{ e.detalle }}</small></span>
              <svg class="marca-ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg>
            </button>
          </li>
        </ul>
        <p class="sin-resultados" id="sinResultados" v-if="filtrados.length === 0">No se encontraron estudiantes aprobados.</p>
        <small class="error" id="errorModal">{{ errorModal }}</small>
        <p class="exito" id="mensajeModal" v-if="mensajeModal">{{ mensajeModal }}</p>

        <div class="modal-botones">
          <button type="button" class="boton-cancelar" id="botonCancelar" @click="cerrarModal">Cancelar</button>
          <button type="button" class="boton-confirmar" id="botonConfirmar" @click="confirmar">Confirmar asignación</button>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<style lang="scss">
.vista-asignar-habitaciones {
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

.error { display: block; color: #c0392b; font-size: 11px; margin-top: 6px; }
.error:empty { display: none; }
.exito { font-size: 11px; color: #1e7a46; margin-top: 12px; }

.selector-bloque {
  appearance: none;
  background: var(--lila-claro) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 24 24'%3E%3Cpath d='M4 8h16l-8 10z' fill='%2326285a'/%3E%3C/svg%3E") no-repeat right 12px center;
  color: #5b4fa5; border: 0; border-radius: 6px;
  font: inherit; font-size: 10px; font-weight: 600;
  padding: 11px 34px 11px 16px; cursor: pointer;
}

.bloque-piso { font-size: 8px; font-weight: 600; color: #5a5a6e; margin-top: 22px; }
.stats-bloque { display: flex; align-items: center; gap: 10px; font-size: 11px; color: #5a5a6e; margin-top: 6px; }
.stats-bloque strong { color: var(--azul-oscuro); font-weight: 700; }
.stats-bloque .sep { color: #c0c0cc; }


.leyenda { list-style: none; display: flex; gap: 64px; margin-top: 18px; font-size: 12px; }
.leyenda li { display: flex; align-items: center; gap: 8px; }
.cuadro { width: 16px; height: 16px; border-radius: 3px; color: #fff; font-size: 12px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; line-height: 1; }
.cuadro.verde { background: #16922c; }
.cuadro.roja { background: #8f141b; }
.cuadro.amarilla { background: #ffcc00; color: #5a4400; }

.cuadricula { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-top: 26px; }
.habitacion {
  text-align: left; border: 0; border-radius: 10px; padding: 18px 16px;
  cursor: pointer; display: block; width: 100%;
}
.habitacion span { display: block; font-size: 14px; }
.habitacion strong { display: block; font-size: 24px; font-weight: 700; margin-top: 6px; }
.habitacion.disponible { background: #16922c; color: #fff; }
.habitacion.ocupada { background: #8f141b; color: #fff; }
.habitacion.mantenimiento { background: #ffcc00; color: #223468; }
.habitacion.seleccionada { outline: 3px solid var(--azul-oscuro); outline-offset: 2px; }

.seleccion { margin-top: 56px; padding-top: 14px; border-top: 3px solid var(--azul-oscuro); width: 40%; font-size: 12px; }
.boton-asignar {
  margin-top: 18px; background: #54548a; color: #fff; border: 0;
  border-radius: 6px; padding: 10px 14px; font-size: 11px; font-weight: 700; cursor: pointer;
}
.boton-asignar:hover { background: #46467a; }

/* Ventana modal */
.fondo-modal { position: fixed; inset: 0; background: rgba(20, 22, 50, .5); display: flex; align-items: center; justify-content: center; padding: 16px; overflow-y: auto; }
.modal { position: relative; background: #fff; width: 100%; max-width: 560px; border-radius: 16px; padding: 30px 30px 26px; }
.cerrar { position: absolute; top: 22px; right: 26px; background: none; border: 0; font-size: 30px; line-height: 1; color: var(--azul-oscuro); cursor: pointer; }
.modal h2 { font-size: 26px; font-weight: 700; }
.modal-detalle { font-size: 13px; color: var(--gris); margin-top: 16px; }
.modal-etiqueta { display: block; font-size: 14px; font-weight: 700; margin-top: 24px; }
.modal input[type="text"] {
  width: 100%; margin-top: 12px; padding: 18px 16px;
  border: 1px solid var(--borde); border-radius: 10px;
  font: inherit; font-size: 15px; color: var(--azul-oscuro);
}

.lista-estudiantes { list-style: none; margin-top: 22px; display: flex; flex-direction: column; gap: 10px; }
.estudiante {
  width: 100%; display: flex; align-items: center; gap: 16px; text-align: left;
  background: #fff; border: 1px solid var(--borde); border-radius: 10px;
  padding: 14px 16px; color: var(--azul-oscuro); cursor: pointer;
}
.estudiante .avatar { width: 44px; height: 44px; border-radius: 50%; background: #f1f1f7; color: #5a5a6e; font-size: 14px; font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.estudiante .datos { flex: 1; }
.estudiante strong { display: block; font-size: 16px; }
.estudiante small { display: block; font-size: 13px; color: var(--gris); margin-top: 6px; }
.marca-ok { width: 20px; height: 20px; visibility: hidden; }
.estudiante.elegido { background: #ecebf6; border: 2px solid var(--azul-oscuro); }
.estudiante.elegido .avatar { background: var(--azul-oscuro); color: #fff; }
.estudiante.elegido .marca-ok { visibility: visible; }
.sin-resultados { font-size: 13px; color: var(--gris); margin-top: 18px; }

.modal .error { font-size: 12px; margin-top: 14px; }
.modal .exito { font-size: 12px; }
.modal-botones { display: flex; gap: 16px; margin-top: 22px; padding-top: 22px; border-top: 1px solid var(--borde); }
.boton-cancelar, .boton-confirmar { padding: 18px 0; border-radius: 8px; font-size: 16px; font-weight: 700; cursor: pointer; }
.boton-cancelar { width: 36%; background: #fff; border: 1px solid var(--borde); color: var(--azul-oscuro); }
.boton-confirmar { flex: 1; background: #26285a; border: 0; color: #fff; }
.boton-confirmar:hover { background: #1d1f46; }

@media (max-width: 800px) {
  .cuadricula { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .habitacion { padding: 14px 12px; }
  .habitacion strong { font-size: 17px; }
  .leyenda { flex-wrap: wrap; gap: 14px 28px; }
  .seleccion { width: 100%; }
  .contenido, .barra-superior, .pestanas { padding-left: 16px; padding-right: 16px; }
  .modal { padding: 22px 18px; }
  .modal h2 { font-size: 22px; }
}

}
</style>
