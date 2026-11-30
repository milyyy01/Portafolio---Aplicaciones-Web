<script setup>
import ResidenteVolverLayout from '@/layouts/ResidenteVolverLayout.vue'
import { ref, reactive, computed } from 'vue'
import { leerIncidencias, guardarIncidencias, generarDescarga, incidenciasAXml } from '@/utils/almacenamiento'
import { leerSesion } from '@/utils/utilidades'

const TEXTO_FOTO = 'Toca para adjuntar una foto'
const formVacio = () => ({ tipo: '', habitacion: '', descripcion: '', urgencia: '' })
const form = reactive(formVacio())
const errores = reactive({ tipo: '', habitacion: '', descripcion: '', urgencia: '', foto: '' })
const inputFoto = ref(null)
const nombreFoto = ref('')
const exito = ref(false)
const lista = ref(leerIncidencias())

const listaInvertida = computed(() => lista.value.slice().reverse())
const textoFoto = computed(() => nombreFoto.value || TEXTO_FOTO)
const fechaLegible = (fecha) => new Date(fecha).toLocaleString('es-EC')

/* Foto (opcional): JPG o PNG, máximo 5MB */
function quitarFoto() {
  if (inputFoto.value) inputFoto.value.value = ''
  nombreFoto.value = ''
}

function elegirFoto(evento) {
  const archivo = evento.target.files[0]
  errores.foto = ''
  if (!archivo) { nombreFoto.value = ''; return }
  if (!/\.(jpe?g|png)$/i.test(archivo.name)) {
    errores.foto = 'Formato no permitido. Sube una imagen JPG o PNG.'
    quitarFoto()
  } else if (archivo.size > 5 * 1024 * 1024) {
    errores.foto = 'La imagen supera los 5MB.'
    quitarFoto()
  } else {
    nombreFoto.value = archivo.name
  }
}

/* Enviar: validar y guardar */
function enviar() {
  exito.value = false
  errores.tipo = form.tipo === '' ? 'Selecciona el tipo de incidencia.' : ''
  errores.habitacion = form.habitacion.trim().length < 2 ? 'Ingresa tu habitación.' : ''
  errores.descripcion = form.descripcion.trim().length < 10 ? 'Describe el problema con al menos 10 caracteres.' : ''
  errores.urgencia = form.urgencia === '' ? 'Selecciona el nivel de urgencia.' : ''
  if (Object.values(errores).some(Boolean)) return

  const nueva = {
    codigo: Date.now().toString(),
    correo: leerSesion()?.correo || '',
    tipo: form.tipo,
    habitacion: form.habitacion.trim(),
    descripcion: form.descripcion.trim(),
    urgencia: form.urgencia,
    foto: nombreFoto.value, // solo se guarda el nombre del archivo
    estado: 'Pendiente',
    fecha: new Date().toISOString()
  }
  const nuevaLista = [...lista.value, nueva]
  if (!guardarIncidencias(nuevaLista)) {
    alert('No se pudo guardar el reporte en el navegador.')
    return
  }
  lista.value = nuevaLista
  exito.value = true
  Object.assign(form, formVacio())
  quitarFoto()
}

function eliminar(codigo) {
  const nuevaLista = lista.value.filter((inc) => inc.codigo !== codigo)
  guardarIncidencias(nuevaLista)
  lista.value = nuevaLista
}

/* Exportar */
function exportarJson() {
  if (lista.value.length === 0) return alert('No existen reportes para exportar.')
  generarDescarga(JSON.stringify(lista.value, null, 2), 'incidencias.json', 'application/json')
}
function exportarXml() {
  if (lista.value.length === 0) return alert('No existen reportes para exportar.')
  generarDescarga(incidenciasAXml(lista.value), 'incidencias.xml', 'application/xml')
}
</script>

<template>
  <ResidenteVolverLayout clase="vista-incidencias" titulo="Reportar incidencia">

      <main class="contenido">
        <form id="formulario" novalidate @submit.prevent="enviar">
          <div class="campo">
            <label for="tipo">Tipo de incidencia</label>
            <select id="tipo" v-model="form.tipo" :class="{ invalido: errores.tipo }" @change="errores.tipo = ''">
              <option value="">Selecciona una opción</option>
              <option>Fontanería</option>
              <option>Electricidad</option>
              <option>Mobiliario</option>
              <option>Limpieza</option>
              <option>Otro</option>
            </select>
            <small class="error" id="error-tipo">{{ errores.tipo }}</small>
          </div>

          <div class="campo">
            <label for="habitacion">Habitación</label>
            <input type="text" id="habitacion" v-model="form.habitacion" :class="{ invalido: errores.habitacion }" @input="errores.habitacion = ''" placeholder="Ej.: 205 · Bloque A">
            <small class="error" id="error-habitacion">{{ errores.habitacion }}</small>
          </div>

          <div class="campo">
            <label for="descripcion">Descripción</label>
            <textarea id="descripcion" v-model="form.descripcion" :class="{ invalido: errores.descripcion }" @input="errores.descripcion = ''" rows="4" placeholder="Ej.: La llave del lavabo gotea constantemente"></textarea>
            <small class="error" id="error-descripcion">{{ errores.descripcion }}</small>
          </div>

          <div class="campo">
            <label for="botonFoto">Foto (opcional)</label>
            <button type="button" class="foto" id="botonFoto" @click="inputFoto.click()">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>
              <span id="textoFoto">{{ textoFoto }}</span>
            </button>
            <input type="file" id="foto" accept=".jpg,.jpeg,.png" hidden ref="inputFoto" @change="elegirFoto">
            <small class="error" id="error-foto">{{ errores.foto }}</small>
          </div>

          <div class="campo">
            <label for="urgencia">Urgencia</label>
            <select id="urgencia" v-model="form.urgencia" :class="{ invalido: errores.urgencia }" @change="errores.urgencia = ''">
              <option value="">Selecciona una opción</option>
              <option>Baja</option>
              <option>Media</option>
              <option>Alta</option>
            </select>
            <small class="error" id="error-urgencia">{{ errores.urgencia }}</small>
          </div>

          <button type="submit" class="boton-principal">Enviar reporte</button>
          <p class="exito" id="mensajeExito" v-if="exito">Reporte guardado correctamente.</p>
        </form>

        <!-- Nuevo: reportes guardados en LocalStorage -->
        <section class="guardadas">
          <h2>Reportes guardados</h2>
          <div class="acciones-datos">
            <button type="button" class="boton-secundario" id="botonJson" @click="exportarJson">Exportar a JSON</button>
            <button type="button" class="boton-secundario" id="botonXml" @click="exportarXml">Exportar a XML</button>
          </div>
          <ul class="lista-incidencias" id="listaIncidencias">
<li v-for="inc in listaInvertida" :key="inc.codigo" class="incidencia-item">
<div class="incidencia-cabecera">
<strong>{{ inc.tipo }} · {{ inc.habitacion }}</strong>
<span :class="['etiqueta-estado', inc.estado === 'Abierta' ? 'abierta' : 'resuelta']">{{ inc.estado }}</span>
</div>
<p>{{ inc.descripcion }}</p>
<small>Urgencia: {{ inc.urgencia }} · {{ fechaLegible(inc.fecha) }}<template v-if="inc.foto"> · Foto: {{ inc.foto }}</template> · Código: {{ inc.codigo }}</small>
<div class="incidencia-botones"><button type="button" @click="eliminar(inc.codigo)">Eliminar</button></div>
</li>
</ul>
          <p class="vacio" id="mensajeVacio" v-if="lista.length === 0">Aún no hay reportes guardados.</p>
        </section>
      </main>
  </ResidenteVolverLayout>
</template>

<style lang="scss">
.vista-incidencias {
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

.campo { margin-bottom: 22px; }
label { display: block; font-size: 11px; font-weight: 600; }

input[type="text"], select, textarea {
  width: 100%;
  margin-top: 8px;
  padding: 14px 12px;
  border: 1px solid var(--borde);
  border-radius: 6px;
  font: inherit;
  font-size: 12px;
  color: var(--azul-oscuro);
  background: #fff;
}
textarea { resize: vertical; min-height: 96px; }
select { appearance: none; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2326285a' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 12px center; padding-right: 32px; }
.invalido { border-color: var(--rojo) !important; }

.foto {
  width: 100%;
  margin-top: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  padding: 38px 14px;
  background: #f4f4f8;
  border: 1.5px dashed #b9b9c8;
  border-radius: 8px;
  font: inherit;
  font-size: 12px;
  color: var(--gris);
  cursor: pointer;
}
.foto svg { width: 22px; height: 22px; color: var(--azul-oscuro); }

.boton-principal {
  width: 100%;
  padding: 15px 0;
  background: var(--azul-oscuro);
  color: #fff;
  border: 0;
  border-radius: 6px;
  font: inherit;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

/* Vista de computadora: formulario en dos columnas */
@media (min-width: 900px) {
  & { background: #fff; }
  .pantalla { max-width: none; }
  .barra-superior { padding: 22px max(32px, calc((100% - 696px) / 2)); }
  .barra-superior h1 { font-size: 20px; }
  .contenido { max-width: 760px; margin: 0 auto; padding: 40px 32px 56px; }
  form { display: grid; grid-template-columns: 1fr 1fr; column-gap: 28px; }
  .campo:nth-child(3), .campo:nth-child(4), .exito { grid-column: 1 / -1; }
  label { font-size: 13px; }
  input[type="text"], select, textarea { font-size: 13px; }
  textarea { min-height: 120px; }
  .foto { padding: 44px 14px; font-size: 13px; }
  .boton-principal { grid-column: 1 / -1; width: 280px; font-size: 13px; }
}

}
</style>
