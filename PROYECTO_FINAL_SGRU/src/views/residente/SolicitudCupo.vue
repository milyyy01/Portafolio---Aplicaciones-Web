<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { irA } from '@/utils/navegacion'
import { FORMATO_CORREO, FORMATO_CORREO_ULEAM, MENSAJE_CORREO_ULEAM, leerSesion } from '@/utils/utilidades'
import { geocodificarLugar, calcularPuntajeTotal } from '@/services/geoService'
import { enviarSolicitud } from '@/utils/datos'

const TOTAL = 4
const NOMBRES_PASOS = ['Datos personales', 'Ficha socioeconómica', 'Documentos adjuntos', 'Revisión y envío']
const SUBTITULOS = ['Ficha socioeconómica', 'Ficha socioeconómica', 'Documentos adjuntos', 'Revisión y envío']
const TITULOS_DOC = { cedula: 'Cédula de identidad', matricula: 'Certificado de matrícula', socioeconomico: 'Certificado socioeconómico', discapacidad: 'Carnet de discapacidad' }

const paso = ref(1)
const exito = ref(false)
const form = reactive({
  nombres: '', apellidos: '', cedula: '', nacimiento: '', correo: leerSesion()?.correo || '', telefono: '', carrera: '', sede: '',
  canton: '', distancia: '', beca: '', tipoBeca: '', ingreso: '', dependientes: '', discapacidad: '', vivienda: '',
  declaroVeraz: false, aceptoLopd: false
})
const errores = reactive(Object.fromEntries(Object.keys(form).map((k) => [k, ''])))
// Quita el error de un campo apenas la persona lo corrige
Object.keys(form).forEach((k) => watch(() => form[k], () => { errores[k] = '' }))

const v = (k) => String(form[k]).trim()
const hayError = (claves) => claves.some((k) => errores[k])

/* Validaciones por paso */
const SOLO_LETRAS = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' ]{2,}$/

function validarPaso1() {
  errores.nombres = SOLO_LETRAS.test(v('nombres')) ? '' : 'Ingresa tus nombres completos (solo letras).'
  errores.apellidos = SOLO_LETRAS.test(v('apellidos')) ? '' : 'Ingresa tus apellidos completos (solo letras).'
  errores.cedula = /^\d{10}$/.test(v('cedula')) ? '' : 'La cédula debe tener 10 dígitos.'
  errores.nacimiento = v('nacimiento') === '' ? 'Selecciona tu fecha de nacimiento.'
    : new Date(v('nacimiento')) > new Date() ? 'La fecha no puede ser futura.' : ''
  errores.correo = v('correo') === '' ? 'Ingresa tu correo institucional.'
    : !FORMATO_CORREO.test(v('correo')) ? 'El correo no tiene un formato válido.'
    : !FORMATO_CORREO_ULEAM.test(v('correo')) ? MENSAJE_CORREO_ULEAM : ''
  errores.telefono = /^09\d{8}$/.test(v('telefono')) ? '' : 'Ingresa un celular válido de 10 dígitos (09...).'
  errores.carrera = v('carrera') === '' ? 'Selecciona tu carrera.' : ''
  errores.sede = v('sede') === '' ? 'Selecciona tu sede o extensión.' : ''
  return !hayError(['nombres', 'apellidos', 'cedula', 'nacimiento', 'correo', 'telefono', 'carrera', 'sede'])
}

function validarPaso2() {
  const opcion = 'Selecciona una opción.'
  errores.canton = v('canton').length < 3 ? 'Ingresa tu cantón o ciudad de procedencia.' : ''
  errores.distancia = v('distancia') === '' ? 'Escribe tu cantón para calcular la distancia automáticamente.' : ''
  errores.beca = v('beca') === '' ? 'Indica si tienes beca activa.' : ''
  errores.tipoBeca = form.beca === 'Sí' && v('tipoBeca') === '' ? 'Selecciona el tipo de beca.' : ''
  errores.ingreso = v('ingreso') === '' ? opcion : ''
  const dep = v('dependientes')
  errores.dependientes = dep === '' || !/^\d+$/.test(dep) || Number(dep) > 20 ? 'Ingresa un número entre 0 y 20.' : ''
  errores.discapacidad = v('discapacidad') === '' ? opcion : ''
  errores.vivienda = v('vivienda') === '' ? opcion : ''
  return !hayError(['canton', 'distancia', 'beca', 'tipoBeca', 'ingreso', 'dependientes', 'discapacidad', 'vivienda'])
}

function validarPaso3() {
  const requeridos = ['cedula', 'matricula', 'socioeconomico']
  if (aplicaCarnet.value) requeridos.push('discapacidad')
  requeridos.forEach((k) => { if (!archivos[k]) errorDoc[k] = 'Adjunta este documento.' })
  return !requeridos.some((k) => errorDoc[k])
}

function validarPaso4() {
  errores.declaroVeraz = form.declaroVeraz ? '' : 'Debes declarar que la información es verídica.'
  errores.aceptoLopd = form.aceptoLopd ? '' : 'Debes aceptar la política de tratamiento de datos.'
  return !hayError(['declaroVeraz', 'aceptoLopd'])
}

const validar = { 1: validarPaso1, 2: validarPaso2, 3: validarPaso3, 4: validarPaso4 }

/* Pasos */
function irPaso(numero) {
  paso.value = numero
  exito.value = false
  window.scrollTo(0, 0)
}
function siguiente() {
  if (!validar[paso.value]()) return
  if (paso.value < TOTAL) { irPaso(paso.value + 1); return }
  // Guardar la solicitud en localStorage (visible para el admin)
  const idSolicitud = enviarSolicitud(
    { ...form },
    geoData.value?.distanciaKm ?? null,
    puntajeTotal.value ?? null
  )
  if (!idSolicitud) {
    errores.correo = 'Esta cuenta ya tiene una solicitud registrada.'
    return
  }
  exito.value = true
  setTimeout(() => irA('/residente/inicio'), 1800)
}
function atras() { if (paso.value > 1) irPaso(paso.value - 1) }

/* Ficha socioeconómica */
watch(() => form.beca, (beca) => { if (beca !== 'Sí') form.tipoBeca = '' })
const aplicaCarnet = computed(() => form.discapacidad === 'Sí')
watch(aplicaCarnet, (aplica) => { if (!aplica) quitar('discapacidad') })

/* ── Geocodificación (OpenStreetMap Nominatim) ───────────────── */
const geoEstado   = ref('idle')   // 'idle' | 'cargando' | 'ok' | 'error'
const geoData     = ref(null)     // { distanciaKm, etiquetaRango, lugarNombre, prioridad }
let   geoTimer    = null

watch(() => form.canton, (canton) => {
  clearTimeout(geoTimer)
  geoData.value   = null
  if (canton.trim().length < 3) { geoEstado.value = 'idle'; return }
  geoEstado.value = 'cargando'
  geoTimer = setTimeout(async () => {
    const resultado = await geocodificarLugar(canton.trim())
    if (resultado) {
      geoEstado.value  = 'ok'
      geoData.value    = resultado
      form.distancia   = resultado.etiquetaRango   // auto-rellena el campo
    } else {
      geoEstado.value  = 'error'
      form.distancia   = ''
    }
  }, 750)   // debounce 750 ms
})

// Puntaje total reactivo (se recalcula al cambiar campos del paso 2)
const puntajeTotal = computed(() =>
  calcularPuntajeTotal({
    distanciaKm:  geoData.value?.distanciaKm ?? 0,
    beca:         form.beca,
    ingreso:      form.ingreso,
    dependientes: form.dependientes,
    discapacidad: form.discapacidad
  })
)

/* Documentos */
const archivos = reactive({ cedula: null, matricula: null, socioeconomico: null, discapacidad: null })
const errorDoc = reactive({ cedula: '', matricula: '', socioeconomico: '', discapacidad: '' })
const entradas = {}  // referencias a los <input type="file">

const formatearTamano = (bytes) => bytes < 1024 * 1024
  ? Math.max(1, Math.round(bytes / 1024)) + ' KB'
  : (bytes / (1024 * 1024)).toFixed(1) + ' MB'
const etiquetaArchivo = (k) => archivos[k] ? `${archivos[k].name} · ${formatearTamano(archivos[k].size)}` : ''

function quitar(k) {
  archivos[k] = null
  if (entradas[k]) entradas[k].value = ''
  errorDoc[k] = ''
}

function cambiar(k, evento) {
  const archivo = evento.target.files[0]
  if (!archivo) return
  errorDoc[k] = ''
  if (!/\.(pdf|jpe?g)$/i.test(archivo.name)) {
    errorDoc[k] = 'Formato no permitido. Sube un PDF o JPG.'
    evento.target.value = ''
  } else if (archivo.size > 5 * 1024 * 1024) {
    errorDoc[k] = 'El archivo supera los 5MB.'
    evento.target.value = ''
  } else {
    archivos[k] = archivo
  }
}

/* Resumen */
const docsSubidos = computed(() =>
  Object.keys(TITULOS_DOC).filter((k) => archivos[k]).map((k) => ({ clave: k, titulo: TITULOS_DOC[k] })))
</script>

<template>
  <div class="vista vista-solicitud-cupo rol-residente">
  <div class="pantalla">

      <header class="barra-superior">
        <div class="logo">
          <svg class="logo-icono" viewBox="0 0 40 40" aria-hidden="true">
            <circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" stroke-width="2"/>
            <circle cx="20" cy="16" r="6" fill="currentColor"/>
            <path d="M8 32c2-7 8-9 12-9s10 2 12 9" fill="currentColor"/>
          </svg>
          <span class="logo-texto">Uleam</span>
        </div>
        <span class="nombre-sistema">SGRU</span>
      </header>

      <main class="contenido">
        <h1>Solicitud de cupo</h1>
        <p class="subtitulo" id="subtitulo">{{ SUBTITULOS[paso - 1] }}</p>

        <div class="progreso" id="progreso" :class="{ claro: paso === 3 }">
          <div class="barras"><span v-for="n in TOTAL" :key="n" :class="{ hecha: n <= paso }"></span></div>
          <p id="textoPaso">Paso {{ paso }} de {{ TOTAL }} · {{ NOMBRES_PASOS[paso - 1] }}</p>
        </div>

        <form id="formulario" novalidate @submit.prevent>

          <!-- Paso 1: Datos personales -->
          <section class="seccion" v-show="paso === 1">
            <div class="campo">
              <label for="nombres">Nombres completos</label>
              <input type="text" id="nombres" v-model="form.nombres" :class="{ invalido: errores.nombres }" placeholder="Ej.: Camila Valentina">
              <small class="error" id="error-nombres">{{ errores.nombres }}</small>
            </div>
            <div class="campo">
              <label for="apellidos">Apellidos completos</label>
              <input type="text" id="apellidos" v-model="form.apellidos" :class="{ invalido: errores.apellidos }" placeholder="Ej.: Zambrano Loor">
              <small class="error" id="error-apellidos">{{ errores.apellidos }}</small>
            </div>
            <div class="fila">
              <div class="campo">
                <label for="cedula">Cédula</label>
                <input type="text" id="cedula" v-model="form.cedula" :class="{ invalido: errores.cedula }" inputmode="numeric" maxlength="10" placeholder="Ej.: 1312345678">
                <small class="error" id="error-cedula">{{ errores.cedula }}</small>
              </div>
              <div class="campo">
                <label for="nacimiento">Nacimiento</label>
                <input type="date" id="nacimiento" v-model="form.nacimiento" :class="{ invalido: errores.nacimiento }">
                <small class="error" id="error-nacimiento">{{ errores.nacimiento }}</small>
              </div>
            </div>
            <div class="campo">
              <label for="correo">Correo institucional</label>
              <input type="email" id="correo" v-model="form.correo" readonly :class="{ invalido: errores.correo }" placeholder="Ej.: czambrano@live.uleam.edu.ec">
              <small class="error" id="error-correo">{{ errores.correo }}</small>
            </div>
            <div class="campo">
              <label for="telefono">Teléfono celular</label>
              <input type="tel" id="telefono" v-model="form.telefono" :class="{ invalido: errores.telefono }" inputmode="numeric" maxlength="10" placeholder="Ej.: 0991234567">
              <small class="error" id="error-telefono">{{ errores.telefono }}</small>
            </div>
            <div class="campo">
              <label for="carrera">Carrera</label>
              <select id="carrera" v-model="form.carrera" :class="{ invalido: errores.carrera }">
                <option value="">Ej.: Ingeniería en Sistemas</option>
                <option>Ingeniería en Sistemas</option>
                <option>Ingeniería en Software</option>
                <option>Arquitectura</option>
                <option>Derecho</option>
                <option>Enfermería</option>
                <option>Medicina</option>
                <option>Psicología</option>
                <option>Administración de Empresas</option>
                <option>Contabilidad y Auditoría</option>
              </select>
              <small class="error" id="error-carrera">{{ errores.carrera }}</small>
            </div>
            <div class="campo">
              <label for="sede">Sede / extensión</label>
              <select id="sede" v-model="form.sede" :class="{ invalido: errores.sede }">
                <option value="">Ej.: Manta (matriz)</option>
                <option>Manta (matriz)</option>
                <option>Chone</option>
                <option>El Carmen</option>
                <option>Pedernales</option>
                <option>Bahía de Caráquez</option>
                <option>Tosagua</option>
                <option>Flavio Alfaro</option>
              </select>
              <small class="error" id="error-sede">{{ errores.sede }}</small>
            </div>
          </section>

          <!-- Paso 2: Ficha socioeconómica -->
          <section class="seccion" v-show="paso === 2">
            <div class="campo">
              <label for="canton">Cantón/ciudad de procedencia</label>
              <div class="canton-wrapper">
                <input type="text" id="canton" v-model="form.canton" :class="{ invalido: errores.canton }" placeholder="Ej.: Pedernales" autocomplete="off">
                <span v-if="geoEstado === 'cargando'" class="geo-spinner" aria-label="Calculando"></span>
              </div>
              <small class="error" id="error-canton">{{ errores.canton }}</small>

              <!-- Resultado de geocodificación -->
              <div v-if="geoEstado === 'cargando'" class="geo-estado geo-cargando">
                Calculando distancia a ULEAM Manta…
              </div>
              <div v-else-if="geoEstado === 'ok' && geoData" class="geo-estado geo-ok">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2C8.1 2 5 5.1 5 9c0 5.3 7 13 7 13s7-7.7 7-13c0-3.9-3.1-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/></svg>
                <div class="geo-info">
                  <span class="geo-lugar">{{ geoData.lugarNombre }}</span>
                  <span class="geo-km">{{ geoData.distanciaKm }} km hasta ULEAM Manta</span>
                </div>
                <span :class="['geo-prioridad', geoData.prioridad.color]">Prioridad {{ geoData.prioridad.nivel }}</span>
              </div>
              <div v-else-if="geoEstado === 'error'" class="geo-estado geo-error">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01"/></svg>
                No se encontró “{{ form.canton }}” en Ecuador. Verifica el nombre.
              </div>
            </div>

            <!-- Distancia (auto-rellenada o manual si falla geo) -->
            <div class="campo">
              <label for="distancia">Distancia aproximada al campus</label>
              <select id="distancia" v-model="form.distancia" :class="{ invalido: errores.distancia }" :disabled="geoEstado === 'ok'">
                <option value="">Selecciona una opción</option>
                <option>Menos de 50 km</option>
                <option>Entre 50 y 100 km</option>
                <option>Entre 100 y 200 km</option>
                <option>Más de 200 km</option>
              </select>
              <small v-if="geoEstado === 'ok'" class="geo-auto-txt">✓ Calculado automáticamente con OpenStreetMap</small>
              <small class="error" id="error-distancia">{{ errores.distancia }}</small>
            </div>
            <div class="campo">
              <span class="etiqueta">¿Tienes beca activa?</span>
              <div class="opciones">
                <label class="opcion"><input type="radio" name="beca" value="Sí" v-model="form.beca"><span>Sí</span></label>
                <label class="opcion"><input type="radio" name="beca" value="No" v-model="form.beca"><span>No</span></label>
              </div>
              <small class="error" id="error-beca">{{ errores.beca }}</small>
            </div>
            <div class="campo" id="campoTipoBeca" v-if="form.beca === 'Sí'">
              <label for="tipoBeca">Tipo de beca</label>
              <select id="tipoBeca" v-model="form.tipoBeca" :class="{ invalido: errores.tipoBeca }">
                <option value="">Selecciona una opción</option>
                <option>Excelencia académica</option>
                <option>Socioeconómica</option>
                <option>Deportiva</option>
                <option>Cultural</option>
                <option>Otra</option>
              </select>
              <small class="error" id="error-tipoBeca">{{ errores.tipoBeca }}</small>
            </div>
            <div class="campo">
              <label for="ingreso">Ingreso familiar mensual aproximado</label>
              <select id="ingreso" v-model="form.ingreso" :class="{ invalido: errores.ingreso }">
                <option value="">Selecciona una opción</option>
                <option>Menor a 1 SBU</option>
                <option>Entre 1 y 2 SBU</option>
                <option>Entre 2 y 3 SBU</option>
                <option>Mayor a 3 SBU</option>
              </select>
              <small class="error" id="error-ingreso">{{ errores.ingreso }}</small>
            </div>
            <div class="campo">
              <label for="dependientes">Número de dependientes en el hogar</label>
              <input type="number" id="dependientes" v-model="form.dependientes" :class="{ invalido: errores.dependientes }" min="0" max="20" placeholder="Ej.: 3">
              <small class="error" id="error-dependientes">{{ errores.dependientes }}</small>
            </div>
            <div class="campo">
              <span class="etiqueta">¿Tienes alguna discapacidad o condición de salud relevante?</span>
              <div class="opciones">
                <label class="opcion"><input type="radio" name="discapacidad" value="Sí" v-model="form.discapacidad"><span>Sí</span></label>
                <label class="opcion"><input type="radio" name="discapacidad" value="No" v-model="form.discapacidad"><span>No</span></label>
              </div>
              <small class="error" id="error-discapacidad">{{ errores.discapacidad }}</small>
            </div>
            <div class="campo">
              <label for="vivienda">Situación de vivienda actual</label>
              <select id="vivienda" v-model="form.vivienda" :class="{ invalido: errores.vivienda }">
                <option value="">Selecciona una opción</option>
                <option>Vivo con familiares</option>
                <option>Arriendo</option>
                <option>Vivienda propia</option>
                <option>Vivienda compartida</option>
                <option>Otra</option>
              </select>
              <small class="error" id="error-vivienda">{{ errores.vivienda }}</small>
            </div>
          </section>

          <!-- Paso 3: Documentos adjuntos -->
          <section class="seccion" v-show="paso === 3">
            <p class="formatos">Formatos permitidos: PDF o JPG · Máx. 5MB por archivo</p>

            <div class="documento">
              <div class="doc-cargado" v-if="archivos.cedula">
                <svg class="icono-archivo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>
                <div class="doc-textos"><strong>Cédula de identidad</strong><span class="doc-nombre">{{ etiquetaArchivo('cedula') }}</span></div>
                <button type="button" class="doc-quitar" aria-label="Quitar archivo" @click="quitar('cedula')">&times;</button>
              </div>
              <button type="button" class="doc-vacio" v-if="!archivos.cedula" @click="entradas.cedula.click()">
                <svg class="icono-subir" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M5 20h14"/></svg>
                <strong>Cédula de identidad</strong>
                <span>Toca para subir archivo</span>
              </button>
              <input type="file" accept=".pdf,.jpg,.jpeg" hidden :ref="el => (entradas.cedula = el)" @change="cambiar('cedula', $event)">
              <small class="error">{{ errorDoc.cedula }}</small>
            </div>

            <div class="documento">
              <div class="doc-cargado" v-if="archivos.matricula">
                <svg class="icono-archivo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>
                <div class="doc-textos"><strong>Certificado de matrícula</strong><span class="doc-nombre">{{ etiquetaArchivo('matricula') }}</span></div>
                <button type="button" class="doc-quitar" aria-label="Quitar archivo" @click="quitar('matricula')">&times;</button>
              </div>
              <button type="button" class="doc-vacio" v-if="!archivos.matricula" @click="entradas.matricula.click()">
                <svg class="icono-subir" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M5 20h14"/></svg>
                <strong>Certificado de matrícula</strong>
                <span>Toca para subir archivo</span>
              </button>
              <input type="file" accept=".pdf,.jpg,.jpeg" hidden :ref="el => (entradas.matricula = el)" @change="cambiar('matricula', $event)">
              <small class="error">{{ errorDoc.matricula }}</small>
            </div>

            <div class="documento">
              <div class="doc-cargado" v-if="archivos.socioeconomico">
                <svg class="icono-archivo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>
                <div class="doc-textos"><strong>Certificado socioeconómico</strong><span class="doc-nombre">{{ etiquetaArchivo('socioeconomico') }}</span></div>
                <button type="button" class="doc-quitar" aria-label="Quitar archivo" @click="quitar('socioeconomico')">&times;</button>
              </div>
              <button type="button" class="doc-vacio" v-if="!archivos.socioeconomico" @click="entradas.socioeconomico.click()">
                <svg class="icono-subir" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M5 20h14"/></svg>
                <strong>Certificado socioeconómico</strong>
                <span>Toca para subir archivo</span>
              </button>
              <input type="file" accept=".pdf,.jpg,.jpeg" hidden :ref="el => (entradas.socioeconomico = el)" @change="cambiar('socioeconomico', $event)">
              <small class="error">{{ errorDoc.socioeconomico }}</small>
            </div>

            <div :class="['documento', { inactivo: !aplicaCarnet }]">
              <div class="doc-cargado" v-if="archivos.discapacidad">
                <svg class="icono-archivo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>
                <div class="doc-textos"><strong>Carnet de discapacidad</strong><span class="doc-nombre">{{ etiquetaArchivo('discapacidad') }}</span></div>
                <button type="button" class="doc-quitar" aria-label="Quitar archivo" @click="quitar('discapacidad')">&times;</button>
              </div>
              <button type="button" class="doc-vacio" v-if="!archivos.discapacidad" :disabled="!aplicaCarnet" @click="entradas.discapacidad.click()">
<svg class="icono-subir" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path v-if="aplicaCarnet" d="M12 16V4M7 9l5-5 5 5M5 20h14"/><template v-else><circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/></template></svg>
<span>{{ aplicaCarnet ? 'Toca para subir archivo' : 'No aplica según tus respuestas' }}</span>
</button>
              <input type="file" accept=".pdf,.jpg,.jpeg" hidden :ref="el => (entradas.discapacidad = el)" @change="cambiar('discapacidad', $event)">
              <small class="error">{{ errorDoc.discapacidad }}</small>
            </div>
          </section>

          <!-- Paso 4: Revisión y envío -->
          <section class="seccion" v-show="paso === 4">
            <div class="resumen">
              <div class="resumen-cabecera"><h2>Datos personales</h2><button type="button" class="editar" @click="irPaso(1)">Editar</button></div>
              <div class="resumen-cuerpo">
                <p id="resNombre">{{ v('nombres') }} {{ v('apellidos') }} · {{ v('cedula') }}</p>
                <p id="resCarrera">{{ v('carrera') }} · {{ v('sede') }}</p>
              </div>
            </div>
            <div class="resumen">
              <div class="resumen-cabecera"><h2>Ficha socioeconómica</h2><button type="button" class="editar" @click="irPaso(2)">Editar</button></div>
              <div class="resumen-cuerpo">
                <p id="resCanton">{{ v('canton') }}</p>
                <p id="resBeca">{{ form.beca === 'Sí' ? 'Beca activa: ' + v('tipoBeca') : 'Beca activa: No' }}</p>
                <p id="resIngreso">Ingreso familiar: {{ v('ingreso') }}</p>
              </div>
            </div>
            <div class="resumen">
              <div class="resumen-cabecera"><h2>Documentos</h2><button type="button" class="editar" @click="irPaso(3)">Editar</button></div>
              <ul class="resumen-cuerpo lista-docs" id="resDocumentos"><li v-for="d in docsSubidos" :key="d.clave">{{ d.titulo }}</li></ul>
            </div>

            <label class="declaracion">
              <input type="checkbox" id="declaroVeraz" v-model="form.declaroVeraz">
              <span>Declaro que la información proporcionada es verídica.</span>
            </label>
            <small class="error" id="error-declaroVeraz">{{ errores.declaroVeraz }}</small>
            <label class="declaracion">
              <input type="checkbox" id="aceptoLopd" v-model="form.aceptoLopd">
              <span>He leído y acepto la <a href="#" id="enlaceLopd">política de tratamiento de datos personales (LOPD).</a></span>
            </label>
            <small class="error" id="error-aceptoLopd">{{ errores.aceptoLopd }}</small>
            <p class="exito" id="mensajeExito" v-if="exito">Solicitud validada correctamente. El envío aún no está disponible.</p>
          </section>
        </form>
      </main>

      <footer class="pie-pagina">
        <button type="button" class="boton boton-atras" id="botonAtras" v-if="paso > 1" @click="atras">&larr; Atrás</button>
        <button type="button" class="boton boton-siguiente" id="botonSiguiente" @click="siguiente">{{ paso === TOTAL ? 'Enviar solicitud' : 'Siguiente' }}</button>
      </footer>
    </div>
  </div>
</template>

<style lang="scss">
.vista-solicitud-cupo {
& {
  --azul-oscuro: #26285a;
  --lila: #8785b0;
  --lila-claro: #f1f1f7;
  --texto: #26285a;
  --borde: #d5d5dc;
  --rojo: #c0392b;
}

& {
  font-family: 'Inter', Arial, sans-serif;
  color: var(--texto);
  background: #eceef3;
}

.pantalla {
  max-width: 480px;
  min-height: 100vh;
  margin: 0 auto;
  background: #fff;
  display: flex;
  flex-direction: column;
}

/* Barra superior */
.barra-superior {
  background: var(--azul-oscuro);
  color: #fff;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 20px;
}
.logo { display: inline-flex; flex-direction: column; align-items: center; }
.logo-icono { width: 16px; height: 16px; }
.logo-texto { font-size: 15px; font-weight: 700; letter-spacing: -0.5px; line-height: 1; }
.nombre-sistema { font-size: 20px; font-weight: 600; }

/* Contenido */
.contenido { padding: 28px 20px 28px; flex: 1; }
.contenido h1 { font-size: 18px; font-weight: 700; }
.subtitulo { font-size: 11px; color: #7b7b8c; margin-top: 8px; }

/* Progreso */
.progreso {
  background: var(--lila);
  border-radius: 6px;
  padding: 10px 12px 12px;
  margin: 18px 0 22px;
}
.barras { display: flex; gap: 6px; }
.barras span { flex: 1; height: 3px; border-radius: 2px; background: #d9d8e8; }
.barras span.hecha { background: var(--azul-oscuro); }
.progreso p { font-size: 10px; font-weight: 600; margin-top: 10px; color: var(--azul-oscuro); }
.progreso.claro { background: var(--lila-claro); }
.progreso.claro .barras span { background: #d5d5dc; }
.progreso.claro .barras span.hecha { background: var(--azul-oscuro); }

/* Campos */
.seccion[hidden] { display: none; }
.campo { margin-bottom: 14px; }
.fila { display: flex; gap: 12px; }
.fila .campo { flex: 1; min-width: 0; }

label, .etiqueta { display: block; font-size: 11px; font-weight: 600; }

input[type="text"], input[type="email"], input[type="tel"],
input[type="number"], input[type="date"], select {
  width: 100%;
  margin-top: 8px;
  padding: 13px 12px;
  border: 1px solid var(--borde);
  border-radius: 6px;
  font: inherit;
  font-size: 11px;
  color: var(--azul-oscuro);
  background: #fff;
}
select { appearance: none; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2326285a' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 12px center; padding-right: 32px; }
input.invalido, select.invalido { border-color: var(--rojo); }
.error { display: block; color: var(--rojo); font-size: 10px; min-height: 12px; margin-top: 4px; }
.error:empty { min-height: 0; }

/* Opciones Sí / No */
.opciones { display: flex; gap: 12px; margin-top: 8px; }
.opcion { flex: 1; }
.opcion input { position: absolute; opacity: 0; pointer-events: none; }
.opcion span {
  display: block;
  text-align: center;
  padding: 13px 0;
  border: 1px solid var(--borde);
  border-radius: 6px;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
}
.opcion input:checked + span { background: var(--azul-oscuro); color: #fff; border-color: var(--azul-oscuro); }
.opcion input:focus-visible + span { outline: 2px solid #5b59c9; outline-offset: 2px; }

/* Documentos */
.formatos { font-size: 10px; margin-bottom: 14px; }
.documento { margin-bottom: 14px; }
.doc-cargado {
  display: flex;
  align-items: center;
  gap: 14px;
  background: var(--lila-claro);
  border: 1px solid var(--borde);
  border-radius: 8px;
  padding: 14px;
}
.doc-cargado[hidden], .doc-vacio[hidden] { display: none; }
.icono-archivo { width: 22px; height: 22px; flex-shrink: 0; }
.doc-textos { flex: 1; min-width: 0; }
.doc-textos strong { display: block; font-size: 13px; }
.doc-nombre { display: block; font-size: 10px; color: #6b6b7b; margin-top: 3px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.doc-quitar { background: none; border: 0; font-size: 22px; color: var(--azul-oscuro); cursor: pointer; }

.doc-vacio {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 30px 14px;
  background: #fff;
  border: 1.5px dashed #b9b9c8;
  border-radius: 8px;
  font: inherit;
  color: var(--azul-oscuro);
  cursor: pointer;
}
.doc-vacio strong { font-size: 12px; }
.doc-vacio span { font-size: 10px; color: #7b7b8c; }
.icono-subir { width: 22px; height: 22px; }
.documento.inactivo .doc-vacio { background: #f5f5f7; cursor: not-allowed; color: #8a8a98; }

/* Resumen */
.resumen { border: 1px solid var(--borde); border-radius: 6px; margin-bottom: 14px; overflow: hidden; }
.resumen-cabecera {
  background: var(--lila-claro);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 14px;
}
.resumen-cabecera h2 { font-size: 12px; font-weight: 700; }
.editar { background: none; border: 0; font: inherit; font-size: 11px; font-weight: 600; color: var(--azul-oscuro); text-decoration: underline; cursor: pointer; }
.resumen-cuerpo { padding: 12px 14px; font-size: 11px; }
.resumen-cuerpo p + p, .lista-docs li + li { margin-top: 12px; }
.lista-docs { list-style: none; }
.lista-docs li::before { content: "\2713"; margin-right: 10px; }
.lista-docs li.pendiente { color: var(--rojo); }
.lista-docs li.pendiente::before { content: "\2715"; }

.declaracion { display: flex; gap: 10px; align-items: flex-start; font-weight: 400; font-size: 11px; margin-top: 14px; }
.declaracion input { margin-top: 2px; }
.declaracion a { color: var(--azul-oscuro); }

/* Pie de página */
.pie-pagina {
  background: var(--azul-oscuro);
  display: flex;
  gap: 12px;
  padding: 16px 20px;
  position: sticky;
  bottom: 0;
}
.boton {
  font: inherit;
  font-size: 11px;
  font-weight: 700;
  padding: 13px 0;
  border-radius: 6px;
  cursor: pointer;
}
.boton-siguiente { flex: 1; background: #fff; color: var(--azul-oscuro); border: 1px solid #fff; }
.boton-siguiente:hover { background: #e6e6e6; }
.boton-atras { width: 36%; background: transparent; color: #fff; border: 1px solid #fff; }
.boton-atras[hidden] { display: none; }
.boton-atras:hover { background: rgba(255, 255, 255, .12); }

/* Vista de computadora: campos en dos columnas */
@media (min-width: 900px) {
  & { background: #fff; }
  .pantalla { max-width: none; }
  .barra-superior { padding: 14px max(32px, calc((100% - 796px) / 2)); }
  .contenido { width: 100%; max-width: 860px; margin: 0 auto; padding: 40px 32px 32px; flex: none; }
  .contenido h1 { font-size: 28px; }
  .subtitulo { font-size: 13px; }
  .progreso { padding: 14px 16px 16px; }
  .progreso p { font-size: 12px; }
  label, .etiqueta { font-size: 13px; }
  input[type="text"], input[type="email"], input[type="tel"],
  input[type="number"], input[type="date"], select { font-size: 13px; }
  .opcion span { font-size: 13px; }
  .error { font-size: 11px; }

  .seccion[data-paso="1"]:not([hidden]),
  .seccion[data-paso="2"]:not([hidden]),
  .seccion[data-paso="3"]:not([hidden]) { display: grid; grid-template-columns: 1fr 1fr; column-gap: 28px; }
  .formatos { grid-column: 1 / -1; font-size: 12px; }

  .doc-textos strong, .doc-vacio strong { font-size: 14px; }
  .doc-nombre, .doc-vacio span { font-size: 11px; }
  .resumen-cabecera h2 { font-size: 14px; }
  .resumen-cuerpo, .declaracion, .editar { font-size: 13px; }

  .pie-pagina { margin-top: auto; padding: 16px max(32px, calc((100% - 796px) / 2)); }
  .boton { font-size: 13px; }
  .boton-atras { width: 180px; }
}

/* ══ Geocodificación (OpenStreetMap) ════════════════════════════ */
.canton-wrapper { position: relative; display: flex; align-items: center; }
.canton-wrapper input { flex: 1; }
.geo-spinner {
  position: absolute; right: 10px;
  width: 16px; height: 16px; border-radius: 50%;
  border: 2px solid #d0d0e0; border-top-color: var(--azul-oscuro);
  animation: girar 0.7s linear infinite; flex-shrink: 0;
}
@keyframes girar { to { transform: rotate(360deg); } }

.geo-estado {
  display: flex; align-items: center; gap: 10px;
  border-radius: 8px; padding: 10px 12px;
  margin-top: 8px; font-size: 11px; font-weight: 500;
}
.geo-estado svg { width: 18px; height: 18px; flex-shrink: 0; }

.geo-cargando { background: #f0f0f8; color: #6b6b8a; font-style: italic; }

.geo-ok {
  background: #eef3ff; border: 1px solid #c8d8ff;
  color: var(--azul-oscuro); justify-content: space-between;
}
.geo-ok svg { color: #3a5fc8; }
.geo-info { display: flex; flex-direction: column; gap: 2px; flex: 1; }
.geo-lugar { font-weight: 700; font-size: 12px; }
.geo-km    { font-size: 10px; color: #5a6a9a; }

.geo-prioridad {
  font-size: 10px; font-weight: 700;
  padding: 3px 10px; border-radius: 20px; white-space: nowrap;
}
.geo-prioridad.alta  { background: #fde8e8; color: #a01010; }
.geo-prioridad.media { background: #fff3d6; color: #8a5a00; }
.geo-prioridad.baja  { background: #e4f3e8; color: #1e7a46; }

.geo-error { background: #fff0f0; border: 1px solid #fad0d0; color: #a01010; }
.geo-auto-txt { display: block; font-size: 10px; color: #3a8a56; margin-top: 4px; }
select:disabled { opacity: 0.75; cursor: not-allowed; background-color: #f4f4f8; }

}
</style>
