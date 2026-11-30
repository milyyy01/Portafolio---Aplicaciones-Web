<script setup>
defineProps({ clase: String, titulo: String })
</script>

<template>
  <div :class="['vista', 'rol-residente', clase]">
    <div class="pantalla">
      <header class="barra-superior">
        <a href="#/residente/inicio" id="enlaceVolver" aria-label="Volver">&larr;</a>
        <h1>{{ titulo }}</h1>
      </header>
      <slot />
    </div>
  </div>
</template>
