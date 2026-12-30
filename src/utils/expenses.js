// The keys are the ones of Expense in the backend
export const EXPENSE_CATEGORIES = {
  staff: 'Personal',
  cleaning: 'Limpieza',
  supplies: 'Compras e insumos',
  maintenance: 'Mantenimiento',
  utilities: 'Luz, agua, gas e internet',
  equipment: 'Mobiliario y equipo',
  rent: 'Renta',
  advertising: 'Publicidad',
  taxes: 'Impuestos y trámites',
  refund: 'Devolución a cliente',
  construction: 'Construcción',
  other: 'Otro',
}
export const MAIN_VENUE = 1 // the place clients can book today

export const EXPENSE_METHODS = { cash: 'Efectivo', transfer: 'Transferencia', card: 'Tarjeta' }

export const expenseName = (expense) => expense.description || EXPENSE_CATEGORIES[expense.category]
