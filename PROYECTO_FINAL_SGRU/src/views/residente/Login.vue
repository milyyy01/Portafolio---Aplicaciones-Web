<script setup>
import { ref } from 'vue'
import { irA } from '@/utils/navegacion'
import { FORMATO_CORREO, FORMATO_CORREO_ULEAM, MENSAJE_CORREO_ULEAM, iniciarSesion, autenticarUsuario, registrarUsuario } from '@/utils/utilidades'
import { crearPerfilInicial } from '@/utils/datos'

const modo = ref('login') // 'login' | 'registro'
const nombre = ref('')
const confirmar = ref('')
const errorNombre = ref('')
const errorConfirmar = ref('')
const correo = ref('')
const contrasena = ref('')
const mostrar = ref(false)
const errorCorreo = ref('')
const errorContrasena = ref('')

function cambiarModo(nuevo) {
  modo.value = nuevo
  errorNombre.value = errorCorreo.value = errorContrasena.value = errorConfirmar.value = ''
  contrasena.value = confirmar.value = ''
}

function enviar() { modo.value === 'login' ? entrar() : crearCuenta() }

function crearCuenta() {
  const c = correo.value.trim()
  errorNombre.value = nombre.value.trim().length < 3 ? 'Ingresa tu nombre completo.' : ''
  errorCorreo.value = !c ? 'Ingresa tu correo institucional.'
    : !FORMATO_CORREO.test(c) ? 'El correo no tiene un formato válido.'
    : !FORMATO_CORREO_ULEAM.test(c) ? MENSAJE_CORREO_ULEAM : ''
  errorContrasena.value = contrasena.value.length < 6 ? 'La contraseña debe tener al menos 6 caracteres.' : ''
  errorConfirmar.value = confirmar.value !== contrasena.value ? 'Las contraseñas no coinciden.' : ''
  if (errorNombre.value || errorCorreo.value || errorContrasena.value || errorConfirmar.value) return

  const resultado = registrarUsuario({ nombre: nombre.value, correo: c, contrasena: contrasena.value })
  if (!resultado.ok) { errorCorreo.value = resultado.error; return }
  crearPerfilInicial(resultado.usuario.correo, resultado.usuario.nombre)
  iniciarSesion(resultado.usuario.rol, resultado.usuario.correo)
  irA('/residente/bienvenida')
}

function entrar() {
  const c = correo.value.trim()
  errorCorreo.value = !c ? 'Ingresa tu correo institucional.'
    : !FORMATO_CORREO.test(c) ? 'El correo no tiene un formato válido.' : ''
  errorContrasena.value = !contrasena.value ? 'Ingresa tu contraseña.'
    : contrasena.value.length < 6 ? 'La contraseña debe tener al menos 6 caracteres.' : ''
  if (errorCorreo.value || errorContrasena.value) return

  const usuario = autenticarUsuario(c, contrasena.value)
  if (!usuario) {
    errorContrasena.value = 'Correo o contraseña incorrectos.'
    return
  }
  iniciarSesion(usuario.rol, usuario.correo)
  irA(usuario.rol === 'administrador' ? '/admin/inicio' : '/residente/inicio')
}
</script>

<template>
  <div class="vista vista-inicio-sesion rol-residente">
  <div class="pantalla">

      <header class="portada">
        <a href="#/inicio" class="volver" id="enlaceVolver">&larr; Volver al inicio</a>
        <div class="logo">
          <svg class="logo-icono" viewBox="0 0 40 40" aria-hidden="true">
            <circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" stroke-width="2"/>
            <circle cx="20" cy="16" r="6" fill="currentColor"/>
            <path d="M8 32c2-7 8-9 12-9s10 2 12 9" fill="currentColor"/>
          </svg>
          <span class="logo-texto">Uleam</span>
        </div>
        <h1>SGRU</h1>
        <h2>SISTEMA DE GESTIÓN DE RESIDENCIA UNIVERSITARIA</h2>
      </header>

      <main class="contenido">
        <h3>{{ modo === 'login' ? 'Iniciar sesión' : 'Crear cuenta' }}</h3>
        <p class="descripcion">{{ modo === 'login'
          ? 'Accede a SGRU para gestionar tu solicitud y tu residencia universitaria.'
          : 'Regístrate para enviar tu solicitud de residencia universitaria.' }}</p>

        <form id="formularioLogin" novalidate @submit.prevent="enviar">
          <template v-if="modo === 'registro'">
            <label for="nombre">Nombre completo</label>
            <input type="text" id="nombre" v-model="nombre" :class="{ invalido: errorNombre }" placeholder="Ingresa tu nombre completo" autocomplete="name">
            <small class="error" id="errorNombre">{{ errorNombre }}</small>
          </template>

          <label for="correo" :style="modo === 'registro' ? 'margin-top:18px' : ''">Correo institucional</label>
          <input type="email" id="correo" v-model="correo" :class="{ invalido: errorCorreo }" placeholder="Ingresa tu correo institucional" autocomplete="username">
          <small class="error" id="errorCorreo">{{ errorCorreo }}</small>

          <label for="contrasena">Contraseña</label>
          <input :type="mostrar ? 'text' : 'password'" id="contrasena" v-model="contrasena" :class="{ invalido: errorContrasena }" placeholder="Ingresa tu contraseña" :autocomplete="modo === 'login' ? 'current-password' : 'new-password'">
          <small class="error" id="errorContrasena">{{ errorContrasena }}</small>

          <template v-if="modo === 'registro'">
            <label for="confirmar">Confirmar contraseña</label>
            <input :type="mostrar ? 'text' : 'password'" id="confirmar" v-model="confirmar" :class="{ invalido: errorConfirmar }" placeholder="Repite tu contraseña" autocomplete="new-password">
            <small class="error" id="errorConfirmar">{{ errorConfirmar }}</small>
          </template>

          <label class="mostrar">
            <input type="checkbox" id="mostrarContrasena" v-model="mostrar"> Mostrar contraseña
          </label>

          <button type="submit" class="boton-principal">{{ modo === 'login' ? 'Iniciar sesión' : 'Crear cuenta' }}</button>
        </form>

        <a v-if="modo === 'login'" href="#" class="olvido" id="enlaceOlvido">¿Olvidaste tu contraseña?</a>
        <a href="#" class="olvido" id="enlaceModo" @click.prevent="cambiarModo(modo === 'login' ? 'registro' : 'login')">
          {{ modo === 'login' ? '¿No tienes cuenta? Crear cuenta' : '¿Ya tienes cuenta? Iniciar sesión' }}
        </a>
      </main>

      <footer class="pie-pagina"></footer>
    </div>
  </div>
</template>

<style lang="scss">
.vista-inicio-sesion {
& {
  --azul-oscuro: #26285a;
  --texto: #1a1a1a;
  --gris-borde: #d5d5dc;
}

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
  display: flex;
  flex-direction: column;
}

/* Portada */
.portada {
  background: var(--azul-oscuro);
  color: #fff;
  text-align: center;
  padding: 18px 20px 32px;
}
.volver {
  display: block;
  text-align: left;
  color: #fff;
  font-size: 12px;
  text-decoration: none;
  margin-bottom: 28px;
}
.logo {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  color: #fff;
}
.logo-icono { width: 24px; height: 24px; }
.logo-texto { font-size: 22px; font-weight: 700; letter-spacing: -1px; line-height: 1; }
.portada h1 { font-size: 36px; font-weight: 700; margin-top: 18px; }
.portada h2 { font-size: 11px; font-weight: 500; margin-top: 18px; }

.credenciales-demo { margin-top: 16px; padding: 12px; border-radius: 7px; background: #f1f2f8; color: #26285a; font-size: 10px; }
.credenciales-demo strong, .credenciales-demo span { display: block; margin-bottom: 5px; }
/* Contenido */
.contenido { padding: 30px 20px 40px; flex: 1; }
.contenido h3 { font-size: 20px; font-weight: 700; }
.descripcion { font-size: 12px; color: #6b6b7b; margin-top: 12px; }

form { margin-top: 22px; }
label { display: block; font-size: 12px; font-weight: 600; }
form > label:not(:first-child) { margin-top: 18px; }

input[type="email"],
input[type="password"],
input[type="text"] {
  width: 100%;
  margin-top: 8px;
  padding: 14px 12px;
  border: 1px solid var(--gris-borde);
  border-radius: 6px;
  font: inherit;
  font-size: 12px;
}
input.invalido { border-color: #c0392b; }
.error { display: block; color: #c0392b; font-size: 11px; min-height: 14px; margin-top: 4px; }

.mostrar {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 400;
  margin-top: 14px;
}

.boton-principal {
  width: 100%;
  margin-top: 22px;
  padding: 14px 0;
  background: var(--azul-oscuro);
  color: #fff;
  border: 0;
  border-radius: 6px;
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.olvido {
  display: block;
  text-align: center;
  margin-top: 20px;
  font-size: 11px;
  color: var(--azul-oscuro);
}

.pie-pagina { background: var(--azul-oscuro); height: 56px; }

/* Vista de computadora: portada a la izquierda y formulario a la derecha */
@media (min-width: 900px) {
  & { background: #fff; }
  .pantalla { max-width: none; display: grid; grid-template-columns: 1fr 1fr; }
  .portada { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 48px; }
  .volver { position: absolute; top: 28px; left: 36px; margin: 0; font-size: 13px; }
  .logo-icono { width: 40px; height: 40px; }
  .logo-texto { font-size: 36px; }
  .portada h1 { font-size: 64px; margin-top: 28px; }
  .portada h2 { font-size: 15px; max-width: 420px; line-height: 1.5; }
  .contenido { align-self: center; width: 100%; max-width: 460px; margin: 0 auto; padding: 48px 32px; flex: none; }
  .contenido h3 { font-size: 28px; }
  .descripcion { font-size: 14px; line-height: 1.5; }
  label { font-size: 13px; }
  input[type="email"], input[type="password"], input[type="text"] { font-size: 14px; }
  .boton-principal { font-size: 14px; }
  .olvido { font-size: 12px; }
  .pie-pagina { display: none; }
}

}
</style>
