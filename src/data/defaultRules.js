// Shown only while the server has no rules endpoint. Once it does, staff edit the rules in Catálogo > Reglamento.
export const DEFAULT_RULES = [
  {
    icon: 'fa-solid fa-lock',
    title: 'Apartado y pagos',
    description: `La fecha solo se aparta con un anticipo de {anticipo} MXN, el cual no es reembolsable, salvo la excepción descrita en el punto 3.

Al realizar el anticipo, el cliente acepta este reglamento en su totalidad y se considera como contrato de prestación de servicio.

El monto total del evento debe quedar liquidado como mínimo 24 horas antes del evento. No se entrega el lugar si no está liquidado.

Las reservas realizadas por cualquier medio digital (web, WhatsApp, Facebook u otros canales) aceptan automáticamente estos términos y condiciones, sin necesidad de firma física.`,
  },
  {
    icon: 'fa-solid fa-chair',
    title: 'Qué incluye la renta',
    description: `La renta incluye: uso del espacio, mobiliario básico (mesas y sillas), baños y estacionamiento si aplica.

Cualquier servicio adicional (decoración, carpas, limpieza, audio, etc.) deberá ser contratado por separado y con anticipación.`,
  },
  {
    icon: 'fa-solid fa-arrows-rotate',
    title: 'Cambios de fecha y cancelaciones',
    description: `Cancelaciones con más de {dias_cancelacion} días de anticipación: se devolverá el {porcentaje_reembolso} del anticipo. El resto se retiene por gastos administrativos.

Cancelaciones con {dias_cancelacion} días o menos de anticipación: el anticipo no es reembolsable bajo ninguna circunstancia.

Cambios de fecha deben solicitarse con al menos {dias_cambio_fecha} días de anticipación y están sujetos a disponibilidad.

Solo se permite un cambio de fecha por evento.`,
  },
  {
    icon: 'fa-solid fa-id-card',
    title: 'Identificación y entrega',
    description: `El responsable del evento deberá entregar una identificación oficial vigente y comprobante de domicilio para poder recibir el lugar.

El responsable firmará de conformidad la entrega y condiciones del espacio.`,
  },
  {
    icon: 'fa-solid fa-users',
    title: 'Capacidad máxima',
    description: `El número máximo de personas permitidas será el acordado previamente con el cliente.

Superar este número será causa de suspensión inmediata del evento sin derecho a reembolso.`,
  },
  {
    icon: 'fa-solid fa-clock',
    title: 'Horarios',
    description: `El horario incluido en el paquete es de {hora_apertura} a {hora_cierre}.

Las horas extra tienen un costo adicional; pregunta por disponibilidad y tarifas.`,
  },
  {
    icon: 'fa-solid fa-ban',
    title: 'Conducta y uso del lugar',
    description: `Está prohibido causar daños, mal uso del mobiliario o actos de violencia dentro del evento.

En caso de mal uso, el evento podrá ser suspendido sin reembolso alguno.`,
  },
  {
    icon: 'fa-solid fa-triangle-exclamation',
    title: 'Restricciones importantes',
    description: `Está prohibido ingresar vehículos o motocicletas a las áreas verdes.

Está prohibido el uso de confeti, brillantina o materiales similares. Si se detectan residuos, se cobrará una cuota adicional de $300 MXN por limpieza.

La música está permitida, incluyendo norteños, bandas y música en vivo, pero debe respetar el límite de 65 decibeles establecido por el Ayuntamiento de Zapopan.

En caso de sanción por ruido, la multa será responsabilidad del contratante.

Consulta la normativa antirruido del Municipio de Zapopan.`,
  },
  {
    icon: 'fa-solid fa-cloud-rain',
    title: 'Condiciones climáticas',
    description: `En caso de lluvia el día del evento, no se otorgarán reembolsos ni cambios de fecha.

Se recomienda prever el uso de toldos o carpas si el evento será al aire libre.`,
  },
  {
    icon: 'fa-solid fa-broom',
    title: 'Limpieza',
    description: `El espacio debe entregarse limpio y libre de basura u objetos ajenos.

Si no se contrata el servicio de limpieza, el cliente debe recoger y retirar toda la basura.

Se considera limpio si: no hay basura visible, no hay confeti o brillantina, no hay comida o bebida derramada, y el mobiliario está en su lugar original.

Cualquier daño o pérdida en el mobiliario deberá ser cubierto o reemplazado por el responsable del evento.`,
  },
  {
    icon: 'fa-solid fa-shield-halved',
    title: 'Incumplimientos',
    description: `El incumplimiento de este reglamento autoriza a la administración a:

- Suspender el evento en curso sin derecho a reembolso.
- Retener la credencial de identificación entregada hasta que el incidente quede resuelto.`,
  },
  {
    icon: 'fa-solid fa-phone',
    title: 'Contacto de emergencia',
    description: `Para cualquier duda o consulta, no dude en comunicarse con nosotros.`,
  },
]
