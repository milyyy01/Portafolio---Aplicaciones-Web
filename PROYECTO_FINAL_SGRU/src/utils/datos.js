// Almacenamiento de SGRU. Los datos de cada residente se separan por correo.
import { leerSesion } from '@/utils/utilidades'

const CLAVE_HABITACIONES = 'sgruHabitaciones'
const CLAVE_SOLICITUDES = 'sgruSolicitudes'
const CLAVE_PERFIL = 'sgruPerfil'
const CAPACIDAD = 2

function leer(clave, defecto) {
  try { return JSON.parse(localStorage.getItem(clave)) ?? defecto } catch { return defecto }
}
function guardar(clave, valor) {
  try { localStorage.setItem(clave, JSON.stringify(valor)); return true } catch { return false }
}
function correoActual() { return leerSesion()?.correo?.trim().toLowerCase() || '' }
function claveUsuario(base, correo = correoActual()) {
  return `${base}_${encodeURIComponent(correo || 'sin-sesion')}`
}

const perfilResidenteDefecto = {
  nombre: 'Nuevo residente', cedula: '', correo: '', carrera: '', sede: '', telefono: '',
  modalidad: 'Por definir', bloque: 'Sin asignar', habitacion: 'Sin asignar'
}
const perfilesIniciales = {
  'emily.olmedo@uleam.edu.ec': {
    nombre: 'Emily Olmedo', cedula: '1312345678', correo: 'emily.olmedo@uleam.edu.ec',
    carrera: 'Ingeniería en Software', sede: 'Manta', telefono: '0991234567',
    modalidad: 'Beca completa', bloque: 'Sin asignar', habitacion: 'Sin asignar'
  },
  'estudiante2@uleam.edu.ec': { ...perfilResidenteDefecto, nombre: 'Carlos Mendoza', correo: 'estudiante2@uleam.edu.ec' },
  'estudiante3@uleam.edu.ec': { ...perfilResidenteDefecto, nombre: 'Ana Zambrano', correo: 'estudiante3@uleam.edu.ec' }
}

// Perfil inicial de una cuenta recién creada (se guarda antes de iniciar sesión).
export function crearPerfilInicial(correo, nombre) {
  const c = String(correo).trim().toLowerCase()
  guardar(claveUsuario(CLAVE_PERFIL + '_residente', c), { ...perfilResidenteDefecto, nombre, correo: c })
}
// Estado del trámite de cualquier residente (para el administrador).
export function leerEstadoDe(correo) {
  const c = String(correo).trim().toLowerCase()
  if (!leerSolicitudPorCorreo(c)) return 'sin-ficha'
  return leer(claveUsuario('sgruEstadoResidente', c), 'pendiente')
}

export function leerPerfilResidente() {
  const correo = correoActual()
  return leer(claveUsuario(CLAVE_PERFIL + '_residente', correo), { ...(perfilesIniciales[correo] || perfilResidenteDefecto), correo })
}
export function guardarPerfilResidente(datos) {
  const correo = correoActual()
  if (!correo) return false
  return guardar(claveUsuario(CLAVE_PERFIL + '_residente', correo), { ...datos, correo })
}

const perfilAdminDefecto = { nombre: 'María Cedeño', iniciales: 'MC', correo: 'admin@uleam.edu.ec', cargo: 'Administradora', departamento: 'Bienestar Estudiantil', telefono: '0995551234' }
export function leerPerfilAdmin() { return leer(CLAVE_PERFIL + '_admin', perfilAdminDefecto) }
export function guardarPerfilAdmin(datos) { guardar(CLAVE_PERFIL + '_admin', datos) }

// Estado de trámite independiente por residente.
export function leerEstadoResidente() {
  // No mostrar un trámite pendiente si esta cuenta todavía no ha enviado su ficha.
  if (!leerSolicitudPorCorreo(correoActual())) return 'sin-ficha'
  return leer(claveUsuario('sgruEstadoResidente'), 'pendiente')
}
export function guardarEstadoResidente(estado) { guardar(claveUsuario('sgruEstadoResidente'), estado) }
export function aprobarResidente(correo = correoActual()) {
  const clave = claveUsuario('sgruEstadoResidente', correo)
  if (leer(clave, 'pendiente') === 'pendiente') guardar(clave, 'aprobado')
}
export function activarResidente(correo = correoActual()) {
  guardar(claveUsuario('sgruEstadoResidente', correo), 'activo')
}

// Compromiso individual.
export function comprobanteEstaFirmado(correo = correoActual()) { return leer(claveUsuario('sgruCompromiso', correo), false) === true }
export function firmarCompromiso(correo = correoActual()) { if (correo) guardar(claveUsuario('sgruCompromiso', correo), true) }

// Ocupación de habitaciones compartida y visible para administración.
const habitacionesPorDefecto = {
  'Bloque A': [
    { numero: '101', ocupantes: 0, estado: 'disponible' }, { numero: '102', ocupantes: 1, estado: 'disponible' },
    { numero: '103', ocupantes: 2, estado: 'ocupada' }, { numero: '104', ocupantes: 2, estado: 'ocupada' },
    { numero: '105', ocupantes: 0, estado: 'mantenimiento' }, { numero: '106', ocupantes: 2, estado: 'ocupada' },
    { numero: '107', ocupantes: 1, estado: 'disponible' }, { numero: '108', ocupantes: 2, estado: 'ocupada' }
  ],
  'Bloque B': [
    { numero: '201', ocupantes: 0, estado: 'disponible' }, { numero: '202', ocupantes: 0, estado: 'mantenimiento' },
    { numero: '203', ocupantes: 0, estado: 'disponible' }, { numero: '204', ocupantes: 2, estado: 'ocupada' },
    { numero: '205', ocupantes: 2, estado: 'ocupada' }, { numero: '206', ocupantes: 2, estado: 'ocupada' },
    { numero: '207', ocupantes: 0, estado: 'disponible' }, { numero: '208', ocupantes: 2, estado: 'ocupada' }
  ],
  'Bloque C': [
    { numero: '301', ocupantes: 1, estado: 'disponible' }, { numero: '302', ocupantes: 2, estado: 'ocupada' },
    { numero: '303', ocupantes: 0, estado: 'disponible' }, { numero: '304', ocupantes: 2, estado: 'ocupada' },
    { numero: '305', ocupantes: 2, estado: 'ocupada' }, { numero: '306', ocupantes: 0, estado: 'mantenimiento' },
    { numero: '307', ocupantes: 1, estado: 'disponible' }, { numero: '308', ocupantes: 2, estado: 'ocupada' }
  ]
}
function todasHabitaciones() { return leer(CLAVE_HABITACIONES, habitacionesPorDefecto) }
function etiquetaHabitacion(h) { return h.estado === 'mantenimiento' ? 'Mantenimiento' : `${h.ocupantes}/${CAPACIDAD} Ocupantes` }
export function leerHabitacionesBloque(bloque) {
  const lista = todasHabitaciones()[bloque] ?? habitacionesPorDefecto[bloque] ?? []
  return lista.map(h => ({ ...h, etiqueta: etiquetaHabitacion(h) }))
}
export function asignarEstudianteHabitacion(bloque, numeroHabitacion, estudiante) {
  // El tercer argumento es el correo de la cuenta, no una cédula simulada.
  const correo = String(estudiante || '').trim().toLowerCase()
  if (!correo || !leerSolicitudPorCorreo(correo)) return false
  const todos = todasHabitaciones()
  const lista = [...(todos[bloque] ?? [])]
  const idx = lista.findIndex(h => h.numero === numeroHabitacion)
  if (idx < 0 || lista[idx].ocupantes >= CAPACIDAD || lista[idx].estado === 'mantenimiento') return false
  const perfil = leer(claveUsuario(CLAVE_PERFIL + '_residente', correo), { ...(perfilesIniciales[correo] || perfilResidenteDefecto), correo })
  if (perfil.habitacion && perfil.habitacion !== 'Sin asignar') return false
  lista[idx] = { ...lista[idx], ocupantes: lista[idx].ocupantes + 1 }
  if (lista[idx].ocupantes >= CAPACIDAD) lista[idx].estado = 'ocupada'
  guardar(CLAVE_HABITACIONES, { ...todos, [bloque]: lista })
  guardar(claveUsuario(CLAVE_PERFIL + '_residente', correo), { ...perfil, bloque, habitacion: numeroHabitacion })
  activarResidente(correo)
  return true
}
export function totalResidentes(bloque) { return leerHabitacionesBloque(bloque).reduce((s, h) => s + h.ocupantes, 0) }
export function habitacionesConResidentes(bloque) { return leerHabitacionesBloque(bloque).filter(h => h.ocupantes > 0).length }

// Solicitudes globales: el administrador puede verlas todas; el residente solo la propia.
const solicitudesDefecto = [{
  id: 1, iniciales: 'EO', nombre: 'Emily Olmedo', sede: 'Manta', carrera: 'Ingeniería en Software',
  cedula: '1312345678', correo: 'emily.olmedo@uleam.edu.ec', telefono: '0991234567', canton: 'Pedernales',
  distancia: 'Más de 100 km', distanciaKm: 150, beca: 'Sí', tipoBeca: 'Socioeconómica', ingreso: 'Menor a 1 SBU',
  dependientes: '3', discapacidad: 'No', vivienda: 'Vive con familiares', prioridad: 'Alta', puntaje: 90,
  estado: 'Pendiente', motivo: '', fecha: '28 nov 2026'
}]
export function leerSolicitudes() { return leer(CLAVE_SOLICITUDES, solicitudesDefecto) }
export function leerSolicitudPorCorreo(correo) { return leerSolicitudes().filter(s => s.correo?.toLowerCase() === String(correo).toLowerCase()).slice(-1)[0] ?? null }
export function aceptarSolicitud(id) {
  const lista = leerSolicitudes(); const solicitud = lista.find(s => s.id === id)
  if (!solicitud) return false
  solicitud.estado = 'Aprobada'; solicitud.motivo = ''
  guardar(CLAVE_SOLICITUDES, lista); aprobarResidente(solicitud.correo); return true
}
export function rechazarSolicitud(id, motivo) {
  const lista = leerSolicitudes(); const solicitud = lista.find(s => s.id === id)
  if (!solicitud) return false
  solicitud.estado = 'Rechazada'; solicitud.motivo = motivo
  guardar(CLAVE_SOLICITUDES, lista)
  guardar(claveUsuario('sgruEstadoResidente', solicitud.correo), 'pendiente')
  return true
}
export function leerSolicitudPorId(id) { return leerSolicitudes().find(s => s.id === id) ?? null }
export function enviarSolicitud(form, distanciaKm = null, puntaje = null) {
  const correoSesion = correoActual()
  if (!correoSesion) return null
  const lista = leerSolicitudes()
  if (lista.some(s => s.correo?.toLowerCase() === correoSesion)) return null
  const prioridad = puntaje === null ? 'Media' : puntaje >= 70 ? 'Alta' : puntaje >= 40 ? 'Media' : 'Baja'
  const nombres = form.nombres.trim().split(' '); const apellidos = form.apellidos.trim().split(' ')
  const iniciales = (nombres[0]?.[0] ?? '') + (apellidos[0]?.[0] ?? '')
  const nuevaId = lista.length ? Math.max(...lista.map(s => s.id)) + 1 : 1
  const nueva = {
    id: nuevaId, iniciales: iniciales.toUpperCase(), nombre: `${form.nombres.trim()} ${form.apellidos.trim()}`,
    sede: form.sede, carrera: form.carrera, cedula: form.cedula, correo: correoSesion, telefono: form.telefono,
    canton: form.canton, distancia: form.distancia, distanciaKm, beca: form.beca, tipoBeca: form.tipoBeca,
    ingreso: form.ingreso, dependientes: form.dependientes, discapacidad: form.discapacidad, vivienda: form.vivienda,
    prioridad, puntaje, estado: 'Pendiente', motivo: '', fecha: new Date().toLocaleDateString('es-EC', { day: 'numeric', month: 'short' })
  }
  lista.push(nueva); guardar(CLAVE_SOLICITUDES, lista)
  const perfil = leerPerfilResidente()
  guardarPerfilResidente({ ...perfil, nombre: nueva.nombre, cedula: form.cedula, correo: correoSesion, telefono: form.telefono, carrera: form.carrera, sede: form.sede })
  guardarEstadoResidente('pendiente')
  return nueva.id
}

export function seleccionarSolicitud(id) { guardar('sgruSolicitudSeleccionada', id) }
export function leerSolicitudSeleccionadaId() { return leer('sgruSolicitudSeleccionada', 1) }
export function leerSolicitudResidente() { return leerSolicitudPorCorreo(correoActual()) }
