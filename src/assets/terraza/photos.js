// Web versions of the venue photos: `src` is 1600px, `thumb` is 640px.
// The full-size originals stay next to this file and are not bundled.
const files = import.meta.glob('./web/*.webp', { eager: true, import: 'default' })

const photo = (name, alt) => ({
  src: files[`./web/${name}.webp`],
  thumb: files[`./web/${name}-thumb.webp`],
  alt,
})

export const terrazaPhotos = {
  hero: photo('hero', 'Alberca y terraza iluminada al atardecer'),
  albercaflores: photo('albercaflores', 'Arreglo floral junto a la alberca'),
  mesas: photo('mesas', 'Mesas redondas bajo el área techada'),
  mesasadornos: photo('mesasadornos', 'Mesas con mantel y centros de flores'),
  noche: photo('noche', 'Alberca de noche con luces moradas y letrero de neón'),
  atardecer: photo('img_4025', 'Terraza con luces cálidas al atardecer'),
  fiesta: photo('img_4026', 'Fiesta de noche junto a la alberca iluminada'),
  lluvia: photo('img_8695', 'Terraza iluminada con mesas listas en una noche de lluvia'),
}
