<template>
  <img
    src="/hero-1920.webp"
    srcset="/hero-960.webp 960w, /hero-1920.webp 1920w"
    sizes="100vw"
    alt=""
    fetchpriority="high"
    class="object-cover absolute inset-0 w-full h-full"
  />
  <!-- Dark only behind the text: at the bottom on phones, on the left on wider screens -->
  <div class="absolute inset-0 bg-gradient-to-t to-transparent from-black/85 via-black/60 sm:bg-gradient-to-r sm:from-black/80 sm:via-black/50 sm:to-black/5"></div>
</template>
