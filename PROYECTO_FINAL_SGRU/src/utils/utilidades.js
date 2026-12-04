// Utilidades compartidas y autenticación simulada para la demo SGRU.
export const FORMATO_CORREO_ULEAM = /^[^\s@]+@(live\.)?uleam\.edu\.ec$/i
export const MENSAJE_CORREO_ULEAM = 'Usa tu correo institucional (@uleam.edu.ec o @live.uleam.edu.ec).'
export const FORMATO_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function valor(id) { return document.getElementById(id).value.trim() }
export function ponerError(id, mensaje) {
  document.getElementById('error-' + id).textContent = mensaje
  const campo = document.getElementById(id)
  if (campo) campo.classList.add('invalido')
}
export function limpiarError(id) {
  const error = document.getElementById('error-' + id)
  if (error) error.textContent = ''
  const campo = document.getElementById(id)
  if (campo) campo.classList.remove('invalido')
}

const CLAVE_SESION = 'sgruSesion'
const CLAVE_USUARIOS = 'sgruUsuariosDemo'

// Cuentas de prueba. No usar estas contraseñas en un sistema real.
export const USUARIOS_DEMO = [
  { correo: 'emily.olmedo@uleam.edu.ec', contrasena: 'demo123', rol: 'residente', nombre: 'Emily Olmedo' },
  { correo: 'estudiante2@uleam.edu.ec', contrasena: 'demo123', rol: 'residente', nombre: 'Carlos Mendoza' },
  { correo: 'estudiante3@uleam.edu.ec', contrasena: 'demo123', rol: 'residente', nombre: 'Ana Zambrano' },
  { correo: 'admin@uleam.edu.ec', contrasena: 'admin123', rol: 'administrador', nombre: 'María Cedeño' }
]

function usuariosRegistrados() {
  try {
    const guardados = JSON.parse(localStorage.getItem(CLAVE_USUARIOS))
    if (Array.isArray(guardados) && guardados.length) return guardados
  } catch { /* inicializar usuarios de demostración */ }
  localStorage.setItem(CLAVE_USUARIOS, JSON.stringify(USUARIOS_DEMO))
  return USUARIOS_DEMO
}

export function autenticarUsuario(correo, contrasena) {
  const normalizado = String(correo || '').trim().toLowerCase()
  return usuariosRegistrados().find(u => u.correo.toLowerCase() === normalizado && u.contrasena === contrasena) ?? null
}

// Crea una cuenta de residente y la guarda en localStorage junto a las de demostración.
// Devuelve { ok: true, usuario } o { ok: false, error }.
export function registrarUsuario({ nombre, correo, contrasena }) {
  const correoNorm = String(correo || '').trim().toLowerCase()
  const lista = usuariosRegistrados()
  if (lista.some(u => u.correo.toLowerCase() === correoNorm)) {
    return { ok: false, error: 'Ya existe una cuenta con este correo.' }
  }
  const usuario = {
    correo: correoNorm, contrasena, rol: 'residente',
    nombre: String(nombre).trim().replace(/\s+/g, ' '), registrado: new Date().toISOString()
  }
  try {
    localStorage.setItem(CLAVE_USUARIOS, JSON.stringify([...lista, usuario]))
  } catch {
    return { ok: false, error: 'No se pudo guardar la cuenta en este navegador.' }
  }
  return { ok: true, usuario }
}

// Lista de cuentas para el administrador (sin contraseñas).
export function leerUsuarios() {
  return usuariosRegistrados().map(({ contrasena, ...publico }) => publico)
}

export function leerSesion() {
  try { return JSON.parse(sessionStorage.getItem(CLAVE_SESION)) } catch { return null }
}
export function iniciarSesion(rol, correo) {
  sessionStorage.setItem(CLAVE_SESION, JSON.stringify({ rol, correo: String(correo).trim().toLowerCase() }))
}
export function cerrarSesion() { sessionStorage.removeItem(CLAVE_SESION) }
