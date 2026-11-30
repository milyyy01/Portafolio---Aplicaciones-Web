<script setup>
import { computed } from 'vue'
import { leerSesion } from '@/utils/utilidades'
import {
  leerPerfilResidente,
  leerEstadoResidente,
  comprobanteEstaFirmado
} from '@/utils/datos'

const sesion     = leerSesion()
const perfil     = leerPerfilResidente()
const estado     = leerEstadoResidente()       // 'pendiente' | 'aprobado' | 'activo'
const firmado    = comprobanteEstaFirmado()

const nombre     = computed(() => perfil.nombre || sesion?.correo || 'Residente')
const nombreCorto = computed(() => nombre.value.split(' ')[0])
const carreraTexto = computed(() => `${perfil.carrera} · ${perfil.sede}`)

// Qué pasos están completados según el estado
const pasos = computed(() => ({
  ficha:      true,
  evaluacion: estado === 'aprobado' || estado === 'activo',
  asignacion: estado === 'activo',
  compromiso: estado === 'activo' && firmado
}))
</script>

<template>
  <div class="vista vista-pantalla-inicio rol-residente">

    <!-- ══ BARRA SUPERIOR (siempre igual) ══════════════════════════════ -->
    <header class="barra-superior">
      <div class="logo">
        <svg class="logo-icono" viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" stroke-width="2"/>
          <circle cx="20" cy="16" r="6" fill="currentColor"/>
          <path d="M8 32c2-7 8-9 12-9s10 2 12 9" fill="currentColor"/>
        </svg>
        <span class="logo-texto">Uleam</span>
      </div>
      <div class="derecha">
        <span class="nombre-sistema">SGRU</span>
        <button v-if="estado === 'activo'" type="button" class="campana" aria-label="Notificaciones" data-destino="/residente/notificaciones">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4"/></svg>
        </button>
        <button type="button" class="campana" aria-label="Cerrar sesión" title="Cerrar sesión" data-cerrar-sesion>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/></svg>
        </button>
      </div>
    </header>

    <!-- ══ MENÚ INFERIOR (ítems según estado) ════════════════════════════ -->
    <nav class="menu" aria-label="Navegación principal">
      <a href="#/residente/inicio" class="activo">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11l8-7 8 7v9H4zM10 20v-6h4v6"/></svg>
        <span>Inicio</span>
      </a>
      <a v-if="estado === 'activo'" href="#/residente/residencia">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M10 21v-4h4v4"/></svg>
        <span>Mi residencia</span>
      </a>
      <a v-if="estado === 'activo'" href="#/residente/notificaciones">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4"/></svg>
        <span>Notificaciones</span>
      </a>
      <a href="#/residente/perfil">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 5-7 8-7s7 2 8 7"/></svg>
        <span>Perfil</span>
      </a>
    </nav>

    <!-- ══════════════════════════════════════════════════════════════════
         ETAPA 0: SIN FICHA SOCIOECONÓMICA
    ══════════════════════════════════════════════════════════════════════ -->
    <main v-if="estado === 'sin-ficha'" class="contenido">
      <h1>Hola, {{ nombreCorto }}</h1>
      <p class="datos-estudiante">{{ perfil.carrera || 'Completa tus datos académicos' }}<span v-if="perfil.sede"> · {{ perfil.sede }}</span></p>

      <section class="estado estado-pendiente">
        <h2>Ficha socioeconómica pendiente</h2>
        <p>Aún no has registrado una solicitud de residencia. Completa tu ficha socioeconómica para que el equipo de Bienestar Estudiantil pueda evaluar tu información.</p>
      </section>

      <section class="aviso-info">
        <strong>¿Qué debes hacer?</strong>
        <p>Ingresa a la solicitud de cupo, completa tus datos personales y socioeconómicos, adjunta los documentos requeridos y envía la ficha.</p>
      </section>

      <section class="accesos">
        <a href="#/residente/solicitud" class="acceso">
          <span>Completar ficha socioeconómica</span>
        </a>
        <a href="#/residente/perfil" class="acceso">
          <span>Mi perfil</span>
        </a>
      </section>
    </main>

    <!-- ══════════════════════════════════════════════════════════════════
         ETAPA 1: PENDIENTE
    ══════════════════════════════════════════════════════════════════════ -->
    <main v-else-if="estado === 'pendiente'" class="contenido">
      <h1>Hola, {{ nombreCorto }}</h1>
      <p class="datos-estudiante">{{ carreraTexto }}</p>

      <section class="estado estado-pendiente">
        <h2>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v4l2 2"/></svg>
          Solicitud en revisión
        </h2>
        <p>Tu solicitud fue recibida. El equipo de Bienestar Estudiantil la está evaluando.</p>
        <ol class="etapas">
          <li>
            <span class="punto completo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg></span>
            Ficha
          </li>
          <li>
            <span class="punto pendiente-step">2</span>
            Evaluación
          </li>
          <li>
            <span class="punto pendiente-step">3</span>
            Asignación
          </li>
          <li>
            <span class="punto pendiente-step">4</span>
            Compromiso
          </li>
        </ol>
        <div class="progreso"><div class="relleno" style="width: 25%"></div></div>
      </section>

      <section class="aviso-info">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01"/></svg>
        <div>
          <strong>¿Qué sigue?</strong>
          <p>Cuando el administrador evalúe y apruebe tu solicitud, recibirás acceso a más funciones del sistema.</p>
        </div>
      </section>

      <section class="accesos">
        <a href="#/residente/ver-solicitud" class="acceso">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h6"/></svg>
          <span>Ver mi solicitud</span>
        </a>
        <a href="#/residente/perfil" class="acceso">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 5-7 8-7s7 2 8 7"/></svg>
          <span>Mi perfil</span>
        </a>
      </section>
    </main>

    <!-- ══════════════════════════════════════════════════════════════════
         ETAPA 2: APROBADO — firma el compromiso, espera habitación
    ══════════════════════════════════════════════════════════════════════ -->
    <main v-else-if="estado === 'aprobado'" class="contenido">
      <h1>Hola, {{ nombreCorto }}</h1>
      <p class="datos-estudiante">{{ carreraTexto }}</p>

      <section class="estado estado-aprobado">
        <h2>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/></svg>
          ¡Solicitud aprobada!
        </h2>
        <p>Tu cupo en Residencia {{ perfil.sede }} fue aprobado. Firma el documento de compromiso para continuar.</p>
        <ol class="etapas">
          <li>
            <span class="punto completo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg></span>
            Ficha
          </li>
          <li>
            <span class="punto completo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg></span>
            Evaluación
          </li>
          <li>
            <span class="punto pendiente-step">3</span>
            Asignación
          </li>
          <li>
            <span class="punto pendiente-step">4</span>
            Compromiso
          </li>
        </ol>
        <div class="progreso"><div class="relleno" style="width: 50%"></div></div>
      </section>

      <!-- CTA principal: firmar compromiso -->
      <div class="cta-compromiso" v-if="!firmado">
        <div class="cta-icono">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>
        </div>
        <div class="cta-texto">
          <strong>Paso pendiente: firmar el compromiso</strong>
          <p>Debes leer y aceptar las condiciones de residencia para continuar.</p>
        </div>
        <a href="#/residente/compromiso" class="boton-cta">Firmar ahora</a>
      </div>
      <div class="cta-firmado" v-else>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg>
        <span>Compromiso firmado. Esperando asignación de habitación por parte del administrador.</span>
      </div>

      <section class="accesos">
        <a href="#/residente/compromiso" class="acceso" :class="{ 'acceso-firmado': firmado }">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>
          <span>Documento de compromiso</span>
          <span v-if="firmado" class="badge-firmado">✓ Firmado</span>
        </a>
        <a href="#/residente/perfil" class="acceso">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 5-7 8-7s7 2 8 7"/></svg>
          <span>Mi perfil</span>
        </a>
      </section>
    </main>

    <!-- ══════════════════════════════════════════════════════════════════
         ETAPA 3: ACTIVO — vista completa
    ══════════════════════════════════════════════════════════════════════ -->
    <main v-else class="contenido">
      <h1>Hola, {{ nombreCorto }}</h1>
      <p class="datos-estudiante">{{ carreraTexto }}</p>

      <section class="estado">
        <h2>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/></svg>
          Solicitud aprobada
        </h2>
        <p>Tu cupo en Residencia {{ perfil.sede }} está listo.</p>
        <ol class="etapas">
          <li v-for="(ok, label) in { Ficha: pasos.ficha, Evaluación: pasos.evaluacion, Asignación: pasos.asignacion, Compromiso: pasos.compromiso }" :key="label">
            <span class="punto" :class="ok ? 'completo' : 'pendiente-step'">
              <svg v-if="ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg>
              <template v-else>{{ label[0] }}</template>
            </span>
            {{ label }}
          </li>
        </ol>
        <div class="progreso"><div class="relleno" style="width: 100%"></div></div>
      </section>

      <section class="accesos">
        <a href="#/residente/residencia" class="acceso">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M10 21v-4h4v4"/></svg>
          <span>Mi residencia</span>
        </a>
        <a href="#/residente/incidencias" class="acceso">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18v3h3l6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/></svg>
          <span>Reportar incidencia</span>
        </a>
        <a href="#/residente/compromiso" class="acceso acceso-firmado">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>
          <span>Documento de compromiso</span>
          <span class="badge-firmado">✓ Firmado</span>
        </a>
        <a href="#/residente/notificaciones" class="acceso">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4"/></svg>
          <span>Notificaciones</span>
        </a>
      </section>

      <h2 class="titulo-notificaciones">Últimas notificaciones</h2>
      <section class="notificaciones">
        <article class="notificacion aprobada">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg>
          <div>
            <h3>Solicitud aprobada</h3>
            <p>Tu cupo fue asignado en Residencia {{ perfil.sede }}.</p>
            <time>Hace poco</time>
          </div>
        </article>
        <article class="notificacion neutra">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>
          <div>
            <h3>Documento firmado</h3>
            <p>Tu compromiso de residencia está registrado.</p>
            <time>Hace poco</time>
          </div>
        </article>
      </section>
    </main>

  </div>
</template>

<style lang="scss">
.vista-pantalla-inicio {
& {
  --azul-oscuro: #26285a;
  --tarjeta: #f1f1f7;
  --borde: #dcdce8;
  --gris: #6b6b7b;
}

& {
  font-family: 'Inter', Arial, sans-serif;
  color: var(--azul-oscuro);
  background: #fff;
  padding-bottom: 76px;
}
button { font-family: inherit; }
a { color: inherit; text-decoration: none; }
svg { flex-shrink: 0; }

/* Encabezado */
.barra-superior {
  background: var(--azul-oscuro);
  color: #fff;
  display: flex; justify-content: space-between; align-items: center;
  padding: 12px 20px;
}
.logo { display: inline-flex; flex-direction: column; align-items: center; }
.logo-icono { width: 18px; height: 18px; }
.logo-texto { font-size: 17px; font-weight: 700; letter-spacing: -0.5px; line-height: 1; }
.derecha { display: flex; align-items: center; gap: 14px; }
.nombre-sistema { font-size: 22px; font-weight: 600; }
.campana { background: none; border: 0; color: #fff; cursor: pointer; display: flex; }
.campana svg { width: 22px; height: 22px; }

/* Menú inferior */
.menu {
  position: fixed; left: 0; right: 0; bottom: 0;
  background: #fff; border-top: 1px solid var(--borde);
  display: flex; justify-content: space-around; padding: 8px 8px 10px;
}
.menu a {
  display: flex; flex-direction: column; align-items: center; gap: 4px;
  font-size: 10px; font-weight: 500; padding: 8px 14px; border-radius: 8px;
}
.menu a svg { width: 20px; height: 20px; }
.menu a.activo { background: var(--tarjeta); font-weight: 700; }

/* Contenido */
.contenido { max-width: 1000px; margin: 0 auto; padding: 24px 20px 32px; }
.contenido h1 { font-size: 26px; font-weight: 700; }
.datos-estudiante { font-size: 12px; color: var(--gris); margin-top: 10px; }

/* Tarjeta de estado */
.estado {
  background: var(--tarjeta); border: 1px solid var(--borde);
  border-radius: 14px; padding: 18px 16px 16px; margin-top: 22px;
}
.estado h2 { display: flex; align-items: center; gap: 8px; font-size: 20px; font-weight: 700; }
.estado h2 svg { width: 22px; height: 22px; }
.estado > p { font-size: 12px; color: var(--gris); margin-top: 12px; }

.estado-pendiente h2 { color: #8a5a00; }
.estado-pendiente { border-color: #f5e0a0; background: #fffbef; }
.estado-aprobado h2 { color: #1e7a46; }
.estado-aprobado { border-color: #c9e6d0; background: #f0faf3; }

/* Pasos */
.etapas { list-style: none; display: flex; justify-content: space-between; margin-top: 18px; }
.etapas li {
  display: flex; flex-direction: column; align-items: center;
  gap: 6px; font-size: 10px; font-weight: 600; flex: 1;
}
.punto {
  width: 26px; height: 26px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 11px; font-weight: 700;
}
.punto.completo { background: var(--azul-oscuro); color: #fff; }
.punto.completo svg { width: 14px; height: 14px; }
.punto.pendiente-step { background: #e0e0ec; color: #9090a8; }

.progreso { height: 4px; background: var(--borde); border-radius: 2px; margin-top: 14px; overflow: hidden; }
.relleno { height: 100%; background: var(--azul-oscuro); transition: width 0.4s ease; }

/* Aviso info (pendiente) */
.aviso-info {
  display: flex; gap: 14px; align-items: flex-start;
  background: #eef3ff; border: 1px solid #c8d8ff; border-radius: 10px;
  padding: 14px 16px; margin-top: 18px;
}
.aviso-info svg { width: 20px; height: 20px; color: #3a5fc8; flex-shrink: 0; margin-top: 2px; }
.aviso-info strong { display: block; font-size: 13px; color: #26285a; }
.aviso-info p { font-size: 12px; color: #4a5a8a; margin-top: 4px; }

/* CTA firmar compromiso (aprobado) */
.cta-compromiso {
  display: flex; align-items: center; gap: 14px;
  background: #fff8e6; border: 1px solid #f5d472; border-radius: 12px;
  padding: 16px; margin-top: 18px;
}
.cta-icono {
  width: 44px; height: 44px; border-radius: 10px;
  background: #f5d472; color: #5a3800;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.cta-icono svg { width: 22px; height: 22px; }
.cta-texto { flex: 1; }
.cta-texto strong { display: block; font-size: 13px; font-weight: 700; }
.cta-texto p { font-size: 11px; color: var(--gris); margin-top: 4px; }
.boton-cta {
  background: var(--azul-oscuro); color: #fff;
  font-size: 11px; font-weight: 700;
  padding: 10px 16px; border-radius: 8px;
  white-space: nowrap;
}
.boton-cta:hover { background: #1d1f46; }

/* CTA firmado */
.cta-firmado {
  display: flex; align-items: center; gap: 10px;
  background: #e4f3e8; border: 1px solid #c9e6d0; border-radius: 12px;
  padding: 14px 16px; margin-top: 18px;
  font-size: 13px; font-weight: 600; color: #1e7a46;
}
.cta-firmado svg { width: 18px; height: 18px; flex-shrink: 0; }

/* Accesos rápidos */
.accesos { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; margin-top: 18px; }
.acceso {
  background: var(--tarjeta); border-radius: 10px; padding: 16px 14px;
  min-height: 92px; display: flex; flex-direction: column;
  justify-content: space-between; gap: 14px;
}
.acceso svg { width: 22px; height: 22px; }
.acceso span { font-size: 12px; font-weight: 700; }
.acceso:hover { background: #e8e8f2; }
.acceso-firmado { border: 1.5px solid #c9e6d0; }
.badge-firmado {
  font-size: 10px !important; font-weight: 700 !important;
  color: #1e7a46; background: #e4f3e8;
  padding: 2px 7px; border-radius: 20px;
}

/* Notificaciones */
.titulo-notificaciones { font-size: 17px; font-weight: 700; margin-top: 28px; }
.notificaciones { display: grid; grid-template-columns: 1fr; gap: 12px; margin-top: 14px; }
.notificacion { display: flex; gap: 12px; align-items: flex-start; border-radius: 8px; padding: 14px; }
.notificacion svg { width: 18px; height: 18px; }
.notificacion h3 { font-size: 13px; font-weight: 700; }
.notificacion p { font-size: 12px; margin-top: 8px; }
.notificacion time { display: block; font-size: 10px; margin-top: 8px; }
.aprobada { background: #e4f3e8; border: 1px solid #c9e6d0; color: #1e7a46; }
.aprobada p, .aprobada time { color: #2f8a57; }
.neutra { background: var(--tarjeta); }
.neutra p, .neutra time { color: var(--gris); }

/* Vista de computadora */
@media (min-width: 900px) {
  & { padding-bottom: 0; }
  .barra-superior { padding: 14px max(32px, calc((100% - 936px) / 2)); }
  .logo-icono { width: 22px; height: 22px; }
  .logo-texto { font-size: 20px; }
  .nombre-sistema { font-size: 26px; }

  .menu {
    position: static; justify-content: flex-start; gap: 8px;
    border-top: 0; border-bottom: 1px solid var(--borde);
    padding: 0 max(24px, calc((100% - 952px) / 2));
  }
  .menu a { flex-direction: row; gap: 8px; font-size: 13px; padding: 14px 12px; border-radius: 0; border-bottom: 2px solid transparent; }
  .menu a.activo { background: none; border-bottom-color: var(--azul-oscuro); }

  .contenido { padding: 40px 32px 48px; }
  .contenido h1 { font-size: 32px; }
  .datos-estudiante { font-size: 14px; }
  .estado { padding: 26px 28px 24px; }
  .estado h2 { font-size: 24px; }
  .estado > p { font-size: 14px; }
  .etapas { max-width: 640px; margin-top: 24px; }
  .etapas li { font-size: 12px; }
  .punto { width: 32px; height: 32px; }
  .accesos { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; margin-top: 24px; }
  .acceso { min-height: 120px; padding: 20px 18px; }
  .acceso svg { width: 26px; height: 26px; }
  .acceso span { font-size: 14px; }
  .cta-compromiso { padding: 20px; }
  .cta-texto strong { font-size: 15px; }
  .cta-texto p { font-size: 13px; }
  .boton-cta { font-size: 13px; padding: 12px 20px; }
  .aviso-info { padding: 18px 20px; }
  .aviso-info strong { font-size: 15px; }
  .aviso-info p { font-size: 13px; }
  .titulo-notificaciones { font-size: 20px; margin-top: 36px; }
  .notificaciones { grid-template-columns: 1fr 1fr; gap: 16px; }
  .notificacion { padding: 18px; }
  .notificacion h3 { font-size: 14px; }
  .notificacion p { font-size: 13px; }
  .notificacion time { font-size: 11px; }
}

}
</style>
