/* Arena Academia Estoica, Camino estilo Duolingo, Mision Tryhard Dorada, Talleres Practicos y Examenes - Mobstar Center */
window.JM = window.JM || {};
(function (JM) {
'use strict';

function personaActiva() {
  return (JM.persona && JM.ui && JM.ui.persona ? JM.persona(JM.ui.persona) : null) || (JM.S && JM.S.equipo && JM.S.equipo[0]) || null;
}
function cerrarModalOverlay() {
  const ov = document.getElementById('overlay');
  if (ov) { ov.classList.remove('on', 'open'); ov.hidden = true; ov.innerHTML = ''; }
  
}
function abrirModalOverlay(html) {
  const ov = document.getElementById('overlay');
  if (ov) {
    ov.innerHTML = html;
    ov.hidden = false;
    ov.classList.add('on');
  }
}

/* ---------- 1. Las 7 Arenas Tematicas Estoicas con Lecciones, Talleres y Examenes ---------- */
const ARENAS_ESTOICAS = [
  {
    n: 1,
    nombre: 'Arena de la Disciplina',
    min: 0,
    sub: 'Rutina diaria, orden y proceso administrativo (Fayol)',
    filosofo: 'Marco Aurelio',
    cita: '«Tienes poder sobre tu mente, no sobre los sucesos externos. Date cuenta de esto y encontrarás la fuerza.»',
    aplicacion: 'No controlas quién pregunta hoy, pero sí controlas tu rutina, el orden del local y el registro diario en el panel.',
    color: '#A4A6A8',
    glow: 'rgba(164, 166, 168, .38)',
    lecciones: [
      {
        titulo: 'Rutina diaria disciplinada: abrir, ejecutar, cerrar',
        resumen: 'La disciplina es hacer lo importante aunque no tengas ganas. En Mobstar se traduce en una rutina fija: abrir con la meta del día y el inventario revisado, trabajar en bloques (contenido a mediodía, seguimiento en la tarde) y cerrar con el registro de ventas, apartados y equipos sin mover en el panel.',
        accion: 'Escribe hoy tu rutina de 3 momentos (abrir, mediodía, cerrar) y cúmplela aunque el día esté lento.'
      },
      {
        titulo: 'Proceso Administrativo (Henri Fayol)',
        resumen: 'Fayol definió 5 funciones clave para cualquier negocio ordenado: Planear (definir meta del día), Organizar (inventario y fotos listas), Dirigir (guiar a Mario), Coordinar (conectar contenido con WhatsApp) y Controlar (medir ventas, gastos y stock en el panel).',
        accion: 'Aplica el ciclo de 5 minutos cada mañana al abrir: meta de hoy, stock listo, tarea de Mario y corte al cerrar.'
      },
      {
        titulo: 'Emprendimiento vs. Negocio vs. Empresa',
        resumen: 'Un emprendimiento prueba una idea; un negocio ya vende pero depende de ti todo el día; una empresa opera con procesos, métricas y equipo. La disciplina de documentar procesos y medir es lo que convierte un negocio que depende de ti en una empresa.',
        accion: 'Documenta hoy un proceso repetible (por ejemplo, cómo se revisa y entrega un equipo) para que otra persona pueda hacerlo igual.'
      }
    ],
    taller: {
      id: 'rutina_fayol',
      titulo: 'Taller práctico: Tu rutina diaria con el proceso de Fayol',
      intro: 'Define qué haces al abrir, a mediodía y al cerrar, y deja tu proceso documentado para que Mario u otro asesor lo repita igual.',
      campos: [
        { k: 'planear', label: 'Planear · Meta del día al abrir', placeholder: 'Meta de hoy...', def: 'Al abrir (11:00): revisar inventario y precios públicos, definir la meta del día y elegir la batalla de la Arena.' },
        { k: 'organizar', label: 'Organizar · Qué debe estar listo', placeholder: 'Fotos, equipos cargados...', def: 'Equipos cargados y limpios, fotos y videos listos, guiones del día preparados la noche anterior.' },
        { k: 'dirigir', label: 'Dirigir y coordinar · Tarea de Mario y contenido', placeholder: 'Tarea de Mario...', def: 'Mario: historias del día, seguimiento a interesados y registro de apartados. Miércoles: grabar 3 Reels.' },
        { k: 'controlar', label: 'Controlar · Corte al cerrar', placeholder: 'Corte diario...', def: 'Corte diario a las 6:00 PM en el panel: ventas, apartados, equipos sin mover y pendientes para mañana.' },
        { k: 'proceso', label: 'Proceso documentado hoy (paso a paso)', placeholder: 'Ej. revisión y entrega de un equipo...', def: 'Entrega de equipo: revisar batería, cámaras y estética frente al cliente, entregar nota con garantía y registrar la venta en el panel.' }
      ]
    },
    examen: [
          {
                "q": "Al abrir, dos clientes preguntan por el mismo modelo y entra una tercera consulta. ¿Cómo atiendes sin dejar a nadie esperando?",
                "opts": [
                      "Contestas solo al que parece tener más dinero",
                      "Envías a cada uno un saludo breve, revisas disponibilidad y los atiendes en orden",
                      "Cierras el chat hasta terminar las publicaciones"
                ],
                "ok": 1,
                "exp": "Un saludo rápido hace que el cliente se sienta atendido. Después revisas existencia y respondes con orden."
          },
          {
                "q": "Un cliente llega por un iPhone y otro asesor no recuerda si ya se preparó la entrega. ¿Qué ayuda a entregarlo sin errores?",
                "opts": [
                      "Usar la misma lista de entrega: revisar equipo, confirmar pago y entregar garantía",
                      "Entregarlo rápido para no hacer fila",
                      "Preguntarle al cliente qué quisiera que revisáramos"
                ],
                "ok": 0,
                "exp": "Un proceso compartido mantiene la misma calidad de atención, sin importar quién entregue."
          },
          {
                "q": "Es un mediodía lento y tienes clientes que preguntaron ayer sin comprar. ¿Qué haces?",
                "opts": [
                      "Esperas a mañana por si ellos vuelven",
                      "Publicas cualquier cosa y das por terminado el día",
                      "Les das seguimiento personal y confirmas si siguen interesados en un equipo disponible"
                ],
                "ok": 2,
                "exp": "El tiempo tranquilo sirve para retomar conversaciones útiles y acercar ventas reales."
          },
          {
                "q": "Vendiste un teléfono y tienes tres clientes esperando información. ¿Qué haces antes de cerrar el día?",
                "opts": [
                      "Registras la venta y dejas anotado el pendiente de cada cliente",
                      "Guardas los datos en tu memoria para el día siguiente",
                      "Registras solo las ventas de accesorios"
                ],
                "ok": 0,
                "exp": "Registrar ventas y pendientes evita confusiones y permite continuar la atención al día siguiente."
          },
          {
                "q": "Un cliente recibe un equipo con un detalle que no se le mencionó. ¿Cuál es la mejor prevención para futuras entregas?",
                "opts": [
                      "Mostrar solo fotos con el mejor ángulo",
                      "Revisar y explicar siempre el estado, la batería y la garantía antes de cobrar",
                      "Dejar de vender equipos seminuevos"
                ],
                "ok": 1,
                "exp": "La revisión clara crea confianza y reduce reclamos después de la compra."
          }
    ]
  },
  {
    n: 2,
    nombre: 'Arena de la Templanza',
    min: 120,
    sub: 'Dinero, Profit First, apartar antes de gastar y flujo de caja',
    filosofo: 'Séneca',
    cita: '«No es pobre el que tiene poco, sino el que desea más.»',
    aplicacion: 'La templanza con el dinero es decidir antes de cobrar: apartar deuda, renta, sueldo y ganancia, y no mezclar el dinero del negocio con el personal.',
    color: '#2dd4bf',
    glow: 'rgba(45,212,191,.36)',
    lecciones: [
      {
        titulo: 'Profit First (Mike Michalowicz) — Prioridad por tu deuda',
        resumen: 'En vez de gastar primero y ahorrar "si sobra", separas tus compromisos en cuanto entra una venta: abono semanal de deuda ($7,500/sem), renta ($6,500/mes), sueldo de Mario ($1,500/jue) y ganancia/cochinito. La idea central: Ventas − Ganancia y pagos apartados = Lo que puedes gastar para operar.',
        accion: 'Cada venta que cierres hoy, aparta inmediatamente su parte para deuda y renta antes de comprar nada.'
      },
      {
        titulo: 'Apartar antes de gastar y controlar impulsos',
        resumen: 'El impulso de compra aparece justo cuando entra dinero. La templanza estoica propone una pausa: esperar 24 horas antes de cualquier gasto no planeado y preguntarte si acerca el pago de la deuda o solo da gusto momentáneo. Define porcentajes fijos por venta para que la decisión ya esté tomada.',
        accion: 'Escribe tus porcentajes por venta y aplica la regla de 24 horas a cualquier compra no planeada.'
      },
      {
        titulo: 'Finanzas personales vs. finanzas del negocio y flujo de caja',
        resumen: 'El dinero del negocio no es tu sueldo: asígnate un monto fijo y no tomes de la caja para gastos personales. El flujo de caja registra lo que entra y sale por semana; puedes tener ganancia en papel y aun así quedarte sin efectivo si no apartas. Revisa cada semana entradas, salidas y saldo disponible.',
        accion: 'Separa hoy una cuenta o sobre personal y otro del negocio, y haz tu flujo de caja semanal.'
      }
    ],
    taller: {
      id: 'templanza_profit_first',
      titulo: 'Taller práctico: Tu reparto Profit First + flujo de caja semanal',
      intro: 'Define cuánto apartas de cada venta y arma tu flujo de caja de la semana con tus compromisos reales.',
      campos: [
        { k: 'deuda', label: 'Meta semanal abono de deuda ($)', placeholder: '7500', def: '7500' },
        { k: 'renta', label: 'Apartado semanal para renta ($6,500/mes ÷ 4)', placeholder: '1625', def: '1625' },
        { k: 'nomina', label: 'Apartado semanal sueldo Mario ($)', placeholder: '1500', def: '1500' },
        { k: 'cochinito', label: 'Porcentaje o monto a ganancia/cochinito', placeholder: '15% de cada ganancia neta', def: '15% de cada ganancia neta' },
        { k: 'personal', label: 'Monto fijo semanal para gastos personales (sin tomar de la caja)', placeholder: 'Ej. $1,000', def: 'Monto fijo semanal definido el lunes; nada de gastos personales desde la caja del negocio.' },
        { k: 'flujo', label: 'Flujo de caja de esta semana (entradas − salidas = saldo)', placeholder: 'Entradas, salidas, saldo...', def: 'Entradas: ventas de la semana. Salidas: deuda $7,500 + renta $1,625 + Mario $1,500 + compras de inventario. Saldo: lo que queda para operar.' }
      ]
    },
    examen: [
          {
                "q": "Un cliente dice que su presupuesto es menor al precio del equipo que vio. ¿Qué le ofreces?",
                "opts": [
                      "El mismo equipo con cualquier descuento que pida",
                      "Un modelo más caro para intentar convencerlo",
                      "Otro equipo disponible que cubra sus necesidades dentro de su presupuesto"
                ],
                "ok": 2,
                "exp": "Recomendar una opción adecuada respeta su presupuesto y mantiene el precio establecido."
          },
          {
                "q": "Recibes el pago de una venta y quieres comprar una decoración nueva para la tienda. ¿Qué va primero?",
                "opts": [
                      "Separar el dinero de costos, pagos y compromisos, y luego decidir si sobra para la compra",
                      "Comprar la decoración porque hubo ventas",
                      "Usar el anticipo de otro cliente"
                ],
                "ok": 0,
                "exp": "Apartar antes de gastar protege la operación y evita usar dinero comprometido."
          },
          {
                "q": "Un cliente manda un comprobante de transferencia y quiere llevarse el teléfono de inmediato. ¿Qué haces?",
                "opts": [
                      "Lo entregas porque el comprobante se ve correcto",
                      "Confirmas que el pago llegó a la cuenta y entonces entregas",
                      "Pides que pague otra vez por seguridad"
                ],
                "ok": 1,
                "exp": "Verificar el ingreso antes de entregar protege al negocio y permite dar certeza al cliente."
          },
          {
                "q": "Vendiste un equipo en $10,000 y te costó $8,800. ¿Cuál es la diferencia antes de otros gastos?",
                "opts": [
                      "$10,000",
                      "$8,800",
                      "$1,200"
                ],
                "ok": 2,
                "exp": "La diferencia entre el precio de venta y el costo es $1,200; todavía falta considerar otros gastos."
          },
          {
                "q": "Quieres apartar un equipo a un cliente que dice que pagará mañana. ¿Qué le explicas?",
                "opts": [
                      "Las condiciones del apartado, el monto y la fecha para completar el pago",
                      "Que solo aparte diciendo su nombre, sin registrar nada",
                      "Que recibirá un descuento diferente cuando vuelva"
                ],
                "ok": 0,
                "exp": "Dejar claras las condiciones desde el inicio evita malentendidos y protege a ambas partes."
          }
    ]
  },
  {
    n: 3,
    nombre: 'Arena del Tiempo',
    min: 280,
    sub: 'Prioridades 80/20, Eisenhower, OKR y Metas SMART',
    filosofo: 'Séneca',
    cita: '«No es que tengamos poco tiempo, sino que perdemos mucho. La vida es suficientemente larga si se invierte bien.»',
    aplicacion: 'Protege tus horas de mayor energía (mediodía) para grabar contenido, cerrar clientes calientes y mover el 20% de equipos que más utilidad dejan.',
    color: '#87888A',
    glow: 'rgba(135, 136, 138, .36)',
    lecciones: [
      {
        titulo: 'Matriz de Eisenhower (Urgente vs. Importante)',
        resumen: 'Divide tus tareas en 4 cuadrantes: 1) Urgente e Importante (hacer ya: cerrar cliente listo, pagar deuda), 2) Importante pero NO urgente (agendar: grabar Reels, entrenar a Mario, alianzas), 3) Urgente pero NO importante (delegar/automatizar), 4) Ni urgente ni importante (eliminar distracciones).',
        accion: 'Bloquea 90 minutos al mediodía solo para Cuadrante 1 y 2 antes de abrir redes para scrollear.'
      },
      {
        titulo: 'Principio de Pareto 80/20 (Vilfredo Pareto)',
        resumen: 'Aproximadamente el 80% de tus resultados provienen del 20% de tus acciones, productos o clientes. En Mobstar, los modelos Pro / Pro Max bien rotados, los combos con accesorios y tus mejores fuentes de tráfico generan la mayor parte de la utilidad.',
        accion: 'Identifica los 3 equipos con mejor rotación/margen de tus 18 productos reales y dales prioridad en historias y Reels.'
      },
      {
        titulo: 'Metas SMART, OKR y Planificación vs. Planeación',
        resumen: 'Planeación es definir el rumbo estratégico (adónde vas en 1 año: 2ª sucursal, red de asesores); planificación es bajar eso a calendario y tareas concretas. Usa metas SMART (Específica, Medible, Alcanzable, Relevante, con Tiempo) y OKR (1 Objetivo ambicioso + 3 Resultados Clave numéricos).',
        accion: 'Escribe un OKR semanal medible que acerque tus pagos de deuda y renta.'
      }
    ],
    taller: {
      id: 'eisenhower_okr',
      titulo: 'Taller práctico: Tu Matriz de Eisenhower + OKR de la semana',
      intro: 'Ordena tu semana real para dejar de apagar fuegos y enfocarte en ventas y crecimiento.',
      campos: [
        { k: 'c1', label: 'Cuadrante 1 (Hacer YA: urgente + importante)', placeholder: 'Responder clientes calientes y cerrar venta de hoy', def: 'Cerrar clientes calientes en WhatsApp y apartar abono semanal.' },
        { k: 'c2', label: 'Cuadrante 2 (Agendar: importante, construye futuro)', placeholder: 'Grabar 3 Reels el miércoles y entrenar a Mario 20 min', def: 'Grabar 3 Reels (miércoles), pedir reseñas en Google y capacitar a Mario.' },
        { k: 'c3', label: 'Cuadrante 3 (Delegar a Mario o plantilla)', placeholder: 'Subir historias diarias y dar seguimiento a cotizaciones', def: 'Historias diarias, seguimiento a prospectos y registro de apartados.' },
        { k: 'c4', label: 'Cuadrante 4 (Eliminar hoy mismo)', placeholder: 'Scrollear sin grabar ni publicar', def: 'Multitasking y desvelarme viendo redes sin crear contenido.' },
        { k: 'okr', label: 'Tu OKR SMART de esta semana', placeholder: 'O: Cubrir semana sin estrés | KR1: 4 ventas...', def: 'Objetivo: Cubrir compromisos semanales | KR1: Cerrar 4 equipos con accesorio · KR2: Publicar 3 Reels · KR3: 5 reseñas nuevas en Google.' }
      ]
    },
    examen: [
          {
                "q": "Tienes un cliente listo para comprar y otro que solo preguntó el precio. ¿A quién atiendes con prioridad?",
                "opts": [
                      "Al que escribió primero, siempre, sin revisar qué necesita",
                      "Al cliente listo para comprar, avisando al otro que enseguida lo atiendes",
                      "A ninguno hasta terminar de grabar el video"
                ],
                "ok": 1,
                "exp": "Priorizar una compra lista no significa ignorar a los demás: avisar les da tranquilidad."
          },
          {
                "q": "Un cliente dice: «Déjame pensarlo». ¿Cómo le das seguimiento?",
                "opts": [
                      "Le escribes cada hora hasta que conteste",
                      "No vuelves a escribirle nunca",
                      "Le preguntas qué le ayudaría a decidir y acuerdas cuándo retomar la conversación"
                ],
                "ok": 2,
                "exp": "Un seguimiento acordado es útil y respetuoso; además revela si quedó alguna duda."
          },
          {
                "q": "Solo tienes 20 minutos al mediodía. ¿Qué tarea acerca más una venta?",
                "opts": [
                      "Responder a clientes interesados y proponerles una hora para revisar el equipo",
                      "Cambiar el diseño de todas las publicaciones anteriores",
                      "Ordenar mensajes de hace varios meses"
                ],
                "ok": 0,
                "exp": "Dedicar los bloques cortos a clientes interesados ayuda a convertir conversaciones en ventas."
          },
          {
                "q": "¿Cuál de estas metas diarias puedes revisar fácilmente al cerrar?",
                "opts": [
                      "Ser más amable con todos",
                      "Atender y dar seguimiento a 8 clientes interesados antes de las 6 PM",
                      "Mejorar mucho las ventas algún día"
                ],
                "ok": 1,
                "exp": "Una meta con cantidad y hora permite saber si se cumplió y ajustar el siguiente día."
          },
          {
                "q": "Publicaste muchos anuncios y notas que pocos generan mensajes. Las recomendaciones de clientes sí traen ventas. ¿Qué haces?",
                "opts": [
                      "Sigues publicando igual para no perder la costumbre",
                      "Dejas de hacer cualquier tipo de publicidad",
                      "Das más tiempo a pedir recomendaciones y revisas qué anuncios sí funcionan"
                ],
                "ok": 2,
                "exp": "Concentrarte en lo que da resultados, sin dejar de medir, mejora el uso de tu tiempo."
          }
    ]
  },
  {
    n: 4,
    nombre: 'Arena de la Sabiduría',
    min: 480,
    sub: 'Hábitos atómicos, Covey, Kaizen y tu FODA real',
    filosofo: 'Epicteto',
    cita: '«No expliques tu filosofía; encárnala. La constancia diaria pesa más que un impulso de un solo día.»',
    aplicacion: 'Construye sistemas pequeños que puedas sostener incluso en días lentos: tu constancia es la ventaja que la competencia no aguanta.',
    color: '#BEC0C3',
    glow: 'rgba(190, 192, 195, .38)',
    lecciones: [
      {
        titulo: 'Los 7 Hábitos (Stephen Covey): Proactividad y Sinergia',
        resumen: 'Ser proactivo significa elegir tu respuesta y actuar sobre tu círculo de influencia en lugar de esperar a que "caigan clientes". La sinergia (Hábito 6) ocurre cuando tú, Mario y tus asesores combinan fortalezas para lograr más juntos que por separado, buscando siempre acuerdos Ganar-Ganar.',
        accion: 'Cuando un día esté lento, activa 1 acción proactiva inmediata (seguimiento + publicación) en lugar de desanimarte.'
      },
      {
        titulo: 'Hábitos Atómicos (James Clear) y Kaizen',
        resumen: 'James Clear explica que los hábitos siguen 4 leyes: hacerlo obvio, atractivo, sencillo y satisfactorio. Sumado al Kaizen (mejora continua japonesa de 1% diario), no necesitas días perfectos de 14 horas: necesitas no romper la cadena dos días seguidos.',
        accion: 'Deja tu guion y equipo listos la noche anterior para que grabar a mediodía tome menos de 15 minutos.'
      },
      {
        titulo: 'Análisis FODA aplicado a Mobstar Center',
        resumen: 'El FODA cruza tu situación interna (Fortalezas y Debilidades) con tu entorno externo (Oportunidades y Amenazas). Sirve para convertir fortalezas en ventas y blindar debilidades antes de que cuesten dinero.',
        accion: 'Completa y guarda abajo el FODA real de Mobstar para usarlo en tus decisiones del trimestre.'
      }
    ],
    taller: {
      id: 'foda_mobstar',
      titulo: 'Taller práctico: Tu Análisis FODA real de Mobstar Center',
      intro: 'Pre-llenado con la realidad actual de Mobstar para que lo ajustes, lo guardes y lo copies cuando quieras.',
      campos: [
        { k: 'f', label: 'Fortalezas (internas)', placeholder: 'Tienda física en GDL, equipos revisados, garantía escrita...', def: 'Tienda física en GDL (Efraín González Luna 2496), revisión frente al cliente, garantía escrita y recomendaciones en ChatGPT.' },
        { k: 'o', label: 'Oportunidades (externas)', placeholder: 'Google Maps, red de asesores, Mobstar Clothes, combos...', def: 'Posicionar Google Business Profile, crecer red de asesores con links, subir combos de accesorios y lanzar Mobstar Clothes.' },
        { k: 'd', label: 'Debilidades (internas a mejorar con Kaizen)', placeholder: 'Seguimiento post-venta, constancia en días lentos...', def: 'Falta de seguimiento post-venta, caídas de constancia por desvelos y necesidad de capacitar más a Mario en modelos.' },
        { k: 'a', label: 'Amenazas (externas a prevenir)', placeholder: 'Políticas de Meta en accesorios, competencia de precio...', def: 'Restricciones de Meta (nunca usar marcas de Apple en accesorios no originales) y guerra de precios en Marketplace.' }
      ]
    },
    examen: [
          {
                "q": "Un cliente entra molesto porque su mensaje tardó en responderse. ¿Qué haces primero?",
                "opts": [
                      "Explicas que tenías muchas cosas que hacer",
                      "Lo escuchas, reconoces la espera y resuelves lo que necesita",
                      "Le dices que si quiere comprar debe tener paciencia"
                ],
                "ok": 1,
                "exp": "Escuchar y hacerse responsable calma la situación y permite volver a la necesidad del cliente."
          },
          {
                "q": "Un cliente quiere cambiar su teléfono porque la batería ya no le dura. ¿Qué le recomiendas?",
                "opts": [
                      "El equipo más caro, aunque no lo necesite",
                      "Cualquier equipo que lleve más tiempo en inventario",
                      "Un equipo disponible destacando su batería y cómo le ayudará en su día a día"
                ],
                "ok": 2,
                "exp": "La mejor recomendación conecta las características del equipo con el problema real del cliente."
          },
          {
                "q": "No conoces una característica del modelo por el que preguntan. ¿Cómo respondes?",
                "opts": [
                      "Dices que lo verificas y le das la información correcta en unos minutos",
                      "Respondes algo aproximado para no perder tiempo",
                      "Cambias de tema hacia otro producto"
                ],
                "ok": 0,
                "exp": "Es mejor verificar que inventar. Una respuesta correcta genera confianza."
          },
          {
                "q": "Después de varias ventas, notas que los clientes preguntan siempre lo mismo sobre la garantía. ¿Qué haces?",
                "opts": [
                      "Esperas a que otro asesor resuelva el problema",
                      "Creas una respuesta clara y la incluyes desde la primera explicación",
                      "Dejas de hablar de la garantía"
                ],
                "ok": 1,
                "exp": "Una mejora pequeña y constante facilita la atención y ayuda a decidir."
          },
          {
                "q": "Un compañero atiende muy bien a clientes que dudan. ¿Cómo aprovechas eso?",
                "opts": [
                      "Guardas distancia para competir con él",
                      "Copias sus mensajes sin entender cuándo usarlos",
                      "Le pides que te muestre cómo escucha y recomienda, y practican juntos"
                ],
                "ok": 2,
                "exp": "Aprender entre compañeros mejora la atención de todo el equipo."
          }
    ]
  },
  {
    n: 5,
    nombre: 'Arena de la Comunicación',
    min: 720,
    sub: 'Oferta Hormozi, Persuasión Cialdini y Negociación Chris Voss',
    filosofo: 'Marco Aurelio',
    cita: '«Habla con claridad, serenidad y verdad: quien aporta certeza no necesita rogar ni regalar su trabajo.»',
    aplicacion: 'Convierte preguntas de "¿cuánto?" y pedidos de descuento en cierres firmes protegiendo tu margen con valor real y empatía táctica.',
    color: '#fbbf24',
    glow: 'rgba(251,191,36,.36)',
    lecciones: [
      {
        titulo: 'Ecuación de Valor (Alex Hormozi — $100M Offers)',
        resumen: 'El cliente percibe más valor cuando subes el Resultado Soñado y la Probabilidad de éxito, y reduces el Tiempo de espera y el Esfuerzo. En Mobstar: te llevas tu iPhone HOY en GDL, lo revisas frente a nosotros, lleva garantía escrita y te ayudamos a pasar tus datos + combo de accesorio.',
        accion: 'Nunca digas solo el precio: acompaña cada precio con 3 pruebas de valor (revisión en tienda, garantía escrita y entrega hoy).'
      },
      {
        titulo: 'Los 6 Principios de Persuasión (Robert Cialdini)',
        resumen: '1) Reciprocidad (da una guía o revisión útil antes de pedir compra), 2) Compromiso/Coherencia (micro-síes: "¿lo buscas en 128 o 256 GB?"), 3) Prueba social (entregas y reseñas reales), 4) Autoridad (explicar batería y garantía como experto), 5) Simpatía (trato cercano) y 6) Escasez real (piezas únicas en stock).',
        accion: 'Usa prueba social real y escasez honesta ("solo tenemos 1 pieza en este color hoy") en tus respuestas de WhatsApp.'
      },
      {
        titulo: 'Negociación táctica (Chris Voss) para quien pide descuento',
        resumen: 'Cuando un cliente pide rebaja, no te pongas a la defensiva ni regales tu margen. Usa empatía táctica y etiquetado ("Parece que buscas cuidar tu presupuesto sin arriesgarte con un equipo sin garantía") seguido de una pregunta calibrada ("¿Cómo hacemos para que te lo lleves hoy con garantía completa? ¿Te conviene más apartarlo con $1,000 o ver una opción más accesible?").',
        accion: 'Guarda y practica tus 3 respuestas Voss para que ni tú ni Mario regalen descuento por reflejo.'
      }
    ],
    taller: {
      id: 'hormozi_voss',
      titulo: 'Taller práctico: Oferta irresistible (Hormozi) + Respuestas anti-descuento (Chris Voss)',
      intro: 'Ajusta tu guion de valor y respuesta a descuentos; al guardarlo queda listo para copiar a WhatsApp.',
      campos: [
        { k: 'oferta', label: 'Tu Oferta Hormozi en 1 párrafo', placeholder: 'Te llevas tu iPhone hoy en tienda...', def: 'Te llevas tu iPhone hoy mismo en nuestra tienda de Guadalajara: lo revisas antes de pagar, incluye 90 días de garantía por escrito, traspaso de datos sin costo y precio especial en combo con cargador o audífonos inalámbricos.' },
        { k: 'voss1', label: 'Respuesta Chris Voss cuando dicen "está caro / dame descuento"', placeholder: 'Parece que buscas...', def: 'Parece que buscas cuidar tu inversión sin arriesgarte a que te fallen después. Nuestro precio es fijo porque incluye revisión completa y garantía escrita en tienda física. ¿Cómo te queda mejor: apartarlo hoy con $1,000 o vemos un modelo dentro de tu presupuesto?' },
        { k: 'voss2', label: 'Respuesta cuando dicen "lo voy a pensar"', placeholder: 'Suena a que hay algo...', def: 'Claro, sin presión. Suena a que hay un detalle que todavía no te convence al 100%, ¿es la capacidad, el presupuesto o la garantía? Te lo aclaro en 1 minuto.' },
        { k: 'cialdini', label: 'Prueba social + Escasez real que vas a mencionar hoy', placeholder: 'Solo 1 pieza en stock + reseñas en Google...', def: 'Solo queda 1 pieza de este modelo en tienda hoy y puedes revisar nuestras entregas y reseñas reales en Guadalajara.' }
      ]
    },
    examen: [
          {
                "q": "Un cliente escribe: «¿Cuánto?» y no dice nada más. ¿Qué respuesta abre mejor la conversación?",
                "opts": [
                      "Das el precio claro y preguntas para qué usa el teléfono o qué modelo busca",
                      "Respondes únicamente con el número",
                      "Le mandas todo el catálogo sin escribir nada"
                ],
                "ok": 0,
                "exp": "Dar información clara y hacer una pregunta sencilla permite orientar la recomendación."
          },
          {
                "q": "Un cliente revisa el mismo precio con otra tienda y pide descuento. ¿Qué haces?",
                "opts": [
                      "Bajas el precio de inmediato",
                      "Explicas con calma el estado del equipo, la garantía y lo que incluye, manteniendo el precio",
                      "Le dices que la otra tienda vende productos malos"
                ],
                "ok": 1,
                "exp": "Mostrar el valor real ayuda al cliente a comparar sin discutir ni reducir el margen."
          },
          {
                "q": "El modelo que busca un cliente se acaba de vender. ¿Qué le dices?",
                "opts": [
                      "Que todavía hay, para que venga a la tienda",
                      "Que no hay nada disponible",
                      "Que ese modelo ya se vendió y le propones dos alternativas disponibles parecidas"
                ],
                "ok": 2,
                "exp": "Ser honesto y ofrecer alternativas mantiene la confianza y la oportunidad de venta."
          },
          {
                "q": "Un cliente duda porque nunca ha comprado en Mobstar. ¿Qué genera más confianza?",
                "opts": [
                      "Mostrarle videos reales del equipo, explicarle la garantía y proponerle revisarlo",
                      "Insistir en que compre antes de que se acabe",
                      "Prometerle beneficios que no están confirmados"
                ],
                "ok": 0,
                "exp": "Las pruebas reales y una garantía clara reducen la inseguridad del cliente."
          },
          {
                "q": "El cliente ya eligió modelo y color y pregunta cómo puede recibirlo. ¿Qué haces?",
                "opts": [
                      "Empiezas a mostrarle otros cinco modelos",
                      "Le propones una hora de entrega o de visita y confirmas la forma de pago",
                      "Le dices que te vuelva a escribir cuando pueda"
                ],
                "ok": 1,
                "exp": "Cuando el cliente muestra intención de compra, facilita el siguiente paso para cerrar."
          }
    ]
  },
  {
    n: 6,
    nombre: 'Arena de la Expresión',
    min: 1000,
    sub: 'StoryBrand, Jobs to be Done, Nicho y AMAI 2026 en GDL',
    filosofo: 'Séneca',
    cita: '«Quien no sabe a qué puerto navega, ningún viento le es favorable.»',
    aplicacion: 'Habla directamente a tu cliente ideal en Guadalajara con un mensaje tan claro que en 5 segundos entienda por qué comprar en Mobstar.',
    color: '#989A9C',
    glow: 'rgba(152, 154, 156, .36)',
    lecciones: [
      {
        titulo: 'StoryBrand (Donald Miller): El cliente es el héroe',
        resumen: 'No hables solo de ti: el héroe es el cliente que quiere un buen iPhone sin miedo a que lo estafen. Mobstar es el guía confiable con un plan simple de 3 pasos: 1) Elige tu modelo en catálogo, 2) Revísalo en tienda física en GDL, 3) Llévatelo con garantía escrita.',
        accion: 'Usa siempre un llamado a la acción claro y único ("Mándanos WhatsApp al 33 4927 5016 y apártalo hoy").'
      },
      {
        titulo: 'Propuesta de Valor, Jobs to be Done (Clayton Christensen) y Encuestas',
        resumen: 'La gente no compra un teléfono solo por especificaciones: "contrata" un producto para un trabajo concreto (grabar contenido para su negocio, trabajar rápido, estrenar sin pagar precio de tienda departamental). Preguntar a 10 clientes reales qué dudaban antes de comprar te da tus mejores guiones.',
        accion: 'Manda la encuesta de 4 preguntas a tus últimos contactos o clientes para descubrir su "trabajo por hacer" real.'
      },
      {
        titulo: 'Segmentación, Smallest Viable Audience (Seth Godin) y Regla AMAI 2026',
        resumen: 'Seth Godin enseña a servir primero a tu "audiencia mínima viable" antes de querer gustarle a todos. En México, la Regla AMAI 2026 (actualizada con ENIGH 2024) clasifica hogares en 7 niveles socioeconómicos (A/B, C+, C, C-, D+, D y E) usando 6 variables donde hoy pesan más escolaridad del jefe de hogar y personas ocupadas (y menos dormitorios, internet y autos). En GDL/Zapopan: C+ y A/B buscan Pro/Pro Max con garantía y trato impecable; C y C- buscan seminuevos 13–15 calidad-precio y combos.',
        accion: 'Define 1 nicho prioritario esta semana en Guadalajara y adapta tu mensaje a lo que más valora ese segmento.'
      }
    ],
    taller: {
      id: 'storybrand_amai_encuesta',
      titulo: 'Taller práctico: Tu nicho AMAI en GDL + Encuesta real de 4 preguntas',
      intro: 'Define a quién le hablas hoy en Guadalajara y copia la encuesta real para mandar por WhatsApp.',
      campos: [
        { k: 'nicho', label: 'Tu Smallest Viable Audience + Nivel AMAI 2026 en GDL', placeholder: 'Jóvenes profesionistas y creadores NSE C+ / C en Zapopan y Providencia', def: 'Jóvenes profesionistas, emprendedores y universitarios en Zapopan y Guadalajara (AMAI C+ y C) que buscan iPhone revisado con garantía sin pagar precio de plaza comercial.' },
        { k: 'jtbd', label: 'Job to be Done (qué trabajo contrata el cliente)', placeholder: 'Tener excelente cámara y confianza sin riesgo de fraude', def: 'Renovar su celular para trabajar y crear contenido con excelente cámara, sin miedo a reportes o fallas ocultas.' },
        { k: 'story', label: 'Mensaje StoryBrand en 1 frase', placeholder: 'Consigue tu iPhone en GDL sin arriesgar tu dinero...', def: 'Consigue tu iPhone en Guadalajara sin arriesgar tu dinero: lo revisas en tienda, te lo llevas hoy y cuentas con garantía escrita.' },
        { k: 'encuesta', label: 'Encuesta real de 4 preguntas para mandar hoy por WhatsApp', placeholder: '1. ¿Qué modelo buscas?...', def: 'Hola, te tomo 30 segundos para mejorar Mobstar Center en GDL:\n1) ¿Qué es lo que más te da desconfianza al comprar un iPhone seminuevo?\n2) ¿Para qué lo usas más (trabajo, cámara/redes, diario)?\n3) ¿Qué te convence más: garantía escrita, revisar en tienda o combo con accesorio?\n4) ¿En qué zona de GDL/Zapopan te queda mejor recoger?' }
      ]
    },
    examen: [
          {
                "q": "Quieres vender unos audífonos inalámbricos que no son originales. ¿Cómo los anuncias?",
                "opts": [
                      "Con el nombre de una marca famosa para que la gente los encuentre",
                      "Como «Audífonos inalámbricos tipo Pro», explicando sus características reales",
                      "Usando fotos oficiales de otra marca"
                ],
                "ok": 1,
                "exp": "Los nombres genéricos y la información real evitan confundir al cliente y cumplen las reglas de publicación."
          },
          {
                "q": "Una mamá busca teléfono para su hijo y un fotógrafo busca otro para trabajar. ¿Qué haces?",
                "opts": [
                      "Les recomiendas exactamente el mismo equipo con el mismo mensaje",
                      "Les das solo la lista de precios",
                      "Preguntas qué necesitan y resaltas lo más útil para cada uno"
                ],
                "ok": 2,
                "exp": "Adaptar la explicación al uso del cliente hace que la recomendación sea más valiosa."
          },
          {
                "q": "Quieres entender por qué algunos clientes visitan la tienda y se van sin comprar. ¿Qué pregunta sirve más?",
                "opts": [
                      "«¿Qué te impidió decidirte hoy o qué te hubiera ayudado?»",
                      "«¿Te gustó todo lo que viste?»",
                      "«¿Cuántos seguidores tienes?»"
                ],
                "ok": 0,
                "exp": "Una pregunta abierta permite conocer la razón real y mejorar la atención."
          },
          {
                "q": "¿Qué frase comunica mejor el beneficio de un teléfono a alguien que toma muchas fotos?",
                "opts": [
                      "«Tiene una pantalla y varias cámaras»",
                      "«Puedes tomar fotos nítidas de tus viajes y guardar muchas gracias a su capacidad»",
                      "«Este es el teléfono del momento, cómpralo»"
                ],
                "ok": 1,
                "exp": "Explicar el beneficio en palabras cotidianas ayuda al cliente a imaginar cómo usará el producto."
          },
          {
                "q": "Un cliente no domina términos técnicos. ¿Cómo le explicas la diferencia entre dos modelos?",
                "opts": [
                      "Usas más términos para demostrar conocimiento",
                      "Le dices que compre el más nuevo",
                      "Comparas dos o tres diferencias prácticas según lo que él necesita"
                ],
                "ok": 2,
                "exp": "Una comparación breve y sencilla facilita una buena decisión."
          }
    ]
  },
  {
    n: 7,
    nombre: 'Arena Publicidad Casi Gratis',
    min: 1320,
    sub: 'Tendencias 2025–2026: Ganchos 3s, UGC, DM, WhatsApp, GBP e IA (GEO)',
    filosofo: 'Epicteto',
    cita: '«Haz el mejor uso de lo que está en tu poder, y toma lo demás como venga.»',
    aplicacion: 'No necesitas gran presupuesto en anuncios: domina alcance orgánico 2026, confianza local en Google y visibilidad en respuestas de IA.',
    color: '#34d399',
    glow: 'rgba(52,211,153,.38)',
    lecciones: [
      {
        titulo: 'Reels/TikTok 2025–2026: Gancho de 3 segundos, envíos por DM y UGC',
        resumen: 'Los primeros 1–3 segundos deciden la retención: abre en 0.0 s con el visual más fuerte (el equipo en mano o la prueba de cámara), cero saludos largos. La señal más potente para llegar a no-seguidores hoy son los envíos por DM ("mándaselo a quien busca iPhone"). Usa máximo 5 hashtags, sin marcas de agua, y apoya con UGC y testimonios reales de entregas.',
        accion: 'Graba hoy 1 video vertical abriendo directo con el gancho visual en el segundo 0.'
      },
      {
        titulo: 'Social Selling por DM, Canales de WhatsApp, Grupos FB y Marketplace',
        resumen: 'Convierte comentarios y DMs en conversaciones rápidas hacia WhatsApp (donde cierras el 100%). Crea un Canal/Comunidad de WhatsApp para avisar en cuanto llegan equipos nuevos antes que nadie, y publica en grupos de Facebook y Marketplace respetando la regla de Meta: cero nombres de Apple en accesorios no originales.',
        accion: 'Publica hoy 1 alerta de "recién llegado" en tu canal/estados de WhatsApp y 1 anuncio con gancho en grupos locales.'
      },
      {
        titulo: 'Google Business Profile, Reseñas y GEO (Aparecer en respuestas de IA)',
        resumen: 'Cada vez más personas preguntan a ChatGPT, Gemini o Perplexity dónde comprar celulares confiables en Guadalajara. Las redes descubren, pero las IA citan sobre todo tu propio sitio web (mobstarcenter.com) cuando declara claro dirección, horario, catálogo y garantía, respaldado por un Google Business Profile activo y reseñas reales constantes.',
        accion: 'Pide hoy reseña en Google Maps a 3 clientes satisfechos mencionando "iPhone en Guadalajara" y "garantía".'
      }
    ],
    taller: {
      id: 'publi_gratis_2026',
      titulo: 'Taller práctico: Kit publicable HOY con $0 de pauta',
      intro: 'Tres piezas listas para copiar y publicar hoy mismo: Reel con gancho de 3s, mensaje de WhatsApp y pedido de reseña en Google.',
      campos: [
        { k: 'reel', label: 'Guion Reel hoy (Gancho 0–3 s + CTA para enviar por DM)', placeholder: '[0-3s] ¿Cuánto cuesta realmente un iPhone revisado en GDL?...', def: '[0-3s] (Mostrando iPhone en mano) "Antes de pagar de más por un iPhone en Guadalajara, revisa esto."\n[3-15s] En Mobstar Center revisas batería, cámaras y estética frente a nosotros y te lo llevas con garantía por escrito.\n[15-22s] Mándale este video al amigo que quiere cambiar de cel y escríbenos por WhatsApp al 33 4927 5016. #iPhoneGuadalajara #CelularesGDL #Zapopan' },
        { k: 'wa', label: 'Post para Canal / Estados de WhatsApp hoy', placeholder: 'Acaba de entrar inventario...', def: 'LISTA DE HOY EN MOBSTAR CENTER (GDL)\nEquipos revisados y con garantía escrita para entrega inmediata:\n• iPhone 17 Pro Max 2 TB Naranja — $19,000\n• iPhone 14 Pro Max 128 GB Negro — $9,700\n• Cable USB-C trenzado 2 m — $450 (2 por $850)\nResponde este mensaje para apartar el tuyo hoy.' },
        { k: 'resena', label: 'Mensaje para pedir reseña en Google Business Profile', placeholder: '¡Gracias por tu compra!...', def: '¡Hola! Qué gusto que estrenes tu equipo con Mobstar Center. ¿Nos apoyarías 30 segundos dejándonos tu reseña en Google Maps contando cómo te fue con la atención y garantía? Nos ayuda muchísimo a que más personas en Guadalajara nos encuentren.' }
      ]
    },
    examen: [
          {
                "q": "Grabarás un video corto de un equipo disponible. ¿Cómo empiezas?",
                "opts": [
                      "Con varios segundos mostrando el letrero de la tienda",
                      "Mostrando desde el inicio el equipo y una situación que le importe al cliente",
                      "Leyendo toda la ficha técnica"
                ],
                "ok": 1,
                "exp": "Los primeros segundos deben captar la atención y mostrar algo útil."
          },
          {
                "q": "Un cliente feliz acepta compartir su experiencia. ¿Qué haces antes de publicar?",
                "opts": [
                      "Le pides permiso y proteges sus datos personales",
                      "Publicas la conversación completa con su número",
                      "Cambias su comentario para que suene mejor"
                ],
                "ok": 0,
                "exp": "El permiso y la privacidad respetan al cliente y mantienen la autenticidad."
          },
          {
                "q": "Alguien pregunta en Marketplace por un artículo publicado. ¿Cómo continúas?",
                "opts": [
                      "Le respondes días después con un mensaje automático genérico",
                      "Le mandas repetidamente otros productos",
                      "Le contestas con disponibilidad y lo invitas a WhatsApp para darle atención personal"
                ],
                "ok": 2,
                "exp": "Una respuesta rápida y un canal claro facilitan continuar la conversación."
          },
          {
                "q": "¿Cuándo conviene pedir una reseña a un cliente?",
                "opts": [
                      "Después de entregar y comprobar que quedó satisfecho",
                      "Antes de saber qué producto busca",
                      "Solo si compras una valoración"
                ],
                "ok": 0,
                "exp": "Pedirla después de una buena experiencia es natural y respetuoso."
          },
          {
                "q": "Tienes un equipo nuevo en inventario. ¿Qué publicación ayuda más a venderlo hoy?",
                "opts": [
                      "Una foto borrosa sin información",
                      "Fotos reales, estado, batería, precio público y cómo apartarlo o verlo",
                      "Una frase misteriosa sin mostrar el producto"
                ],
                "ok": 1,
                "exp": "La información concreta responde dudas y permite que el interesado avance."
          }
    ]
  },
  {
    n: 8,
    nombre: 'Arena de la Persistencia',
    min: 1680,
    sub: 'Canvas, Matriz BCG, 4P/7P, Lean Startup, Océano Azul y seguimiento constante',
    filosofo: 'Epicteto',
    cita: '«Ninguna cosa grande nace de repente; dale tiempo, sistema y repetición.»',
    aplicacion: 'Construye una empresa que crezca con procesos claros: valida rápido, diferencia tu oferta y forma líderes como Mario para escalar.',
    color: '#BBBCBF',
    glow: 'rgba(187, 188, 191, .4)',
    lecciones: [
      {
        titulo: '4P/7P, Business Model Canvas y Matriz BCG aplicada a tus 4 líneas',
        resumen: 'La mezcla de marketing (Producto, Precio, Plaza, Promoción + Personas, Procesos y Evidencia física) y el Business Model Canvas (Osterwalder & Pigneur) mapean todo tu negocio en 1 hoja. Con la Matriz BCG (Boston Consulting Group) clasificas tus 4 líneas: Celulares seminuevos (Vaca/Estrella: flujo de caja hoy), Accesorios (Estrella: alto margen en combos), Mobstar Clothes (Interrogación: validar antes de invertir fuerte) y Fitness (Interrogación: experimento controlado).',
        accion: 'Completa abajo tu Canvas y Matriz BCG para decidir dónde meter tiempo y dinero este trimestre.'
      },
      {
        titulo: 'Lean Startup (Eric Ries) y Océano Azul (Kim & Mauborgne)',
        resumen: 'Lean Startup evita quemar dinero: lanza experimentos baratos con fecha y métrica (Construir → Medir → Aprender) antes de comprar inventario grande (ej. preventa de 10 playeras de Mobstar Clothes). Océano Azul te saca de pelear por precio creando una propuesta distinta: experiencia transparente, combos curados y entrega con confianza.',
        accion: 'Diseña cada nueva idea como experimento de 7 días con presupuesto mínimo y meta clara.'
      },
      {
        titulo: 'Persistir en el seguimiento post-venta',
        resumen: 'La mayoría de las ventas se pierde por dejar de dar seguimiento. Persistir es volver a escribir con valor (estado del equipo, accesorio útil, garantía) sin presionar, y pedir reseña y recomendación después de cada entrega. La constancia semanal vence al esfuerzo de un solo día.',
        accion: 'Haz hoy seguimiento a 5 clientes anteriores: pregunta cómo va su equipo y ofréceles un accesorio compatible o que te recomienden.'
      },
    ],
    taller: {
      id: 'canvas_bcg_escala',
      titulo: 'Taller práctico: Business Model Canvas + Matriz BCG + Plan Lean de Mobstar',
      intro: 'Tu mapa ejecutivo de 1 hoja para dirigir las 4 líneas y sostener el crecimiento con seguimiento.',
      campos: [
        { k: 'canvas_vp', label: 'Canvas · Propuesta de valor + Segmento + Canales', placeholder: 'iPhones revisados con garantía...', def: 'Propuesta: iPhones revisados con garantía escrita y entrega inmediata en GDL. Segmento: C+ y C en GDL/Zapopan. Canales: Reels, Marketplace, Google/IA → cierre en WhatsApp y tienda física.' },
        { k: 'canvas_ing', label: 'Canvas · Fuentes de ingreso y estructura de costos', placeholder: 'Venta directa, combos, encargos ($1,000), asesores...', def: 'Ingresos: venta inmediata, combos con accesorios, encargos con $1,000 de apartado y red de asesores. Costos clave: renta $6,500, nómina Mario $1,500/sem, abono deuda $7,500/sem.' },
        { k: 'bcg', label: 'Matriz BCG de tus 4 líneas (Celulares, Accesorios, Ropa, Fitness)', placeholder: 'Vaca/Estrella: Celulares...', def: 'Estrella/Vaca: Celulares seminuevos (flujo principal). Estrella margen: Accesorios en combo. Interrogación 1: Mobstar Clothes (validar con preventa Lean). Interrogación 2: Fitness (probar demanda antes de meter capital).' },
        { k: 'lean', label: 'Experimento Lean Startup de 7 días (sin quemar capital)', placeholder: 'Preventa de 10 piezas...', def: 'Experimento 7 días: lanzar 3 diseños de Mobstar Clothes en historias/WhatsApp con apartado; solo producir si hay ≥8 interesados confirmados.' },
        { k: 'seguimiento', label: 'Plan de seguimiento post-venta de esta semana', placeholder: 'A quién escribir y qué decir...', def: 'Escribir a 5 clientes anteriores: preguntar cómo va su equipo, ofrecer accesorio compatible y pedir reseña en Google y recomendación.' },
      ]
    },
    examen: [
          {
                "q": "Un cliente dice que ya no quiere el equipo porque encontró otro. ¿Cómo respondes?",
                "opts": [
                      "Insistes en que el tuyo es mejor y el otro está mal",
                      "Agradeces, le preguntas con respeto qué le gustó de la otra opción y quedas disponible",
                      "Bloqueas al cliente"
                ],
                "ok": 1,
                "exp": "Una respuesta cordial conserva la relación y te da información para mejorar."
          },
          {
                "q": "Terminaste una venta. ¿Qué seguimiento aporta más?",
                "opts": [
                      "Preguntar al día siguiente si todo funciona bien y ofrecer ayuda",
                      "Escribirle solo para venderle algo inmediatamente",
                      "No contactarlo bajo ninguna circunstancia"
                ],
                "ok": 0,
                "exp": "El seguimiento posventa demuestra atención y favorece recomendaciones."
          },
          {
                "q": "Un cliente regresa porque tiene un problema dentro de la garantía. ¿Qué haces?",
                "opts": [
                      "Le dices que la garantía solo aplica si vuelve a comprar",
                      "Lo envías con otra persona sin explicarle",
                      "Lo escuchas, revisas el equipo y le explicas los pasos de su garantía"
                ],
                "ok": 2,
                "exp": "Atender una garantía con claridad protege la confianza y la reputación."
          },
          {
                "q": "Probaste un anuncio y casi nadie respondió. ¿Qué es mejor?",
                "opts": [
                      "Cambiar un elemento, como el inicio del video, y comparar resultados",
                      "Repetir exactamente lo mismo durante un mes",
                      "Abandonar todas las publicaciones"
                ],
                "ok": 0,
                "exp": "Probar pequeños cambios permite aprender qué funciona sin perder constancia."
          },
          {
                "q": "Un cliente lleva varios días interesado pero no decide entre dos equipos. ¿Qué haces?",
                "opts": [
                      "Le mandas más opciones cada día",
                      "Le resumes las diferencias principales según su uso y le recomiendas uno",
                      "Le dices que cualquiera sirve"
                ],
                "ok": 1,
                "exp": "Reducir las opciones a lo importante ayuda a decidir sin presionar."
          }
    ]
  },
  {
    n: 9,
    nombre: 'Arena del Liderazgo',
    min: 2100,
    sub: 'Formar asesores, delegar con sistemas, retroalimentación, cultura y red de revendedores',
    filosofo: 'Marco Aurelio',
    cita: '«Lo que no beneficia al enjambre, tampoco beneficia a la abeja.»',
    aplicacion: 'Liderar es hacer crecer a otros: Mario aprende, luego enseña a nuevos asesores, y la red de revendedores crece con reglas claras y buen trato.',
    color: '#f59e0b',
    glow: 'rgba(245,158,11,.38)',
    lecciones: [
      {
        titulo: 'Formar y guiar asesores: Mario aprende y luego enseña',
        resumen: 'Un asesor nuevo aprende mejor con un método: observar, practicar y recibir corrección. Mario primero domina modelos, precios públicos, objeciones y cierre; después acompaña a otros asesores con el mismo checklist, sin compartir costos de proveedor.',
        accion: 'Agenda esta semana una sesión de 15 minutos donde Mario explique un modelo y practique una objeción.'
      },
      {
        titulo: 'Delegar con sistemas y dar retroalimentación',
        resumen: 'Delegar no es soltar la tarea: es entregar resultado esperado, proceso, fecha y forma de revisar. La retroalimentación útil es específica, oportuna y respetuosa: primero lo que salió bien, luego una mejora concreta y el siguiente paso acordado.',
        accion: 'Delega hoy una tarea a Mario con resultado, proceso y hora de revisión, y dale retroalimentación al final del día.'
      },
      {
        titulo: 'Cultura del equipo y red de revendedores',
        resumen: 'La cultura es lo que el equipo hace cuando nadie lo supervisa: trato honesto, precio público fijo, garantía clara y registro en el panel. La red de revendedores crece si cada asesor tiene reglas claras, comisión justa, su link personal y reconocimiento por resultados.',
        accion: 'Escribe 5 reglas de cultura Mobstar y el plan para sumar 2 revendedores este mes.'
      }
    ],
    taller: {
      id: 'liderazgo_asesores',
      titulo: 'Taller práctico: Plan para formar asesores y crecer la red de revendedores',
      intro: 'Define cómo Mario aprende, cómo enseña y cómo delegas con sistemas.',
      campos: [
        { k: 'formar', label: 'Plan de formación de Mario (qué domina y qué practica)', placeholder: 'Modelos, objeciones, cierre...', def: 'Semana 1: modelos y precios públicos. Semana 2: objeciones y respuestas anti-descuento. Semana 3: cierre y registro de venta en el panel.' },
        { k: 'delegar', label: 'Tarea delegada con sistema (resultado, proceso, revisión)', placeholder: 'Tarea...', def: 'Historias diarias: 3 historias con producto real y precio público, proceso en checklist, revisión a las 6:00 PM.' },
        { k: 'feedback', label: 'Retroalimentación de hoy (bien + mejora + siguiente paso)', placeholder: 'Lo que salió bien...', def: 'Bien: contestó rápido a los clientes. Mejora: mencionar garantía escrita. Siguiente paso: practicar mañana con 2 clientes.' },
        { k: 'cultura', label: '5 reglas de cultura Mobstar', placeholder: '1) ...', def: '1) Precio público fijo. 2) Honestidad sobre el estado del equipo. 3) Garantía por escrito. 4) Registrar todo en el panel. 5) Seguimiento después de cada venta.' },
        { k: 'red', label: 'Plan para sumar revendedores este mes', placeholder: 'Meta y acciones...', def: 'Sumar 2 revendedores: invitar a conocidos que venden, explicar comisión y link personal, capacitarlos con el checklist de Mario.' }
      ]
    },
    examen: [
          {
                "q": "Un asesor nuevo no sabe explicar la diferencia entre grados de un equipo. ¿Cómo lo ayudas?",
                "opts": [
                      "Le pides que lo aprenda solo durante una venta",
                      "Le haces una demostración con equipos reales y luego practican una conversación",
                      "Le llamas la atención frente a un cliente"
                ],
                "ok": 1,
                "exp": "Mostrar y practicar permite aprender mejor y cuidar la experiencia del cliente."
          },
          {
                "q": "Ves que un asesor interrumpió varias veces a un cliente. ¿Cómo le das retroalimentación?",
                "opts": [
                      "Lo corriges en voz alta frente al cliente",
                      "Esperas hasta el final del mes",
                      "Le hablas en privado, mencionas lo ocurrido y acuerdan cómo mejorar"
                ],
                "ok": 2,
                "exp": "La retroalimentación privada, concreta y oportuna ayuda a corregir sin humillar."
          },
          {
                "q": "Vas a delegar la entrega de un pedido. ¿Qué necesitas comunicar?",
                "opts": [
                      "Qué equipo entregar, los pasos a revisar, la hora y cómo confirmar que terminó",
                      "Solo «encárgate de eso»",
                      "Que lo haga como pueda y no pregunte"
                ],
                "ok": 0,
                "exp": "Las instrucciones claras permiten delegar con confianza."
          },
          {
                "q": "Un cliente recibió información distinta de dos asesores. ¿Cómo evitas que se repita?",
                "opts": [
                      "Dejas que cada asesor use sus propias condiciones",
                      "Compartes una guía actualizada de precios, disponibilidad y garantía",
                      "Dejas de dar información por mensaje"
                ],
                "ok": 1,
                "exp": "Una misma información para todo el equipo da seguridad al cliente."
          },
          {
                "q": "Un revendedor quiere empezar a ofrecer equipos. ¿Qué le compartes?",
                "opts": [
                      "Datos privados de los clientes",
                      "Costos internos y conversaciones del equipo",
                      "El catálogo para clientes y las reglas claras de comisión"
                ],
                "ok": 2,
                "exp": "Compartir lo adecuado le permite vender y protege la información del negocio."
          }
    ]
  }
];

/* ---------- 2. Mision Tryhard Completa (Se vuelve DORADA al cerrar >= 1 venta!) ---------- */
const MISION_TRYHARD = {
  id: 'mision_tryhard_dorada',
  titulo: 'MISIÓN TRYHARD · DÍA DE CIERRE TOTAL',
  sub: 'Completa el circuito completo y cierra 1 o más ventas reales para volver esta misión DORADA.',
  minutos: 90,
  bonusMin: 60,
  trofeosBase: 80,
  trofeosDorada: 140,
  xpDorada: 200,
  monedasDorada: 150,
  objetivos: [
    'Publica 3 historias con producto real + precio público + ubicación en Guadalajara.',
    'Graba y sube 1 Reel con gancho en los primeros 3 segundos (sin saludo largo).',
    'Publica en 5 grupos locales de Facebook o Marketplace respetando la regla de Meta.',
    'Da seguimiento personalizado a 5 interesados en WhatsApp usando 1 pregunta calibrada (Chris Voss).',
    'Cierra y registra al menos 1 venta real (o apartado confirmado) en el panel hoy.'
  ],
  guion: 'GANCHO REEL (0-3s): "Si vas a comprar iPhone en Guadalajara, no pagues sin revisar estos 3 puntos."\n\nSEGUIMIENTO WHATSAPP (Chris Voss): "Hola, vi que preguntaste por el equipo. Parece que buscas una opción segura con garantía sin pagar de más. Hoy tenemos entrega inmediata en tienda y lo revisas antes de pagar. ¿Te conviene apartarlo con $1,000 o pasar hoy de 11 a 6?"'
};

/* ---------- 3. Persistencia de Academia, Racha Duolingo, Talleres, Examenes y Tryhard Dorada ---------- */
function hoyISO() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function ayerISO() {
  const d = new Date(Date.now() - 86400000);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function getAcadState(pid) {
  if (!JM.S.academia) JM.S.academia = {};
  if (!JM.S.academia[pid]) {
    JM.S.academia[pid] = {
      racha: 0,
      ultimoDia: null,
      talleres: {},      // { [tallerId]: { campos: {}, fecha } }
      examenes: {},      // { [arenaN]: { mejorPct, aprobado, intentos, fecha } }
      tryhard: { pasos: [false, false, false, false, false], ventasCerradas: 0, dorada: false, completada: false, fecha: null }
    };
  }
  const st = JM.S.academia[pid];
  if (!st.v9 && st.examenes) {
    const viejos = st.examenes, nuevos = {};
    Object.keys(viejos).forEach(k => { const n = Number(k); nuevos[n >= 2 && n <= 7 ? n + 1 : n] = viejos[k]; });
    st.examenes = nuevos;
  }
  st.v9 = true;
  return st;
}

function registrarActividadRacha(pid) {
  const st = getAcadState(pid);
  const hoy = hoyISO();
  if (st.ultimoDia === hoy) return st.racha;
  if (st.ultimoDia === ayerISO() || (JM.amuletos && JM.amuletos.proteger(pid, st))) {
    st.racha = (st.racha || 0) + 1;
  } else {
    st.racha = 1;
  }
  st.ultimoDia = hoy;
  return st.racha;
}

/* Reemplazar JM.ARENAS con las 7 Arenas Estoicas para que todo el juego las comparta */
JM.ARENAS = ARENAS_ESTOICAS.map(a => ({ id: 'a' + a.n, n: a.n, num: a.n, nombre: a.nombre, min: a.min, trofeos: a.min, sub: a.sub, nota: a.sub, hito: a.sub, premio: { monedas: 40 + a.n * 30, gemas: 2 + a.n, cofre: a.n < 3 ? 'madera' : a.n < 6 ? 'plata' : a.n < 9 ? 'oro' : 'magico' } }));
JM.ARENAS_ESTOICAS = ARENAS_ESTOICAS;
JM.MISION_TRYHARD = MISION_TRYHARD;

/* Ilustracion SVG para Arena 7 (Persistencia) y colores propios para las 7 Arenas Estoicas */
JM.paisajeArena = function (n, tipo) {
  const k = Math.max(1, Math.min(ARENAS_ESTOICAS.length, Number(n) || 1));
  return 'img/arenas/arena-' + k + '-' + (tipo || 'h') + '.webp?v=20';
};
JM.islaArena = function (n) {
  const k = Math.max(1, Math.min(ARENAS_ESTOICAS.length, Number(n) || 1));
  return 'img/arenas/isla-' + k + '.webp?v=20';
};
JM.ilustracionArena = function (n) {
  const a = ARENAS_ESTOICAS[(n - 1)] || ARENAS_ESTOICAS[0];
  const ave = '<svg viewBox="0 0 36 14" aria-hidden="true"><path d="M1 8c5-6 9-5 16 0 7-5 11-6 18 0-6-2-11-1-18 3C10 7 5 6 1 8z"/></svg>';
  return '<div class="isla-escena" data-isla="' + a.n + '">' +
    '<picture class="ar-paisaje-pic">' +
    '<source media="(min-width: 700px)" srcset="' + JM.paisajeArena(a.n, 'h') + '">' +
    '<img class="ar-paisaje-img" src="' + JM.paisajeArena(a.n, 'v') + '" alt="" loading="lazy" decoding="async">' +
    '</picture>' +
    '<span class="isla-niebla" aria-hidden="true"></span>' +
    '<span class="isla-luz" aria-hidden="true"></span>' +
    '<div class="isla-mundo">' +
      '<span class="isla-sombra" aria-hidden="true"></span>' +
      '<img class="isla-img" src="' + JM.islaArena(a.n) + '" alt="' + JM.esc(a.nombre) + ': diorama flotante" loading="lazy" decoding="async">' +
    '</div>' +
    '<span class="isla-ave isla-ave-1">' + ave + '</span>' +
    '<span class="isla-ave isla-ave-2">' + ave + '</span>' +
    '<span class="isla-ave isla-ave-3">' + ave + '</span>' +
    '<span class="ar-paisaje-cap">ARENA ' + a.n + ' · ' + JM.esc(a.nombre.toUpperCase()) + '</span>' +
  '</div>';
};

/* ---------- 4. Render del Camino estilo Duolingo + Mision Tryhard Dorada ---------- */
function renderCaminoDuolingo(p, jg) {
  const st = getAcadState(p.id);
  const esMario = p.rol === 'asesor';
  const th = st.tryhard || { pasos: [false, false, false, false, false], ventasCerradas: 0, dorada: false, completada: false };
  const aprobados = Object.values(st.examenes || {}).filter(x => x && x.aprobado).length;
  const talleresHechos = Object.keys(st.talleres || {}).length;

  let h = '';

  /* Banner Racha Duolingo + Resumen */
  h += '<div class="duo-streak-bar">';
  h += '<div class="duo-streak-flame">' + (st.racha || 0) + '</div>';
  h += '<div class="duo-streak-info">';
  h += '<div class="duo-streak-title">Racha diaria: ' + (st.racha || 0) + (st.racha === 1 ? ' día' : ' días') + '</div>';
  h += '<div class="duo-streak-sub">' + aprobados + '/' + ARENAS_ESTOICAS.length + ' exámenes aprobados · ' + talleresHechos + '/' + ARENAS_ESTOICAS.length + ' talleres guardados' + (th.dorada ? ' · Tryhard DORADA' : '') + '</div>';
  h += '</div>';
  h += '<button class="arena-mini-btn" data-accion="abrir-tryhard">' + (th.dorada ? '★ Dorada' : 'Tryhard') + '</button>';
  h += '</div>';

  /* Tarjeta destacada: Mision Tryhard (se vuelve DORADA si termina bien y cierra >= 1 venta!) */
  h += '<div class="tryhard-card' + (th.dorada ? ' is-gold' : '') + '">';
  h += '<div class="tryhard-head">';
  h += '<span class="tryhard-badge' + (th.dorada ? ' is-gold' : '') + '">' + (th.dorada ? '★ MISIÓN DORADA COMPLETADA' : 'MODO TRYHARD · RETO COMPLETO') + '</span>';
  h += '<span class="tryhard-reward">' + (th.dorada ? '+140 trofeos ganados' : 'Hasta +140 trofeos') + '</span>';
  h += '</div>';
  h += '<div class="tryhard-title">' + JM.esc(MISION_TRYHARD.titulo) + '</div>';
  h += '<div class="tryhard-sub">' + JM.esc(MISION_TRYHARD.sub) + '</div>';
  const hechos = (th.pasos || []).filter(Boolean).length;
  const pct = Math.round((hechos / MISION_TRYHARD.objetivos.length) * 100);
  h += '<div class="arena-bar-wrap" style="margin:10px 0 8px"><div class="arena-bar-fill' + (th.dorada ? ' is-gold' : '') + '" style="width:' + pct + '%"></div></div>';
  h += '<div class="tryhard-foot">';
  h += '<span>' + hechos + '/' + MISION_TRYHARD.objetivos.length + ' objetivos · Ventas cerradas hoy: <strong>' + (th.ventasCerradas || 0) + '</strong></span>';
  h += '<button class="arena-mini-btn' + (th.dorada ? ' is-gold' : '') + '" data-accion="abrir-tryhard">' + (th.dorada ? 'Ver medalla dorada' : 'Abrir Tryhard') + '</button>';
  h += '</div></div>';

  /* Camino vertical serpenteante estilo Duolingo por las 7 Arenas Estoicas */
  h += '<div class="duo-path">';
  ARENAS_ESTOICAS.forEach((ar, idx) => {
    const desbl = jg.trofeos >= ar.min;
    const ex = st.examenes[ar.n];
    const tall = st.talleres[ar.taller.id];
    const offset = idx % 2 === 0 ? 'left' : 'right';
    const estado = (ex && ex.aprobado) ? 'done' : (desbl ? 'active' : 'locked');

    h += '<div class="duo-node-wrap duo-' + offset + ' duo-' + estado + '">';
    h += '<div class="duo-node-circle" style="border-color:' + ar.color + ';box-shadow:0 0 18px ' + ar.glow + '">';
    h += '<span class="duo-node-num">' + (ex && ex.aprobado ? '✓' : ar.n) + '</span>';
    h += '</div>';
    h += '<div class="duo-node-card duo-node-paisaje">';
    h += '<div class="duo-node-art">' + JM.ilustracionArena(ar.n) + '</div>';
    h += '<div class="duo-node-top">';
    h += '<span class="duo-node-tag" style="color:' + ar.color + '">ARENA ' + ar.n + ' · ' + ar.min + ' TROFEOS</span>';
    h += '<span class="duo-node-st">' + (ex && ex.aprobado ? 'Aprobada (' + ex.mejorPct + '%)' : (desbl ? 'Disponible' : 'Faltan ' + (ar.min - jg.trofeos))) + '</span>';
    h += '</div>';
    h += '<div class="duo-node-name">' + JM.esc(ar.nombre) + '</div>';
    h += '<div class="duo-node-quote">' + JM.esc(ar.filosofo) + ': ' + JM.esc(ar.cita) + '</div>';
    h += '<div class="duo-node-actions">';
    h += '<button class="arena-mini-btn" data-abrir-leccion="' + ar.n + '">Lección y taller' + (tall ? ' ✓' : '') + '</button>';
    h += '<button class="arena-mini-btn duo-exam-btn" data-abrir-examen="' + ar.n + '">Examen' + (ex && ex.aprobado ? ' ✓' : '') + '</button>';
    h += '</div>';
    h += '</div></div>';
  });
  h += '</div>';

  /* Nota especial para Modo Mario */
  if (esMario) {
    h += '<div class="arena-card" style="margin-top:12px;border-color:rgba(135, 136, 138, .4)">';
    h += '<div class="arena-label" style="color:#AEB0B3">RUTA DE LIDERAZGO · MARIO</div>';
    h += '<div class="arena-mission-title" style="margin-top:4px">Aprende primero, luego entrena a otros asesores</div>';
    h += '<div class="arena-mission-sub">Aprueba las Arenas 1 a 4 y domina tus talleres prácticos para desbloquear las misiones de mentoría y crecer el equipo.</div>';
    h += '</div>';
  }

  return h;
}

/* ---------- 5. Render de Modal: Leccion + Taller Practico Real ---------- */
function abrirModalLeccion(arenaNum, p) {
  const ar = ARENAS_ESTOICAS.find(x => x.n === arenaNum) || ARENAS_ESTOICAS[0];
  const st = getAcadState(p.id);
  const guardado = (st.talleres && st.talleres[ar.taller.id]) || null;

  let h = '<div class="acad-modal">';
  h += '<div class="acad-head">';
  h += '<span class="arena-badge arena-badge-cat">ARENA ' + ar.n + ' · ' + JM.esc(ar.nombre.toUpperCase()) + '</span>';
  h += '<button class="arena-mini-btn" data-accion="cerrar-acad-modal">Cerrar</button>';
  h += '</div>';

  /* Bloque estoico */
  h += '<div class="acad-stoic" style="border-color:' + ar.color + '">';
  h += '<div class="acad-stoic-quote">' + JM.esc(ar.cita) + ' — <strong>' + JM.esc(ar.filosofo) + '</strong></div>';
  h += '<div class="acad-stoic-app"><strong>En Mobstar:</strong> ' + JM.esc(ar.aplicacion) + '</div>';
  h += '</div>';

  var ejemplosVenta = ["Ejemplo: abres la tienda y revisas los equipos disponibles con la misma lista de siempre. Llega una clienta, le muestras el estado y la batería del modelo que quiere, y registras la venta al terminar.", "Ejemplo: un cliente pide rebaja. Mantienes el precio público y le explicas la garantía. Al cobrar, separas el costo del equipo y los pagos pendientes antes de usar el resto.", "Ejemplo: a mediodía tienes un cliente listo para comprar y otro que apenas pregunta. Confirmas la entrega con el primero, avisas al segundo que vuelves en unos minutos y después le das seguimiento.", "Ejemplo: un cliente dice que necesita un teléfono que le aguante todo el día. En lugar de ofrecer el más caro, le muestras uno con buena batería y le explicas por qué le sirve.", "Ejemplo: una clienta pregunta solo el precio por Instagram. Se lo das con claridad y preguntas qué uso le dará. Como toma muchas fotos, le recomiendas un modelo adecuado y la acompañas a WhatsApp.", "Ejemplo: para un padre que busca su primer teléfono sencillo, explicas con pocas palabras la pantalla, la batería y la facilidad de uso. Evitas llenar la conversación de datos técnicos.", "Ejemplo: grabas un video de un equipo disponible mostrando primero su estado real. Cierras con el precio público y una invitación a escribir por WhatsApp para verlo en la tienda.", "Ejemplo: un cliente se va sin comprar porque quiere pensarlo. Al día siguiente le compartes un video del equipo que le gustó y preguntas si le quedó alguna duda, sin presionarlo.", "Ejemplo: Mario atiende a un cliente mientras un asesor nuevo observa. Después practican una objeción y Mario señala una cosa que salió bien y otra que puede mejorar."];
  h += '<div class="acad-ejemplo"><div class="acad-lesson-t">Imagina esta venta</div><div class="acad-lesson-p">' + JM.esc(ejemplosVenta[ar.n - 1]) + '</div></div>';

  /* Lecciones cortas */
  h += '<div class="arena-label" style="margin:12px 0 6px">LECCIONES APLICADAS A MOBSTAR</div>';
  ar.lecciones.forEach((l, i) => {
    h += '<div class="acad-lesson">';
    h += '<div class="acad-lesson-t">' + (i + 1) + '. ' + JM.esc(l.titulo) + '</div>';
    h += '<div class="acad-lesson-p">' + JM.esc(l.resumen) + '</div>';
    h += '<div class="acad-lesson-act"><strong>Acción hoy:</strong> ' + JM.esc(l.accion) + '</div>';
    h += '</div>';
  });

  /* Taller practico editable que produce algo real */
  h += '<div class="acad-workshop">';
  h += '<div class="acad-lesson-t" style="color:#AEB0B3">' + JM.esc(ar.taller.titulo) + '</div>';
  h += '<div class="acad-lesson-p">' + JM.esc(ar.taller.intro) + '</div>';
  ar.taller.campos.forEach(c => {
    const val = (guardado && guardado.campos && guardado.campos[c.k] !== undefined) ? guardado.campos[c.k] : c.def;
    h += '<label class="acad-field-lbl">' + JM.esc(c.label) + '</label>';
    h += '<textarea class="acad-textarea" data-taller-campo="' + JM.esc(c.k) + '" rows="2" placeholder="' + JM.esc(c.placeholder) + '">' + JM.esc(val) + '</textarea>';
  });
  h += '<div class="acad-workshop-btns">';
  h += '<button class="arena-btn-battle" style="padding:11px 14px" data-guardar-taller="' + ar.n + '"><span class="arena-btn-battle-main" style="font-size:13px">GUARDAR TALLER (+25 TROFEOS)</span></button>';
  h += '<button class="arena-mini-btn" data-copiar-taller="' + ar.n + '">Copiar texto listo</button>';
  h += '<button class="arena-mini-btn duo-exam-btn" data-abrir-examen="' + ar.n + '">Hacer examen de Arena ' + ar.n + '</button>';
  h += '</div></div>';
  h += '</div>';

  abrirModalOverlay(h);
}

/* ---------- 6. Render de Modal: Examen de Recapitulacion con Repaso de Errores ---------- */
function abrirModalExamen(arenaNum, p) {
  const ar = ARENAS_ESTOICAS.find(x => x.n === arenaNum) || ARENAS_ESTOICAS[0];
  JM.ui.examenActivo = { arenaNum: ar.n, resp: new Array(ar.examen.length).fill(-1), evaluado: false };
  renderModalExamen(p);
}

function renderModalExamen(p) {
  const ex = JM.ui.examenActivo;
  if (!ex) return;
  const ar = ARENAS_ESTOICAS.find(x => x.n === ex.arenaNum) || ARENAS_ESTOICAS[0];

  let h = '<div class="acad-modal">';
  h += '<div class="acad-head">';
  h += '<span class="arena-badge arena-badge-meta">EXAMEN · ARENA ' + ar.n + ' (' + JM.esc(ar.nombre) + ')</span>';
  h += '<button class="arena-mini-btn" data-accion="cerrar-acad-modal">Cerrar</button>';
  h += '</div>';

  if (!ex.evaluado) {
    h += '<div class="acad-lesson-p" style="margin:6px 0 12px">Responde las ' + ar.examen.length + ' preguntas. Apruebas con 80% o más (+40 trofeos y mejora continua con repaso de errores).</div>';
    ar.examen.forEach((item, qi) => {
      h += '<div class="quiz-q">';
      h += '<div class="quiz-qt">' + (qi + 1) + '. ' + JM.esc(item.q) + '</div>';
      item.opts.forEach((op, oi) => {
        const sel = ex.resp[qi] === oi;
        h += '<button class="quiz-opt' + (sel ? ' sel' : '') + '" data-quiz-q="' + qi + '" data-quiz-o="' + oi + '">' + JM.esc(op) + '</button>';
      });
      h += '</div>';
    });
    const faltan = ex.resp.filter(x => x < 0).length;
    h += '<button class="arena-btn-battle" data-accion="calificar-examen" ' + (faltan > 0 ? 'disabled' : '') + ' style="margin-top:10px;padding:12px"><span class="arena-btn-battle-main" style="font-size:14px">' + (faltan > 0 ? 'FALTAN ' + faltan + ' PREGUNTAS' : 'CALIFICAR EXAMEN') + '</span></button>';
  } else {
    let aciertos = 0;
    ar.examen.forEach((item, qi) => { if (ex.resp[qi] === item.ok) aciertos++; });
    const pct = Math.round((aciertos / ar.examen.length) * 100);
    const aprobado = pct >= 80;
    h += '<div class="quiz-result' + (aprobado ? ' ok' : ' retry') + '">';
    h += '<div class="quiz-score">' + pct + '% (' + aciertos + '/' + ar.examen.length + ')</div>';
    h += '<div class="quiz-verdict">' + (aprobado ? '¡ARENA DOMINADA! +40 trofeos sumados' : 'Repasa tus errores e inténtalo de nuevo (meta: 80%)') + '</div>';
    h += '</div>';

    /* Repaso detallado de cada pregunta y errores */
    h += '<div class="arena-label" style="margin:10px 0 6px">REPASO Y MEJORA CONTINUA</div>';
    ar.examen.forEach((item, qi) => {
      const bien = ex.resp[qi] === item.ok;
      h += '<div class="quiz-review ' + (bien ? 'ok' : 'bad') + '">';
      h += '<div class="quiz-qt">' + (bien ? '✓ ' : '✗ ') + (qi + 1) + '. ' + JM.esc(item.q) + '</div>';
      if (!bien) {
        h += '<div class="quiz-rev-ans">Tu respuesta: ' + JM.esc(item.opts[ex.resp[qi]] || '—') + '</div>';
        h += '<div class="quiz-rev-ok">Correcta: ' + JM.esc(item.opts[item.ok]) + '</div>';
      }
      h += '<div class="quiz-rev-exp">' + JM.esc(item.exp) + '</div>';
      h += '</div>';
    });

    h += '<div class="acad-workshop-btns" style="margin-top:10px">';
    if (!aprobado) {
      h += '<button class="arena-btn-battle" style="padding:11px" data-abrir-examen="' + ar.n + '"><span class="arena-btn-battle-main" style="font-size:13px">REINTENTAR EXAMEN</span></button>';
    }
    h += '<button class="arena-mini-btn" data-accion="cerrar-acad-modal">Volver al camino</button>';
    h += '</div>';
  }
  h += '</div>';
  abrirModalOverlay(h);
}

/* ---------- 7. Render de Modal: Mision Tryhard Completa -> DORADA ---------- */
function abrirModalTryhard(p) {
  const st = getAcadState(p.id);
  const th = st.tryhard;
  let h = '<div class="acad-modal' + (th.dorada ? ' is-gold' : '') + '">';
  h += '<div class="acad-head">';
  h += '<span class="tryhard-badge' + (th.dorada ? ' is-gold' : '') + '">' + (th.dorada ? '★ MISIÓN DORADA' : 'MISIÓN TRYHARD COMPLETA') + '</span>';
  h += '<button class="arena-mini-btn" data-accion="cerrar-acad-modal">Cerrar</button>';
  h += '</div>';
  h += '<div class="tryhard-title" style="margin-top:6px">' + JM.esc(MISION_TRYHARD.titulo) + '</div>';
  h += '<div class="tryhard-sub">' + JM.esc(MISION_TRYHARD.sub) + '</div>';

  h += '<div class="arena-label" style="margin:10px 0 6px">OBJETIVOS DEL CIRCUITO</div>';
  MISION_TRYHARD.objetivos.forEach((txt, i) => {
    const ok = !!th.pasos[i];
    h += '<button class="arena-step' + (ok ? ' done' : '') + '" data-th-paso="' + i + '">';
    h += '<span class="arena-step-chk">' + (ok ? '✓' : (i + 1)) + '</span>';
    h += '<span class="arena-step-txt">' + JM.esc(txt) + '</span>';
    h += '</button>';
  });

  h += '<div class="acad-lesson" style="margin-top:10px">';
  h += '<div class="acad-lesson-t">Guion y seguimiento listos para copiar</div>';
  h += '<div class="acad-lesson-p" style="white-space:pre-line">' + JM.esc(MISION_TRYHARD.guion) + '</div>';
  h += '<button class="arena-mini-btn" style="margin-top:6px" data-accion="copiar-guion-tryhard">Copiar guion</button>';
  h += '</div>';

  h += '<div class="tryhard-sales-box">';
  h += '<label class="acad-field-lbl" for="thVentasInput">Ventas reales cerradas en esta misión (≥ 1 la vuelve DORADA):</label>';
  h += '<div style="display:flex;gap:8px;align-items:center">';
  h += '<input id="thVentasInput" type="number" min="0" max="50" class="acad-input" value="' + (th.ventasCerradas || 0) + '">';
  h += '<button class="arena-mini-btn" data-accion="ir-registrar-venta-panel">Registrar venta en panel</button>';
  h += '</div></div>';

  const todos = th.pasos.every(Boolean);
  h += '<button class="arena-btn-battle' + ((todos && (th.ventasCerradas || 0) >= 1) ? ' is-gold' : '') + '" style="margin-top:12px;padding:13px" data-accion="completar-tryhard" ' + (todos ? '' : 'disabled') + '>';
  h += '<span class="arena-btn-battle-main" style="font-size:14px">' + ((th.ventasCerradas || 0) >= 1 ? '★ RECLAMAR MISIÓN DORADA (+140 TROFEOS)' : 'COMPLETAR TRYHARD (+80 TROFEOS)') + '</span>';
  h += '<span class="arena-btn-battle-sub">' + (todos ? ((th.ventasCerradas || 0) >= 1 ? 'Cerraste ' + th.ventasCerradas + ' venta(s): ¡Se vuelve DORADA!' : 'Cierra ≥1 venta para volverla DORADA') : 'Marca todos los objetivos para reclamar') + '</span>';
  h += '</button>';
  h += '</div>';
  abrirModalOverlay(h);
}

/* ---------- 8. Envolver JM.vistaArena para sumar Camino Duolingo + 7 Arenas Estoicas + Banner Estoico ---------- */
const origVistaArena = JM.vistaArena;
JM.vistaArena = function (p) {
  let html = origVistaArena(p);
  try {
    const jj = JM.juegoDe(p.id);
    const cur = JM.arenaActual(jj.trofeos).arena;
    const cn = cur.num || 1;
    html = html.replace('<div class="ar-wrap">', '<div class="ar-wrap ar-paisaje-fondo" style="--fondo-v:url(\'' + JM.paisajeArena(cn, 'v') + '\');--fondo-h:url(\'' + JM.paisajeArena(cn, 'h') + '\')">' + '<div class="ar-particulas" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>');
  } catch (_) {}
  if (JM.ui.batallaActiva) return html;

  const jg = JM.juegoDe(p.id);
  const st = getAcadState(p.id);
  const sub = JM.ui.arenaSub || 'batalla';

  /* 1) En la barra de pestañas: agregar "Camino" (Duolingo + Tryhard) y actualizar "Arenas (7)" */
  html = html.replace(
    '<button class="' + (sub === 'camino' ? 'on' : '') + '" data-arenasub="camino">Arenas</button>',
    '<button class="' + (sub === 'duolingo' ? 'on' : '') + '" data-arenasub="duolingo">Camino</button>' +
    '<button class="' + (sub === 'camino' ? 'on' : '') + '" data-arenasub="camino">Arenas (' + ARENAS_ESTOICAS.length + ')</button>'
  );

  /* 2) En pestaña Batalla (default): agregar cita estoica de la arena actual + racha y acceso directo a Taller/Examen/Tryhard */
  if (sub === 'batalla') {
    const ar = ARENAS_ESTOICAS.slice().reverse().find(a => jg.trofeos >= a.min) || ARENAS_ESTOICAS[0];
    const stoicStrip =
      '<div class="arena-stoic-strip" style="border-color:' + ar.color + '">' +
        '<div class="arena-stoic-top"><span>' + JM.esc(ar.filosofo.toUpperCase()) + ' · ' + JM.esc(ar.nombre.toUpperCase()) + '</span><span>Racha: ' + (st.racha || 0) + 'd</span></div>' +
        '<div class="arena-stoic-q">' + JM.esc(ar.cita) + '</div>' +
        '<div class="arena-stoic-btns">' +
          '<button class="arena-mini-btn" data-abrir-leccion="' + ar.n + '">Lección y taller</button>' +
          '<button class="arena-mini-btn duo-exam-btn" data-abrir-examen="' + ar.n + '">Examen Arena ' + ar.n + '</button>' +
          '<button class="arena-mini-btn' + (st.tryhard && st.tryhard.dorada ? ' is-gold' : '') + '" data-accion="abrir-tryhard">' + (st.tryhard && st.tryhard.dorada ? '★ Tryhard Dorada' : 'Tryhard') + '</button>' +
        '</div>' +
      '</div>';
    html = html.replace('<div class="ar-next-card">', stoicStrip + '<div class="ar-next-card">');
  }

  /* 3) Si el tab activo es "duolingo", renderizar Camino estilo Duolingo + Mision Tryhard Dorada */
  if (sub === 'duolingo') {
    const marker = '<div class="tabs">';
    const idx = html.indexOf(marker);
    if (idx >= 0) {
      const endTabs = html.indexOf('</div>', idx) + 6;
      html = html.slice(0, endTabs) + renderCaminoDuolingo(p, jg) + '</div>';
    }
  }

  /* 4) Si el tab activo es "camino" (Arenas 7), mostrar las 7 Arenas Estoicas con botones de Leccion+Taller y Examen */
  if (sub === 'camino') {
    const marker = '<div class="tabs">';
    const idx = html.indexOf(marker);
    if (idx >= 0) {
      const endTabs = html.indexOf('</div>', idx) + 6;
      let arHtml = '<div class="arena-ladder">';
      ARENAS_ESTOICAS.forEach(a => {
        const desbl = jg.trofeos >= a.min;
        const ex = st.examenes[a.n];
        const tall = st.talleres[a.taller.id];
        arHtml += '<div class="arena-tier-card' + (desbl ? ' unlocked' : ' locked') + '" style="border-color:' + (desbl ? a.color : 'rgba(164, 166, 168, .18)') + '">';
        arHtml += '<div class="arena-tier-stage">' + JM.ilustracionArena(a.n) + '</div>';
        arHtml += '<div class="arena-tier-meta">';
        arHtml += '<div class="arena-tier-top"><span class="arena-tier-num">ARENA ' + a.n + ' · ' + JM.esc(a.filosofo.toUpperCase()) + '</span><span class="arena-tier-req">' + a.min + ' trofeos</span></div>';
        arHtml += '<div class="arena-tier-name">' + JM.esc(a.nombre) + '</div>';
        arHtml += '<div class="arena-tier-sub">' + JM.esc(a.sub) + '</div>';
        arHtml += '<div class="duo-node-quote" style="margin:6px 0">' + JM.esc(a.cita) + '</div>';
        arHtml += '<div class="duo-node-actions">';
        arHtml += '<button class="arena-mini-btn" data-abrir-leccion="' + a.n + '">Lección y taller' + (tall ? ' ✓' : '') + '</button>';
        arHtml += '<button class="arena-mini-btn duo-exam-btn" data-abrir-examen="' + a.n + '">Examen' + (ex && ex.aprobado ? ' ✓ ' + ex.mejorPct + '%' : '') + '</button>';
        arHtml += '</div></div></div>';
      });
      arHtml += '</div></div>';
      html = html.slice(0, endTabs) + arHtml;
    }
  }

  return html;
};

/* ---------- 9. Envolver completarBatallaArena para sumar racha diaria estilo Duolingo ---------- */
const origCompletar = JM.completarBatallaArena;
JM.completarBatallaArena = function () {
  const p = personaActiva();
  const ba = JM.ui.batallaActiva;
  if (p && ba && ba.hechos.every(Boolean)) registrarActividadRacha(p.id);
  return origCompletar ? origCompletar.apply(this, arguments) : undefined;
};

/* ---------- 10. Eventos de Academia, Talleres, Examenes y Tryhard Dorada ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-abrir-leccion],[data-abrir-examen],[data-guardar-taller],[data-copiar-taller],[data-quiz-q],[data-th-paso],[data-accion]');
  if (!el) return;
  const p = personaActiva();
  if (!p) return;

  if (el.dataset.abrirLeccion) {
    abrirModalLeccion(Number(el.dataset.abrirLeccion), p);
    return;
  }
  if (el.dataset.abrirExamen) {
    abrirModalExamen(Number(el.dataset.abrirExamen), p);
    return;
  }
  if (el.dataset.guardarTaller) {
    const ar = ARENAS_ESTOICAS.find(x => x.n === Number(el.dataset.guardarTaller));
    if (!ar) return;
    const campos = {};
    document.querySelectorAll('[data-taller-campo]').forEach(t => {
      campos[t.dataset.tallerCampo] = t.value.trim();
    });
    const st = getAcadState(p.id);
    const yaTenia = !!st.talleres[ar.taller.id];
    st.talleres[ar.taller.id] = { campos, fecha: new Date().toISOString() };
    registrarActividadRacha(p.id);
    if (!yaTenia) {
      const jg = JM.juegoDe(p.id);
      jg.trofeos = (jg.trofeos || 0) + 25;
      jg.xp = (jg.xp || 0) + 35;
      JM.S.partidas.unshift({
        id: 'taller_' + ar.taller.id + '_' + Date.now(),
        fecha: new Date().toISOString(),
        personaId: p.id,
        tipo: 'taller_academia',
        batallaId: ar.taller.id,
        titulo: ar.taller.titulo,
        ganada: true,
        trofeos: 25,
        xp: 35,
        monedas: 20
      });
    }
    JM.guardar();
    JM.toast(yaTenia ? 'Taller actualizado y guardado' : 'Taller guardado · +25 trofeos');
    JM.render();
    return;
  }
  if (el.dataset.copiarTaller) {
    const ar = ARENAS_ESTOICAS.find(x => x.n === Number(el.dataset.copiarTaller));
    if (!ar) return;
    const lineas = [ar.taller.titulo + ' — Mobstar Center'];
    ar.taller.campos.forEach(c => {
      const inp = document.querySelector('[data-taller-campo="' + c.k + '"]');
      lineas.push('\n' + c.label + ':\n' + (inp ? inp.value.trim() : c.def));
    });
    const txt = lineas.join('\n');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).catch(() => {});
    }
    JM.toast('Taller copiado listo para pegar');
    return;
  }
  if (el.dataset.quizQ !== undefined && JM.ui.examenActivo) {
    JM.ui.examenActivo.resp[Number(el.dataset.quizQ)] = Number(el.dataset.quizO);
    renderModalExamen(p);
    return;
  }
  if (el.dataset.thPaso !== undefined) {
    const st = getAcadState(p.id);
    const i = Number(el.dataset.thPaso);
    st.tryhard.pasos[i] = !st.tryhard.pasos[i];
    JM.guardar();
    abrirModalTryhard(p);
    return;
  }

  const acc = el.dataset.accion;
  if (acc === 'cerrar-acad-modal') {
    JM.ui.examenActivo = null;
    cerrarModalOverlay();
    JM.render();
  } else if (acc === 'calificar-examen' && JM.ui.examenActivo) {
    const ex = JM.ui.examenActivo;
    const ar = ARENAS_ESTOICAS.find(x => x.n === ex.arenaNum);
    if (!ar) return;
    let aciertos = 0;
    ar.examen.forEach((item, qi) => { if (ex.resp[qi] === item.ok) aciertos++; });
    const pct = Math.round((aciertos / ar.examen.length) * 100);
    const aprobado = pct >= 80;
    ex.evaluado = true;

    const st = getAcadState(p.id);
    const prev = st.examenes[ar.n];
    const primeraVezAprobado = aprobado && !(prev && prev.aprobado);
    st.examenes[ar.n] = {
      mejorPct: Math.max(pct, (prev && prev.mejorPct) || 0),
      aprobado: aprobado || !!(prev && prev.aprobado),
      intentos: ((prev && prev.intentos) || 0) + 1,
      fecha: new Date().toISOString()
    };
    registrarActividadRacha(p.id);
    if (primeraVezAprobado) {
      const jg = JM.juegoDe(p.id);
      jg.trofeos = (jg.trofeos || 0) + 40;
      jg.xp = (jg.xp || 0) + 60;
      JM.S.partidas.unshift({
        id: 'examen_arena_' + ar.n + '_' + Date.now(),
        fecha: new Date().toISOString(),
        personaId: p.id,
        tipo: 'examen_arena',
        batallaId: 'examen_' + ar.n,
        titulo: 'Examen ' + ar.nombre + ' (' + pct + '%)',
        ganada: true,
        trofeos: 40,
        xp: 60,
        monedas: 35
      });
    }
    JM.guardar();
    renderModalExamen(p);
  } else if (acc === 'abrir-tryhard') {
    abrirModalTryhard(p);
  } else if (acc === 'copiar-guion-tryhard') {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(MISION_TRYHARD.guion).catch(() => {});
    }
    JM.toast('Guion Tryhard copiado');
  } else if (acc === 'completar-tryhard') {
    const st = getAcadState(p.id);
    const th = st.tryhard;
    if (!th.pasos.every(Boolean)) return;
    const ventas = Number((document.getElementById('thVentasInput') || {}).value || th.ventasCerradas || 0);
    th.ventasCerradas = ventas;
    const esDorada = ventas >= 1;
    const yaDorada = !!th.dorada;
    th.completada = true;
    th.dorada = th.dorada || esDorada;
    th.fecha = new Date().toISOString();
    registrarActividadRacha(p.id);

    const trof = esDorada ? (yaDorada ? 40 : MISION_TRYHARD.trofeosDorada) : MISION_TRYHARD.trofeosBase;
    const jg = JM.juegoDe(p.id);
    jg.trofeos = (jg.trofeos || 0) + trof;
    jg.xp = (jg.xp || 0) + (esDorada ? MISION_TRYHARD.xpDorada : 90);
    jg.monedas = (jg.monedas || 0) + (esDorada ? MISION_TRYHARD.monedasDorada : 70);
    JM.S.partidas.unshift({
      id: 'tryhard_' + Date.now(),
      fecha: new Date().toISOString(),
      personaId: p.id,
      tipo: 'mision_tryhard',
      batallaId: MISION_TRYHARD.id,
      titulo: esDorada ? '★ Misión Tryhard DORADA (' + ventas + ' venta)' : 'Misión Tryhard completada',
      ganada: true,
      dorada: esDorada,
      ventasCerradas: ventas,
      trofeos: trof,
      xp: esDorada ? MISION_TRYHARD.xpDorada : 90,
      monedas: esDorada ? MISION_TRYHARD.monedasDorada : 70
    });
    JM.guardar();
    cerrarModalOverlay();
    JM.toast(esDorada ? '★ ¡MISIÓN TRYHARD DORADA! +' + trof + ' trofeos' : 'Tryhard completada · +' + trof + ' trofeos');
    JM.render();
  }
});

document.addEventListener('input', e => {
  if (e.target && e.target.id === 'thVentasInput') {
    const p = personaActiva();
    if (!p) return;
    const st = getAcadState(p.id);
    st.tryhard.ventasCerradas = Math.max(0, Number(e.target.value) || 0);
  }
});


JM.academiaDe = getAcadState;
JM.abrirTallerOriginal = abrirModalLeccion;
JM.abrirExamenOriginal = abrirModalExamen;
JM.registrarActividadLeccion = registrarActividadRacha;
JM.ejemploVenta = ["Ejemplo: abres la tienda y revisas los equipos disponibles con la misma lista de siempre. Llega una clienta, le muestras el estado y la batería del modelo que quiere, y registras la venta al terminar.", "Ejemplo: un cliente pide rebaja. Mantienes el precio público y le explicas la garantía. Al cobrar, separas el costo del equipo y los pagos pendientes antes de usar el resto.", "Ejemplo: a mediodía tienes un cliente listo para comprar y otro que apenas pregunta. Confirmas la entrega con el primero, avisas al segundo que vuelves en unos minutos y después le das seguimiento.", "Ejemplo: un cliente dice que necesita un teléfono que le aguante todo el día. En lugar de ofrecer el más caro, le muestras uno con buena batería y le explicas por qué le sirve.", "Ejemplo: una clienta pregunta solo el precio por Instagram. Se lo das con claridad y preguntas qué uso le dará. Como toma muchas fotos, le recomiendas un modelo adecuado y la acompañas a WhatsApp.", "Ejemplo: para un padre que busca su primer teléfono sencillo, explicas con pocas palabras la pantalla, la batería y la facilidad de uso. Evitas llenar la conversación de datos técnicos.", "Ejemplo: grabas un video de un equipo disponible mostrando primero su estado real. Cierras con el precio público y una invitación a escribir por WhatsApp para verlo en la tienda.", "Ejemplo: un cliente se va sin comprar porque quiere pensarlo. Al día siguiente le compartes un video del equipo que le gustó y preguntas si le quedó alguna duda, sin presionarlo.", "Ejemplo: Mario atiende a un cliente mientras un asesor nuevo observa. Después practican una objeción y Mario señala una cosa que salió bien y otra que puede mejorar."];
})(window.JM);

/* Parallax e inclinación 3D de las islas flotantes */
(function () {
  if (window.__islaParallax) return;
  window.__islaParallax = true;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  var activo = null;
  function mover(e) {
    var esc = e.target && e.target.closest ? e.target.closest('.isla-escena') : null;
    if (!esc) {
      if (activo) { activo.style.setProperty('--px', '0'); activo.style.setProperty('--py', '0'); activo.style.setProperty('--rx', '0deg'); activo.style.setProperty('--ry', '0deg'); activo = null; }
      return;
    }
    activo = esc;
    var r = esc.getBoundingClientRect();
    var x = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
    var y = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
    esc.style.setProperty('--px', x.toFixed(3));
    esc.style.setProperty('--py', y.toFixed(3));
    esc.style.setProperty('--ry', (x * 7).toFixed(2) + 'deg');
    esc.style.setProperty('--rx', (-y * 5).toFixed(2) + 'deg');
  }
  document.addEventListener('pointermove', mover, { passive: true });
  document.addEventListener('pointerleave', function () {
    if (!activo) return;
    activo.style.setProperty('--px', '0');
    activo.style.setProperty('--py', '0');
    activo.style.setProperty('--rx', '0deg');
    activo.style.setProperty('--ry', '0deg');
    activo = null;
  }, true);
})();
