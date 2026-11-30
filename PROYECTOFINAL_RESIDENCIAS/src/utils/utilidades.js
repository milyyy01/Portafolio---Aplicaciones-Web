// Utilidades compartidas y autenticación simulada para la demo SGRU.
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

export function leerSesion() {
  try { return JSON.parse(sessionStorage.getItem(CLAVE_SESION)) } catch { return null }
}
export function iniciarSesion(rol, correo) {
  sessionStorage.setItem(CLAVE_SESION, JSON.stringify({ rol, correo: String(correo).trim().toLowerCase() }))
}
export function cerrarSesion() { sessionStorage.removeItem(CLAVE_SESION) }
