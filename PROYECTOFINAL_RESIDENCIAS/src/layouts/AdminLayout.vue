<script setup>
defineProps({ clase: String, pestana: String })
</script>

<template>
  <div :class="['vista', 'rol-admin', clase]">
    <header class="barra-superior">
        <div class="marca">
          <div class="marca-uleam"><strong>ULEAM</strong><span>Universidad Laica Eloy Alfaro de Manabí</span></div>
          <div class="marca-sgru"><strong>SGRU</strong><span>Bienestar estudiantil</span></div>
        </div>
        <div class="acciones">
          <button type="button" class="boton-gestion">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M10 21v-4h4v4"/></svg>
            Gestión de solicitudes
          </button>
          <button type="button" class="boton-gestion" data-cerrar-sesion title="Cerrar sesión" aria-label="Cerrar sesión">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/></svg>
            <span class="texto-boton">Cerrar sesión</span>
          </button>
        </div>
      </header>
      <nav class="pestanas">
        <a href="#" class="pestana activa"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h6"/></svg> {{ pestana }}</a>
        <span class="area">Bienestar estudiantil</span>
      </nav>
    <slot />
  </div>
</template>
