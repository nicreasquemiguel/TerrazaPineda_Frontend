export const ROLES = {
  client: { label: 'Cliente', can: 'Solo ve sus propias reservas.' },
  staff: { label: 'Staff', can: 'Maneja reservas, pagos, catálogo y configuración.' },
  admin: { label: 'Administrador', can: 'Todo lo del staff. Además maneja gastos y usuarios, y elimina eventos.' },
}

// A server without roles only says who is staff
export const roleLabel = (user) => ROLES[user?.role || (user?.is_staff ? 'staff' : 'client')].label
export const isAdmin = (user) => user?.role === 'admin'
