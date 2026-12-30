import { formatMoney } from '@/utils/money'

const RULE_ICONS = [
  'lock', 'chair', 'arrows-rotate', 'id-card', 'users', 'clock', 'ban', 'triangle-exclamation',
  'cloud-rain', 'broom', 'shield-halved', 'phone', 'music', 'paw', 'car', 'person-swimming',
  'utensils', 'child-reaching', 'ban-smoking', 'wine-bottle', 'circle-info',
].map(name => `fa-solid fa-${name}`)

const EXTRA_ICONS = [
  'mdi:speaker', 'mdi:music', 'mdi:microphone', 'mdi:castle', 'mdi:balloon', 'mdi:party-popper',
  'mdi:broom', 'mdi:grill', 'mdi:silverware-fork-knife', 'mdi:cake-variant', 'mdi:glass-cocktail',
  'mdi:table-chair', 'mdi:tent', 'mdi:lightbulb-outline', 'mdi:clock-plus-outline', 'mdi:account-tie',
]

const formatDay = (day) =>
  new Date(`${day}T00:00:00`).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })

const couponSummary = (c) => [
  `Usado ${c.current_uses} de ${c.max_uses}`,
  c.valid_until && `vence el ${formatDay(c.valid_until)}`,
].filter(Boolean).join(' · ')

// Everything the catalog screen needs to know about each thing staff can edit
export const CATALOG_SECTIONS = [
  {
    key: 'paquetes',
    label: 'Paquetes',
    icon: 'fa-solid fa-box-open',
    endpoint: 'packages',
    singular: 'paquete',
    intro: 'Salen en Inicio, en Precios y al reservar, ordenados por número de personas. Un precio nuevo solo aplica a reservas nuevas.',
    name: i => i.title,
    summary: i => `${i.n_people} personas`,
    value: i => formatMoney(i.price),
    active: 'is_active',
    fields: [
      { key: 'title', label: 'Nombre', type: 'text', required: true, maxlength: 255, placeholder: 'Paquete 50' },
      { key: 'n_people', label: 'Número de personas', type: 'number', required: true, min: 1 },
      { key: 'price', label: 'Precio', type: 'money', required: true, min: 0 },
      { key: 'description', label: 'Descripción (opcional)', type: 'textarea', rows: 3, help: 'El cliente la ve en el detalle de su reserva.' },
    ],
  },
  {
    key: 'extras',
    label: 'Extras',
    icon: 'fa-solid fa-circle-plus',
    endpoint: 'extras',
    singular: 'extra',
    intro: 'Servicios que el cliente puede sumar a su paquete. Un precio nuevo solo aplica a reservas nuevas.',
    name: i => i.name,
    value: i => formatMoney(i.price),
    active: 'is_active',
    fields: [
      { key: 'name', label: 'Nombre', type: 'text', required: true, maxlength: 255, placeholder: 'Bocina' },
      { key: 'price', label: 'Precio', type: 'money', required: true, min: 0 },
      { key: 'icon', label: 'Ícono', type: 'icon', options: EXTRA_ICONS },
    ],
  },
  {
    key: 'lugares',
    label: 'Lugares',
    icon: 'fa-solid fa-location-dot',
    endpoint: 'venues',
    singular: 'lugar',
    intro: 'Por ahora todas las reservas nuevas se hacen en el lugar principal. La dirección y el mapa de Inicio no se cambian desde aquí.',
    name: i => i.name,
    summary: i => i.address,
    badge: i => (i.id === 1 ? 'Principal' : i.coming_soon ? 'Próximamente' : ''),
    locked: i => i.id === 1,
    active: 'active',
    fields: [
      { key: 'name', label: 'Nombre', type: 'text', required: true, maxlength: 255 },
      { key: 'address', label: 'Dirección', type: 'text', maxlength: 255 },
      {
        key: 'coming_soon', label: 'Anunciar en Inicio que abre pronto', type: 'choice', default: false,
        options: [{ value: false, label: 'No' }, { value: true, label: 'Sí' }],
        when: (form, item) => item?.id !== 1,
      },
    ],
  },
  {
    key: 'reglamento',
    label: 'Reglamento',
    icon: 'fa-solid fa-scale-balanced',
    endpoint: 'rules',
    singular: 'regla',
    feminine: true,
    sortable: true,
    intro: 'Es lo que ven los clientes en la página Reglamento, en este orden. Si cambias el orden, revisa los textos que mencionan un número de punto.',
    name: i => i.title,
    summary: i => i.description,
    active: 'is_active',
    wide: true,
    fields: [
      { key: 'title', label: 'Título', type: 'text', required: true, maxlength: 255 },
      { key: 'description', label: 'Texto', type: 'rule', required: true, rows: 10 },
      { key: 'icon', label: 'Ícono', type: 'icon', options: RULE_ICONS },
    ],
  },
  {
    key: 'cupones',
    label: 'Cupones',
    icon: 'fa-solid fa-ticket',
    endpoint: 'coupons',
    singular: 'cupón',
    intro: 'Códigos de descuento que se aplican a una reserva. Solo el staff ve esta lista.',
    name: i => i.code,
    summary: couponSummary,
    value: i => (i.discount_type === 'fixed' ? `−${formatMoney(i.discount_amount)}` : `−${Number(i.discount_percent)}%`),
    active: 'is_active',
    hide: 'Desactivar',
    show: 'Activar',
    hidden: 'Inactivo',
    fields: [
      { key: 'code', label: 'Código', type: 'text', required: true, maxlength: 50, placeholder: 'PINEDA10', uppercase: true },
      {
        key: 'discount_type', label: 'Tipo de descuento', type: 'choice', default: 'percent',
        options: [{ value: 'percent', label: 'Porcentaje' }, { value: 'fixed', label: 'Cantidad fija' }],
      },
      { key: 'discount_percent', label: 'Porcentaje', type: 'percent', required: true, min: 0.01, max: 100, when: f => f.discount_type === 'percent' },
      { key: 'discount_amount', label: 'Cantidad', type: 'money', required: true, min: 0.01, when: f => f.discount_type === 'fixed' },
      { key: 'max_uses', label: 'Usos permitidos', type: 'number', required: true, min: 1, default: 1 },
      { key: 'valid_until', label: 'Último día para usarlo (opcional)', type: 'date' },
    ],
  },
]
