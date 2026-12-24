// (1, 'evento', 'eventos') -> "1 evento"
export const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`
