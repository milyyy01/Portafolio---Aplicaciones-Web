<script setup>
import ResidenteVolverLayout from '@/layouts/ResidenteVolverLayout.vue'
import { leerPerfilResidente } from '@/utils/datos'
const perfil = leerPerfilResidente()
</script>

<template>
  <ResidenteVolverLayout clase="vista-residencia" titulo="Mi residencia">

      <main class="contenido">
        <section class="modalidad">
          <p class="etiqueta">Modalidad de hospedaje</p>
          <h2>{{ perfil.modalidad || 'Por definir' }}</h2>
          <p class="detalle">{{ perfil.carrera }} · {{ perfil.sede }}</p>
        </section>

        <h3>Habitación asignada</h3>
        <div class="habitacion">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 21V4a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v17M4 21h16M13 12v.5M6 5l-2 1v15"/></svg>
          <div>
            <strong>{{ perfil.habitacion && perfil.habitacion !== 'Sin asignar' ? `Habitación ${perfil.habitacion} • ${perfil.bloque}` : 'Aún no tienes una habitación asignada' }}</strong>
            <span>Residencia {{ perfil.sede || 'universitaria' }}</span>
          </div>
        </div>

        <h3>Historial</h3>
        <p class="detalle">No hay movimientos adicionales registrados para esta cuenta en la demostración.</p>
      </main>
  </ResidenteVolverLayout>
</template>

<style lang="scss">
.vista-residencia {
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

.modalidad { background: #ececf4; border-radius: 14px; padding: 20px; }
.etiqueta { font-size: 11px; color: var(--gris); }
.modalidad h2 { font-size: 24px; font-weight: 700; margin-top: 8px; }
.detalle { font-size: 12px; margin-top: 10px; }

.contenido h3 { font-size: 17px; font-weight: 700; margin: 26px 0 12px; }

.habitacion {
  display: flex;
  align-items: center;
  gap: 14px;
  border: 1px solid var(--borde);
  border-radius: 8px;
  padding: 16px;
}
.habitacion svg { width: 22px; height: 22px; flex-shrink: 0; }
.habitacion strong { display: block; font-size: 13px; }
.habitacion span { display: block; font-size: 12px; color: var(--gris); margin-top: 4px; }

.historial { list-style: none; }
.historial li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #f4f4f8;
  border-radius: 8px;
  padding: 16px 14px;
}
.historial li + li { margin-top: 10px; }
.historial strong { display: block; font-size: 13px; }
.historial li div span { display: block; font-size: 11px; color: var(--gris); margin-top: 6px; }
.estado {
  background: #e2f1e6;
  color: #1e7a46;
  font-size: 11px;
  font-weight: 600;
  padding: 7px 10px;
  border-radius: 6px;
}

/* Vista de computadora */
@media (min-width: 900px) {
  & { background: #fff; }
  .pantalla { max-width: none; }
  .barra-superior { padding: 22px max(32px, calc((100% - 756px) / 2)); }
  .barra-superior h1 { font-size: 20px; }
  .contenido { max-width: 820px; margin: 0 auto; padding: 40px 32px 56px; }
  .modalidad { padding: 28px; }
  .modalidad h2 { font-size: 30px; }
  .etiqueta, .detalle { font-size: 13px; }
  .contenido h3 { font-size: 20px; }
  .habitacion { padding: 20px; }
  .habitacion strong { font-size: 15px; }
  .habitacion span { font-size: 13px; }
  .historial { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .historial li + li { margin-top: 0; }
  .historial strong { font-size: 15px; }
  .historial li div span { font-size: 12px; }
}

}
</style>
