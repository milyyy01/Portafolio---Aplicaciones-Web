// Incidencias compartidas con el administrador y filtradas por residente.
import { leerSesion } from '@/utils/utilidades'

export const CLAVE_INCIDENCIAS = 'sgruIncidencias'
const normalizarCorreo = (correo) => String(correo || '').trim().toLowerCase()

function leerTodas() {
  try {
    const datos = JSON.parse(localStorage.getItem(CLAVE_INCIDENCIAS) || '[]')
    return Array.isArray(datos) ? datos : []
  } catch {
    return []
  }
}

export function leerIncidencias() {
  const sesion = leerSesion()
  const todas = leerTodas()
  if (sesion?.rol === 'administrador') return todas
  const correo = normalizarCorreo(sesion?.correo)
  return todas.filter((incidencia) => normalizarCorreo(incidencia.correo) === correo)
}

export function guardarIncidencias(lista) {
  try {
    const sesion = leerSesion()
    if (sesion?.rol === 'administrador') {
      localStorage.setItem(CLAVE_INCIDENCIAS, JSON.stringify(lista))
      return true
    }
    const correo = normalizarCorreo(sesion?.correo)
    if (!correo) return false
    const otras = leerTodas().filter((incidencia) => normalizarCorreo(incidencia.correo) !== correo)
    const propias = lista.map((incidencia) => ({ ...incidencia, correo }))
    localStorage.setItem(CLAVE_INCIDENCIAS, JSON.stringify([...otras, ...propias]))
    return true
  } catch {
    return false
  }
}

export function generarDescarga(contenido, nombreArchivo, tipoMime) {
  const bloque = new Blob([contenido], { type: tipoMime })
  const url = URL.createObjectURL(bloque)
  const enlace = document.createElement('a')
  enlace.href = url
  enlace.download = nombreArchivo
  enlace.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function escaparXml(texto) {
  return String(texto).replace(/[<>&'"]/g, caracter => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[caracter])
}

export function incidenciasAXml(lista) {
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<incidencias>\n'
  lista.forEach((incidencia) => {
    xml += `  <incidencia codigo="${escaparXml(incidencia.codigo)}">\n`
    ;['tipo', 'habitacion', 'descripcion', 'urgencia', 'foto', 'estado', 'fecha', 'correo'].forEach((campo) => {
      xml += `    <${campo}>${escaparXml(incidencia[campo] ?? '')}</${campo}>\n`
    })
    xml += '  </incidencia>\n'
  })
  return xml + '</incidencias>'
}
