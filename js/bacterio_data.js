/**
 * Base de conocimiento de Bacteriología Clínica (QFB).
 * Fuente: presentación "Bacteriología" del curso (historia, epidemiología en México, terminología,
 * transmisión, relaciones simbióticas, microbiota normal, barreras de defensa y respuesta inmune).
 * Se corrigieron erratas e imprecisiones del material original (marcadas como `fix`).
 */
(function (root) {
  'use strict';

  /* ───────────────────────── 1. TEMARIO (lectura guiada) ───────────────────────── */
  const SECTIONS = [
    {
      id: 'historia',
      icon: '📜',
      title: 'Historia de la bacteriología',
      summary: 'Los cuatro personajes que convirtieron a las bacterias en objeto de estudio científico y clínico.',
      timeline: [
        { year: 1673, label: '1673', who: 'Antonie van Leeuwenhoek', what: 'Construye microscopios simples y describe por primera vez los "animálculos" (bacterias y protozoos).' },
        { year: 1796, label: '1796', who: 'Edward Jenner', what: 'Demuestra que la viruela vacuna (cowpox) protege contra la viruela humana: nace la vacunación. Considerado padre de la inmunología.' },
        { year: 1857, label: '1857–1864', who: 'Louis Pasteur', what: 'Demuestra que la fermentación es obra de microorganismos y refuta la generación espontánea (matraces de cuello de cisne). Base de la pasteurización.' },
        { year: 1882, label: '1876–1882', who: 'Robert Koch', what: 'Prueba que cada enfermedad infecciosa la causa un microorganismo específico (postulados de Koch). Aísla el bacilo de la tuberculosis (1882).' },
        { year: 1933, label: '1933', who: 'Rebecca Lancefield', what: 'Clasifica a los estreptococos β-hemolíticos en serogrupos (A, B, C…) según el carbohidrato C de su pared. S. pyogenes = grupo A.' }
      ],
      points: [
        'Leeuwenhoek <strong>observó</strong>; Pasteur y Koch <strong>demostraron causalidad</strong>; Lancefield <strong>clasificó</strong>.',
        'Postulados de Koch: el microorganismo (1) está en todos los casos, (2) se aísla en cultivo puro, (3) reproduce la enfermedad al inocularse y (4) se vuelve a aislar del huésped inoculado.'
      ],
      fix: 'El material escribe "Lewen Hoke"; el nombre correcto es Antonie van Leeuwenhoek.',
      selfExplain: {
        prompt: '¿Por qué fue más importante para la medicina el trabajo de Koch que el de Leeuwenhoek, si Leeuwenhoek vio primero a las bacterias?',
        answer: 'Ver un microorganismo no prueba que cause una enfermedad. Koch estableció un método (postulados) para vincular un agente específico con una enfermedad específica, lo que permitió diagnóstico, prevención y tratamiento dirigidos.'
      }
    },
    {
      id: 'mexico',
      icon: '🇲🇽',
      title: 'Situación actual en México',
      summary: 'Enfermedades bacterianas relevantes, el brote por Klebsiella oxytoca y el avance de la resistencia antimicrobiana.',
      cards: [
        { title: 'Tuberculosis', tag: 'Mycobacterium tuberculosis', body: 'Transmisión aérea (gotitas respiratorias). Sigue siendo endémica en el país; su control depende de la detección temprana y el tratamiento completo.' },
        { title: 'Tos ferina', tag: 'Bordetella pertussis', body: 'Afecta gravemente a bebés menores de 6 meses, que aún no completan su esquema. Por eso se vacuna a la embarazada (Tdap/DPT acelular): sus anticuerpos pasan al bebé por la placenta.' },
        { title: 'Escarlatina', tag: 'Streptococcus pyogenes (grupo A de Lancefield)', body: 'Faringitis con exantema áspero y lengua "en fresa". Complicaciones: fiebre reumática, glomerulonefritis postestreptocócica y caída temporal del cabello.' },
        { title: 'Brote hospitalario EDOMEX', tag: 'Klebsiella oxytoca', body: 'Infecciones del torrente sanguíneo (bacteriemias) en hospitales materno-infantiles. Causa: contaminación de insumos de nutrición parenteral (fuente común).' }
      ],
      table: {
        caption: 'Resistencia bacteriana — en aumento, sobre todo en hospitales',
        head: ['Bacteria', 'Resistencia', 'Implicación'],
        rows: [
          ['Escherichia coli', '~33 % de aislamientos resistentes a cefalosporinas de 3.ª generación', 'Sugiere producción de β-lactamasas de espectro extendido (BLEE).'],
          ['Klebsiella pneumoniae', 'Resistente a carbapenémicos', 'Los carbapenémicos son antibióticos de "último recurso": opciones terapéuticas muy limitadas.'],
          ['Staphylococcus aureus', 'Resistente a meticilina (SARM / MRSA)', 'Causa neumonía, sepsis e infecciones de piel; no responde a β-lactámicos comunes.']
        ]
      },
      fix: 'Erratas corregidas: "netritis" → nefritis (glomerulonefritis postestreptocócica); "Klebsiella pneumonicae" → K. pneumoniae; "metilcilina" → meticilina.',
      selfExplain: {
        prompt: 'Si un antibiótico de "último recurso" como los carbapenémicos deja de funcionar contra K. pneumoniae, ¿qué consecuencias tiene para un hospital?',
        answer: 'Quedan muy pocas alternativas terapéuticas, aumenta la mortalidad y la estancia hospitalaria, y la cepa puede diseminarse entre pacientes. Por eso se refuerzan aislamiento, vigilancia con antibiograma/PCR y uso racional de antibióticos.'
      }
    },
    {
      id: 'prevencion',
      icon: '🛡️',
      title: 'Medidas de prevención',
      summary: 'Seis ejes complementarios: cada uno corta un eslabón distinto de la cadena de transmisión.',
      groups: [
        { name: 'Higiene personal', items: ['Lavado de manos ≥ 20 s, antes y después de comer o ir al baño', 'Lavado después de cuidar enfermos o tratar heridas', 'Gel antibacterial (alcohol ≥ 60 %) cuando no hay agua y jabón'] },
        { name: 'Establecimientos de salud', items: ['Esterilización de equipo médico', 'Desinfección constante de superficies y áreas comunes', 'Precauciones estándar: guantes, cubrebocas, batas y aislamiento de infectados', 'Capacitación continua en bioseguridad y manejo de RPBI (residuos biológico-infecciosos)'] },
        { name: 'Seguridad alimentaria', items: ['Evitar alimentos crudos o mal cocidos', 'Refrigeración adecuada de perecederos', 'Lavado y desinfección de frutas y verduras', 'Control sanitario en mercados y restaurantes'] },
        { name: 'Vacunación', items: ['Completar el esquema infantil y del adulto', 'Tdap (DPT acelular) en embarazadas para proteger al recién nacido', 'Refuerzos periódicos según edad y riesgo'] },
        { name: 'Vigilancia epidemiológica', items: ['Notificación inmediata de casos sospechosos', 'Monitoreo de brotes en hospitales y comunidades', 'Antibiogramas y PCR para detectar tempranamente cepas resistentes'] },
        { name: 'Educación y concientización', items: ['Campañas sobre higiene, vacunación y uso racional de antibióticos', 'Evitar la automedicación; exigir receta médica para antibióticos'] }
      ],
      selfExplain: {
        prompt: '¿Por qué la automedicación con antibióticos es un problema de salud pública y no solo individual?',
        answer: 'Dosis o duraciones incorrectas eliminan a las bacterias sensibles y seleccionan a las resistentes, que luego se transmiten a otras personas. Además altera la microbiota normal (se pierde la barrera microbiológica).'
      }
    },
    {
      id: 'clinica',
      icon: '🔬',
      title: 'Bacteriología clínica: ¿qué estudia?',
      summary: 'La disciplina se centra en la relación bacteria–ser humano.',
      list: [
        'Microorganismos de origen bacteriano que tienen relación con el ser humano.',
        'Comportamiento y relaciones simbióticas entre el ser humano y las bacterias.',
        'Mecanismos de supervivencia de las bacterias dentro del huésped.',
        'Respuesta del huésped ante las agresiones bacterianas.',
        'Epidemiología de las enfermedades bacterianas en nuestro país.'
      ]
    },
    {
      id: 'transmision',
      icon: '🔁',
      title: 'Vías de entrada y mecanismos de transmisión',
      summary: 'Cómo llega el agente desde su reservorio hasta un huésped susceptible.',
      entry: ['Aérea (respiratoria)', 'Alimentos y agua (digestiva)', 'Picaduras (vectores)', 'Heridas (piel lesionada)', 'Contacto directo (piel, mucosas, sexual)'],
      acquisition: [
        '<strong>Del huésped:</strong> defensas alteradas (inmunosupresión, edad extrema, desnutrición, catéteres, cirugía).',
        '<strong>Del microorganismo:</strong> factores de patogenicidad, sobre todo <em>adherencia</em> a las células y capacidad de <em>penetración/invasión</em>.'
      ],
      mechanisms: [
        { name: 'Horizontal', body: 'Entre individuos de una población: persona a persona, animales o vectores, y vehículos como aire y agua. Es la vía de diseminación más rápida.' },
        { name: 'Vertical', body: 'De la madre al hijo (antes, durante o después del parto).' }
      ],
      verticalTable: {
        head: ['Tipo', 'Vía', 'Ejemplo'],
        rows: [
          ['Prenatal', 'Placenta', 'Sífilis congénita (Treponema pallidum), rubéola'],
          ['Perinatal', 'Canal de parto infectado', 'Conjuntivitis neonatal por gonococo (N. gonorrhoeae)'],
          ['Posnatal', 'Leche materna o contacto directo', 'Hepatitis B'],
          ['Línea germinal', 'Secuencia de ADN viral integrada en el genoma', 'Retrovirus endógenos']
        ]
      },
      horizontalTable: {
        head: ['Tipo', 'Ejemplo'],
        rows: [
          ['Artrópodos (vectores)', 'Dengue, paludismo'],
          ['Zoonosis (animal → humano)', 'Rabia, salmonelosis'],
          ['Persona a persona (sexual)', 'Gonorrea, tricomoniasis'],
          ['Sangre', 'VIH, hepatitis B y C'],
          ['Piel', 'Herpes']
        ]
      },
      extra: [
        '<strong>Transmisión fecal-oral:</strong> controlable con medidas de salud pública (agua potable, drenaje, higiene de alimentos).',
        '<strong>Transmisión venérea (sexual):</strong> difícil de regular porque involucra factores sociales y conductuales.'
      ],
      fix: 'El material dice que la transmisión vertical son "enfermedades genéticas": es incorrecto. Es la transmisión de un agente infeccioso de madre a hijo; las enfermedades genéticas se heredan, no se contagian. También: "robeola" → rubéola. Nota: varios ejemplos de las tablas (dengue, VIH, herpes, tricomoniasis) no son bacterias; ilustran el mecanismo, no el tipo de agente.',
      selfExplain: {
        prompt: '¿Por qué la vía fecal-oral es más fácil de controlar que la sexual?',
        answer: 'La fecal-oral depende de infraestructura (agua potable, drenaje, control de alimentos) que el Estado puede garantizar. La sexual depende de conductas individuales y factores sociales, más difíciles de modificar con políticas públicas.'
      }
    },
    {
      id: 'simbiosis',
      icon: '🤝',
      title: 'Relaciones simbióticas',
      summary: 'Tres tipos según quién se beneficia y quién sale dañado.',
      relations: [
        { name: 'Mutualismo', sign: '+ / +', body: 'Ambas especies se benefician.', example: 'Bacterias intestinales que sintetizan vitamina K y B12 a cambio de nutrientes y hábitat.' },
        { name: 'Comensalismo', sign: '+ / 0', body: 'Una se beneficia y la otra no recibe daño ni beneficio.', example: 'Staphylococcus epidermidis en la piel sana.' },
        { name: 'Parasitismo', sign: '+ / −', body: 'Una se beneficia a costa de dañar a la otra.', example: 'Mycobacterium tuberculosis en el pulmón.' }
      ],
      selfExplain: {
        prompt: 'Un comensal de la piel (S. epidermidis) puede causar infección en un catéter. ¿La relación sigue siendo comensalismo?',
        answer: 'No. La relación depende del contexto: al cambiar las condiciones (barrera rota, dispositivo, inmunosupresión) el comensal se comporta como patógeno oportunista y la relación pasa a ser parasitismo.'
      }
    },
    {
      id: 'microbiota',
      icon: '🦠',
      title: 'Microbiota normal',
      summary: 'Microorganismos que habitan piel y mucosas de una persona sana (antes llamada "flora microbiana").',
      types: [
        { name: 'Residente', body: 'Habita de forma estable y prolongada en un sitio anatómico y se restablece si se altera.' },
        { name: 'Transitoria', body: 'Adquirida del entorno o por contacto; permanece horas, días o semanas y se elimina con la higiene o por competencia microbiana.' },
        { name: 'Comensal', body: 'Se beneficia (alimento, refugio, nicho) sin dañar al huésped ni aportarle un beneficio claro en condiciones normales.' }
      ],
      points: [
        'Se localiza en <strong>tejidos superficiales y mucosas</strong>; los órganos internos y la sangre son normalmente estériles.',
        'Funciones: mantiene el equilibrio ecológico, produce enzimas y vitaminas, estimula el sistema inmune y compite contra patógenos.',
        'Composición: bacterias abundantes; protozoos y hongos escasos.'
      ],
      sites: [
        { id: 'conj', name: 'Conjuntiva', x: 112, y: 38, flora: 'Escasa (lágrimas con lisozima): Staphylococcus coagulasa negativo, difteroides.' },
        { id: 'nariz', name: 'Nariz', x: 100, y: 52, flora: 'Staphylococcus aureus (portadores ~30 %), S. epidermidis, difteroides.' },
        { id: 'oido', name: 'Oído externo', x: 82, y: 44, flora: 'Staphylococcus coagulasa negativo, Corynebacterium.' },
        { id: 'boca', name: 'Boca y orofaringe', x: 100, y: 66, flora: 'Streptococcus del grupo viridans, Neisseria no patógenas, anaerobios.' },
        { id: 'estomago', name: 'Estómago', x: 112, y: 150, flora: 'Muy escasa por el pH ácido (≈ 2); Helicobacter pylori en algunas personas.' },
        { id: 'delgado', name: 'Intestino delgado', x: 96, y: 178, flora: 'Escasa en duodeno; aumenta hacia el íleon (Lactobacillus, Enterococcus).' },
        { id: 'grueso', name: 'Intestino grueso', x: 120, y: 196, flora: 'La más abundante del cuerpo (~10¹¹ bacterias/g): Bacteroides, Bifidobacterium, E. coli; >99 % anaerobios.' },
        { id: 'piel', name: 'Piel', x: 52, y: 150, flora: 'Staphylococcus epidermidis, Cutibacterium acnes, Corynebacterium.' },
        { id: 'uretra', name: 'Uretra (distal)', x: 100, y: 232, flora: 'Porción distal: Staphylococcus coagulasa negativo, difteroides. La vejiga es estéril.' },
        { id: 'vagina', name: 'Vagina', x: 100, y: 222, flora: 'Lactobacillus (bacilos de Döderlein): producen ácido láctico → pH ácido que impide patógenos.' }
      ],
      fix: '"Equilibrio cerológico" → equilibrio ecológico.',
      selfExplain: {
        prompt: '¿Por qué un tratamiento prolongado con antibióticos de amplio espectro puede causar diarrea grave?',
        answer: 'Elimina la microbiota intestinal normal, que compite por nutrientes y sitios de unión. Sin esa barrera microbiológica, patógenos oportunistas (p. ej. Clostridioides difficile) proliferan sin competencia.'
      }
    },
    {
      id: 'defensas',
      icon: '🧱',
      title: 'Barreras de defensa y respuesta inmune',
      summary: 'Primero barreras inespecíficas; si se superan, la respuesta inmune.',
      barriers: [
        { name: 'Químicas', items: ['pH bajo del estómago', 'Ácidos grasos de la piel', 'Enzimas como la lisozima (lágrimas, saliva)'] },
        { name: 'Mecánicas', items: ['Uniones estrechas entre células epiteliales', 'Movimiento peristáltico del intestino', 'Flujo de aire, moco y cilios en vías respiratorias'] },
        { name: 'Microbiológicas', items: ['Competencia de la microbiota normal con los patógenos por nutrientes', 'Competencia por los sitios de unión a las células del huésped'] }
      ],
      immunity: [
        { name: 'Innata (natural)', body: 'Rápida (minutos–horas), inespecífica, presente desde el nacimiento y sin memoria.' },
        { name: 'Adquirida (adaptativa)', body: 'Más lenta (días), específica para cada antígeno y genera memoria inmunológica.' },
        { name: '"Natural" como adquirida espontánea', body: 'También se usa "natural" para la inmunidad adquirida sin intervención médica: tras una infección (activa) o por anticuerpos maternos vía placenta o leche (pasiva).' }
      ],
      fix: '"Lisoenzimas" → lisozima; "peristático" → peristáltico.',
      selfExplain: {
        prompt: '¿Por qué una segunda infección por el mismo agente suele ser más leve o asintomática?',
        answer: 'La primera exposición generó memoria inmunológica (respuesta adquirida). En la segunda, los linfocitos de memoria responden más rápido y con más anticuerpos, eliminando al agente antes de que cause enfermedad. Es el mismo principio de la vacunación.'
      }
    }
  ];

  /* ───────────────────────── 2. GLOSARIO (flashcards bidireccionales) ───────────────────────── */
  const TERMS = [
    { id: 'epidemiologia', term: 'Epidemiología', group: 'epi-base', def: 'Estudio de cómo se distribuyen las enfermedades en las poblaciones y qué factores las determinan.', cue: '¿Quién, dónde, cuándo y por qué enferma una población?' },
    { id: 'incidencia', term: 'Incidencia', group: 'epi-medidas', def: 'Número de casos NUEVOS de una enfermedad que aparecen en una población en riesgo durante un período determinado.', cue: 'Piensa en "entradas": solo casos nuevos.' },
    { id: 'prevalencia', term: 'Prevalencia', group: 'epi-medidas', def: 'Proporción de personas que TIENEN la enfermedad (casos nuevos + existentes) en un momento o período dado.', cue: 'Piensa en una "foto": todos los que están enfermos ahora.' },
    { id: 'morbilidad', term: 'Morbilidad', group: 'epi-medidas', def: 'Frecuencia o proporción de personas que enferman en una población y tiempo determinados.', cue: '"Morbus" = enfermedad.' },
    { id: 'mortalidad', term: 'Mortalidad', group: 'epi-medidas', def: 'Frecuencia o proporción de defunciones en una población total durante un período (por todas las causas o una causa específica).', cue: '"Mors" = muerte.' },
    { id: 'infecciosa', term: 'Enfermedad infecciosa', group: 'clinica', def: 'Causada por microorganismos patógenos (bacterias, virus, hongos o parásitos) que invaden el organismo, se multiplican y pueden transmitirse directa o indirectamente.', cue: 'Invasión + multiplicación + transmisibilidad.' },
    { id: 'cuadro', term: 'Cuadro clínico', group: 'clinica', def: 'Conjunto de signos (objetivos) y síntomas (subjetivos) que presenta un paciente y caracterizan a una enfermedad.', cue: 'Lo que el médico observa + lo que el paciente refiere.', fix: 'En el material aparece por error la definición de enfermedad infecciosa.' },
    { id: 'incubacion', term: 'Período de incubación', group: 'clinica', def: 'Tiempo desde la exposición o entrada del agente infeccioso hasta la aparición de los primeros signos o síntomas.', cue: 'Reloj que arranca en el contagio y se detiene al primer síntoma.' },
    { id: 'portador', term: 'Portador', group: 'clinica', def: 'Persona o animal que alberga un agente infeccioso SIN síntomas evidentes, pero que puede transmitirlo a personas susceptibles.', cue: 'Asintomático pero contagioso.' },
    { id: 'patognomonico', term: 'Signo patognomónico', group: 'clinica', def: 'Signo, síntoma o dato de laboratorio específico de una sola enfermedad, cuya presencia permite confirmar el diagnóstico con alta seguridad.', cue: 'Ejemplo: manchas de Koplik → sarampión.' },
    { id: 'transmision', term: 'Transmisión', group: 'epi-base', def: 'Proceso o vía por el cual un agente infeccioso pasa desde una fuente o reservorio hasta un huésped susceptible.', cue: 'Reservorio → vía → huésped.' },
    { id: 'endemia', term: 'Endemia', group: 'epi-patrones', def: 'Presencia constante y esperable de una enfermedad en una región o grupo poblacional a lo largo del tiempo.', cue: 'Siempre está, en niveles habituales.' },
    { id: 'hiperendemia', term: 'Hiperendemia', group: 'epi-patrones', def: 'Presencia constante con incidencia MUY alta en una zona, afectando por igual a todos los grupos de edad.', cue: 'Endemia "al máximo", incluso en niños.' },
    { id: 'epidemia', term: 'Epidemia', group: 'epi-patrones', def: 'Aumento inusual, rápido y por encima de lo esperado del número de casos en una población y tiempo determinados.', cue: 'Más casos de los esperados.' },
    { id: 'pandemia', term: 'Pandemia', group: 'epi-patrones', def: 'Epidemia que se extiende a múltiples países o continentes, afectando a un gran número de personas.', cue: 'Epidemia sin fronteras.' },
    { id: 'seroprevalencia', term: 'Seroprevalencia', group: 'epi-sero', def: 'Proporción de personas de una población que tienen anticuerpos específicos (en suero) contra un agente en un momento dado.', cue: 'Prevalencia… pero de anticuerpos.' },
    { id: 'seroconversion', term: 'Seroconversión', group: 'epi-sero', def: 'Aparición de anticuerpos específicos detectables en sangre (de seronegativo a seropositivo) tras una infección o vacunación.', cue: 'El cambio de − a + en un individuo.' },
    { id: 'mutualismo', term: 'Mutualismo', group: 'simbiosis', def: 'Relación simbiótica en la que ambas especies se benefician (+/+).', cue: 'Ganar–ganar.' },
    { id: 'comensalismo', term: 'Comensalismo', group: 'simbiosis', def: 'Relación en la que una especie se beneficia y la otra no recibe daño ni beneficio (+/0).', cue: 'Comer en la mesa del otro sin molestar.' },
    { id: 'parasitismo', term: 'Parasitismo', group: 'simbiosis', def: 'Relación en la que una especie se beneficia causando daño a la otra (+/−).', cue: 'Gana uno, pierde el otro.' },
    { id: 'residente', term: 'Microbiota residente', group: 'microbiota', def: 'Microorganismos que habitan de forma estable y prolongada en un sitio anatómico de una persona sana y que se restablecen si son alterados.', cue: 'Los "vecinos de siempre".' },
    { id: 'transitoria', term: 'Microbiota transitoria', group: 'microbiota', def: 'Microorganismos adquiridos del entorno que permanecen horas, días o semanas y se eliminan con la higiene o por competencia.', cue: 'Los "visitantes".' },
    { id: 'innata', term: 'Inmunidad innata', group: 'inmunidad', def: 'Defensa rápida e inespecífica, presente desde el nacimiento y sin memoria.', cue: 'Rápida, general, de nacimiento.' },
    { id: 'adquirida', term: 'Inmunidad adquirida', group: 'inmunidad', def: 'Defensa más lenta, específica para cada antígeno, que genera memoria inmunológica.', cue: 'Lenta, específica, con memoria.' },
    { id: 'vertical', term: 'Transmisión vertical', group: 'epi-base', def: 'Transmisión de un agente infeccioso de la madre al hijo: prenatal (placenta), perinatal (parto) o posnatal (leche/contacto).', cue: 'De generación en generación… por contagio, no por genes.' },
    { id: 'horizontal', term: 'Transmisión horizontal', group: 'epi-base', def: 'Transmisión entre individuos de una población (persona a persona, animales, vectores, aire o agua).', cue: 'Entre "iguales" de una misma generación.' }
  ];

  /** Grupos de términos que se confunden en examen → contraste lado a lado al fallar. */
  const CONFUSABLES = {
    'epi-medidas': {
      title: 'Incidencia vs. Prevalencia',
      left: { title: 'Incidencia', points: ['Solo casos NUEVOS', 'En un período (velocidad de aparición)', 'Denominador: población en riesgo (sin los ya enfermos)', 'Útil para estudiar causas y brotes'] },
      right: { title: 'Prevalencia', points: ['Casos nuevos + existentes', 'En un momento (foto)', 'Denominador: población total', 'Útil para planear recursos de salud'] }
    },
    'epi-patrones': {
      title: 'Escalera de los patrones epidemiológicos',
      left: { title: 'Endemia → Hiperendemia', points: ['Endemia: presencia constante y esperada', 'Hiperendemia: constante pero con incidencia muy alta, todas las edades'] },
      right: { title: 'Epidemia → Pandemia', points: ['Epidemia: más casos de los esperados, rápido', 'Pandemia: epidemia en varios países o continentes'] }
    },
    'epi-sero': {
      title: 'Seroprevalencia vs. Seroconversión',
      left: { title: 'Seroprevalencia', points: ['Medida POBLACIONAL', 'Proporción con anticuerpos en un momento'] },
      right: { title: 'Seroconversión', points: ['Evento INDIVIDUAL', 'Paso de seronegativo a seropositivo tras infección o vacuna'] }
    },
    simbiosis: {
      title: 'Comensalismo vs. Mutualismo vs. Parasitismo',
      left: { title: 'Comensalismo (+/0)', points: ['Uno gana, el otro ni gana ni pierde', 'Ej.: S. epidermidis en piel sana'] },
      right: { title: 'Mutualismo (+/+) · Parasitismo (+/−)', points: ['Mutualismo: ambos ganan (vitamina K intestinal)', 'Parasitismo: uno gana dañando (M. tuberculosis)'] }
    },
    microbiota: {
      title: 'Microbiota residente vs. transitoria',
      left: { title: 'Residente', points: ['Estable y prolongada', 'Se restablece si se altera'] },
      right: { title: 'Transitoria', points: ['Horas a semanas', 'Se elimina con higiene o por competencia'] }
    },
    inmunidad: {
      title: 'Inmunidad innata vs. adquirida',
      left: { title: 'Innata', points: ['Minutos a horas', 'Inespecífica', 'Sin memoria', 'Desde el nacimiento'] },
      right: { title: 'Adquirida', points: ['Días', 'Específica por antígeno', 'Con memoria', 'Se desarrolla tras exposición o vacuna'] }
    },
    clinica: {
      title: 'Portador vs. enfermo · Incubación vs. cuadro clínico',
      left: { title: 'Portador', points: ['Tiene el agente', 'SIN síntomas', 'Puede transmitirlo'] },
      right: { title: 'Incubación → Cuadro clínico', points: ['Incubación: exposición → primer síntoma', 'Cuadro clínico: signos + síntomas ya presentes'] }
    },
    'epi-base': {
      title: 'Transmisión vertical vs. horizontal',
      left: { title: 'Vertical', points: ['Madre → hijo', 'Prenatal, perinatal, posnatal', 'Es contagio, NO herencia genética'] },
      right: { title: 'Horizontal', points: ['Entre individuos de la población', 'Persona, animal, vector, aire, agua', 'La más rápida en diseminarse'] }
    }
  };

  /* ───────────────────────── 3. CLASIFICAR (práctica intercalada) ───────────────────────── */
  const SORT_SETS = [
    {
      id: 'barreras', title: 'Barreras de defensa', question: '¿Qué tipo de barrera es?',
      categories: ['Química', 'Mecánica', 'Microbiológica'],
      items: [
        { text: 'pH ácido del estómago', cat: 'Química', why: 'La acidez desnaturaliza y mata a la mayoría de las bacterias ingeridas.' },
        { text: 'Lisozima en lágrimas y saliva', cat: 'Química', why: 'Enzima que rompe el peptidoglicano de la pared bacteriana.' },
        { text: 'Ácidos grasos de la piel', cat: 'Química', why: 'Bajan el pH cutáneo e inhiben el crecimiento bacteriano.' },
        { text: 'Uniones estrechas entre células epiteliales', cat: 'Mecánica', why: 'Sellan físicamente el epitelio e impiden el paso entre células.' },
        { text: 'Peristaltismo intestinal', cat: 'Mecánica', why: 'El movimiento arrastra a los microorganismos e impide que se fijen.' },
        { text: 'Moco y cilios respiratorios', cat: 'Mecánica', why: 'Atrapan partículas y las expulsan (escalera mucociliar).' },
        { text: 'Lactobacillus vaginales que compiten con patógenos', cat: 'Microbiológica', why: 'La microbiota normal ocupa nichos y nutrientes que necesitaría el patógeno.' },
        { text: 'Microbiota intestinal que ocupa los sitios de unión', cat: 'Microbiológica', why: 'Sin receptores libres, el patógeno no puede adherirse.' }
      ]
    },
    {
      id: 'vertical', title: 'Transmisión vertical', question: '¿En qué momento ocurre la transmisión?',
      categories: ['Prenatal', 'Perinatal', 'Posnatal', 'Línea germinal'],
      items: [
        { text: 'Sífilis congénita (Treponema pallidum)', cat: 'Prenatal', why: 'T. pallidum atraviesa la placenta durante el embarazo.' },
        { text: 'Rubéola congénita', cat: 'Prenatal', why: 'El virus cruza la placenta, sobre todo en el primer trimestre.' },
        { text: 'Conjuntivitis neonatal por gonococo', cat: 'Perinatal', why: 'Se adquiere al pasar por el canal de parto infectado con N. gonorrhoeae.' },
        { text: 'Hepatitis B por contacto con la madre tras nacer', cat: 'Posnatal', why: 'Contacto directo o leche después del nacimiento.' },
        { text: 'Retrovirus integrados en el genoma humano', cat: 'Línea germinal', why: 'Su ADN forma parte de las células germinales y se hereda en el genoma.' }
      ]
    },
    {
      id: 'patrones', title: 'Patrones epidemiológicos', question: '¿Qué patrón describe la situación?',
      categories: ['Endemia', 'Hiperendemia', 'Epidemia', 'Pandemia'],
      items: [
        { text: 'La tuberculosis presenta cada año un número similar de casos en una región', cat: 'Endemia', why: 'Presencia constante y esperada a lo largo del tiempo.' },
        { text: 'Una enfermedad es constante en una zona con incidencia altísima, incluso en niños', cat: 'Hiperendemia', why: 'Constante + muy alta + todos los grupos de edad.' },
        { text: 'En 2 semanas, 12 neonatos de un hospital presentan bacteriemia por Klebsiella oxytoca', cat: 'Epidemia', why: 'Aumento rápido e inusual por encima de lo esperado (brote hospitalario).' },
        { text: 'Una nueva enfermedad respiratoria se disemina por todos los continentes', cat: 'Pandemia', why: 'Epidemia que traspasa países y continentes.' },
        { text: 'Los casos de tos ferina se triplican este año respecto a lo habitual en el país', cat: 'Epidemia', why: 'Supera claramente lo esperado en esa población y período.' }
      ]
    },
    {
      id: 'simbiosis', title: 'Relaciones simbióticas', question: '¿Qué relación simbiótica es?',
      categories: ['Mutualismo', 'Comensalismo', 'Parasitismo'],
      items: [
        { text: 'Bacterias del colon que sintetizan vitamina K para el huésped', cat: 'Mutualismo', why: 'La bacteria obtiene nutrientes y el huésped vitaminas: +/+.' },
        { text: 'Staphylococcus epidermidis en la piel sana', cat: 'Comensalismo', why: 'Obtiene nicho sin dañar ni beneficiar claramente: +/0.' },
        { text: 'Mycobacterium tuberculosis destruye tejido pulmonar', cat: 'Parasitismo', why: 'Se beneficia a costa del daño al huésped: +/−.' },
        { text: 'Streptococcus pyogenes causa escarlatina', cat: 'Parasitismo', why: 'Produce enfermedad (daño): +/−.' },
        { text: 'Lactobacillus vaginales que acidifican el medio y reciben glucógeno', cat: 'Mutualismo', why: 'Protegen contra patógenos y obtienen alimento: +/+.' }
      ]
    },
    {
      id: 'mecanismos', title: 'Mecanismos de transmisión', question: '¿Por qué mecanismo se transmite?',
      categories: ['Artrópodo (vector)', 'Zoonosis', 'Persona a persona', 'Sangre', 'Aérea'],
      items: [
        { text: 'Dengue', cat: 'Artrópodo (vector)', why: 'Lo transmite el mosquito Aedes aegypti.' },
        { text: 'Paludismo', cat: 'Artrópodo (vector)', why: 'Lo transmite el mosquito Anopheles.' },
        { text: 'Rabia', cat: 'Zoonosis', why: 'Pasa de animales (perros, murciélagos) al humano por mordedura.' },
        { text: 'Salmonelosis', cat: 'Zoonosis', why: 'Se adquiere de productos animales contaminados (huevo, pollo).' },
        { text: 'Gonorrea', cat: 'Persona a persona', why: 'Contacto sexual directo.' },
        { text: 'VIH y hepatitis B', cat: 'Sangre', why: 'Transfusiones, agujas compartidas, exposición a sangre.' },
        { text: 'Tuberculosis', cat: 'Aérea', why: 'Gotitas respiratorias expulsadas al toser o hablar.' }
      ]
    },
    {
      id: 'prevencion', title: 'Medidas de prevención', question: '¿A qué eje de prevención pertenece?',
      categories: ['Higiene personal', 'Establecimientos de salud', 'Seguridad alimentaria', 'Vacunación', 'Vigilancia epidemiológica', 'Educación'],
      items: [
        { text: 'Lavarse las manos 20 segundos', cat: 'Higiene personal', why: 'Elimina la microbiota transitoria de las manos.' },
        { text: 'Esterilizar el instrumental quirúrgico', cat: 'Establecimientos de salud', why: 'Evita infecciones asociadas a la atención de la salud.' },
        { text: 'Refrigerar alimentos perecederos', cat: 'Seguridad alimentaria', why: 'El frío frena la multiplicación bacteriana.' },
        { text: 'Aplicar Tdap a una embarazada', cat: 'Vacunación', why: 'Sus anticuerpos protegen al bebé contra tos ferina.' },
        { text: 'Notificar de inmediato un caso sospechoso', cat: 'Vigilancia epidemiológica', why: 'Permite detectar y contener brotes a tiempo.' },
        { text: 'Usar PCR y antibiograma para detectar cepas resistentes', cat: 'Vigilancia epidemiológica', why: 'Detección temprana de resistencia.' },
        { text: 'Campaña contra la automedicación con antibióticos', cat: 'Educación', why: 'Reduce la selección de bacterias resistentes.' }
      ]
    },
    {
      id: 'inmunidad', title: 'Respuesta inmune', question: '¿Innata o adquirida?',
      categories: ['Innata', 'Adquirida'],
      items: [
        { text: 'Actúa en minutos u horas', cat: 'Innata', why: 'Está lista desde el nacimiento.' },
        { text: 'Genera memoria inmunológica', cat: 'Adquirida', why: 'Los linfocitos de memoria recuerdan el antígeno.' },
        { text: 'Es específica para cada antígeno', cat: 'Adquirida', why: 'Anticuerpos y linfocitos reconocen antígenos concretos.' },
        { text: 'Es inespecífica', cat: 'Innata', why: 'Reconoce patrones generales de los microorganismos.' },
        { text: 'Es la base de la protección por vacunas', cat: 'Adquirida', why: 'La vacuna induce memoria sin causar enfermedad.' }
      ]
    }
  ];

  /* ───────────────────────── 4. CASOS CLÍNICOS (razonamiento) ───────────────────────── */
  const CASES = [
    {
      id: 'klebsiella', title: 'Brote en terapia neonatal', difficulty: 'Avanzado',
      scenario: 'En un hospital materno-infantil del Estado de México, 12 recién nacidos presentan fiebre y bacteriemia en dos semanas. Todos recibían nutrición parenteral. Los hemocultivos aíslan <em>Klebsiella oxytoca</em>.',
      steps: [
        { q: '¿Cómo se clasifica epidemiológicamente esta situación?', options: ['Endemia', 'Epidemia (brote hospitalario)', 'Pandemia', 'Hiperendemia'], correct: 1, why: 'Aumento rápido e inusual de casos en una población y tiempo delimitados.' },
        { q: '¿Cuál es el factor común más probable?', options: ['Transmisión vertical desde las madres', 'Insumos contaminados de nutrición parenteral', 'Picadura de mosquitos', 'Inmunidad adquirida deficiente'], correct: 1, why: 'Todos compartían el mismo vehículo que entra directo al torrente sanguíneo: fuente común.' },
        { q: '¿Qué medida inmediata es prioritaria?', options: ['Vacunar a los neonatos', 'Notificar el brote, retirar el lote e investigar con cultivos/antibiograma', 'Dar antibióticos profilácticos a todo el hospital', 'Esperar a ver si aparecen más casos'], correct: 1, why: 'La vigilancia epidemiológica exige notificar de inmediato, eliminar la fuente y caracterizar la cepa y su resistencia.' }
      ]
    },
    {
      id: 'tosferina', title: 'Lactante con tos en accesos', difficulty: 'Intermedio',
      scenario: 'Un bebé de 7 semanas presenta tos en accesos que termina en un "gallo" inspiratorio y episodios de cianosis. Aún no completa su esquema de vacunación. La madre no se vacunó durante el embarazo.',
      steps: [
        { q: '¿Qué agente es el más probable?', options: ['Mycobacterium tuberculosis', 'Bordetella pertussis', 'Streptococcus pyogenes', 'Klebsiella pneumoniae'], correct: 1, why: 'Tos paroxística con estridor inspiratorio en menores de 6 meses: tos ferina.' },
        { q: '¿Por qué este grupo de edad es el más vulnerable?', options: ['Porque tienen la microbiota completa', 'Porque aún no completan su esquema y no recibieron anticuerpos maternos', 'Porque su inmunidad adquirida ya tiene memoria', 'Porque es una zoonosis'], correct: 1, why: 'Sin vacuna propia y sin anticuerpos transferidos por placenta, no tienen protección.' },
        { q: '¿Qué medida preventiva habría evitado el caso?', options: ['Lavar frutas y verduras', 'Vacunar a la madre con Tdap durante el embarazo', 'Antibióticos sin receta', 'Aislar al padre'], correct: 1, why: 'Los anticuerpos maternos cruzan la placenta (inmunidad pasiva natural) y protegen al recién nacido.' }
      ]
    },
    {
      id: 'escarlatina', title: 'Niño con faringitis y exantema', difficulty: 'Intermedio',
      scenario: 'Un niño de 6 años tiene fiebre, dolor de garganta, exantema áspero "en lija" y lengua "en fresa". El cultivo faríngeo aísla un estreptococo β-hemolítico del grupo A de Lancefield.',
      steps: [
        { q: '¿Cuál es el diagnóstico y el agente?', options: ['Tos ferina — Bordetella pertussis', 'Escarlatina — Streptococcus pyogenes', 'Tuberculosis — M. tuberculosis', 'Sepsis — S. aureus'], correct: 1, why: 'S. pyogenes es el estreptococo del grupo A y la escarlatina su cuadro clásico.' },
        { q: '¿Qué complicación hay que vigilar si no se trata?', options: ['Conjuntivitis neonatal', 'Fiebre reumática y glomerulonefritis', 'Resistencia a carbapenémicos', 'Hepatitis'], correct: 1, why: 'Son secuelas inmunológicas postestreptocócicas.' },
        { q: '¿Qué científica creó la clasificación usada para identificarlo?', options: ['Rebecca Lancefield', 'Louis Pasteur', 'Edward Jenner', 'Robert Koch'], correct: 0, why: 'Lancefield agrupó a los estreptococos por el carbohidrato C de su pared.' }
      ]
    },
    {
      id: 'gonococo', title: 'Conjuntivitis en el recién nacido', difficulty: 'Básico',
      scenario: 'A los 3 días de nacer, un bebé presenta conjuntivitis purulenta abundante en ambos ojos. La madre tenía una infección genital no diagnosticada.',
      steps: [
        { q: '¿Qué tipo de transmisión ocurrió?', options: ['Prenatal (placenta)', 'Perinatal (canal de parto)', 'Posnatal (leche)', 'Horizontal por vector'], correct: 1, why: 'El bebé se contaminó al pasar por el canal de parto infectado.' },
        { q: '¿Qué agente es el más probable?', options: ['Neisseria gonorrhoeae', 'Treponema pallidum', 'Bordetella pertussis', 'Mycobacterium tuberculosis'], correct: 0, why: 'La conjuntivitis gonocócica es el ejemplo clásico de transmisión perinatal.' }
      ]
    },
    {
      id: 'portador', title: 'Brote en una fonda', difficulty: 'Intermedio',
      scenario: 'Veinte comensales de una fonda presentan diarrea y fiebre entre 12 y 48 h después de comer. Se aísla <em>Salmonella</em> en un cocinero que nunca tuvo síntomas.',
      steps: [
        { q: '¿Cómo se clasifica al cocinero?', options: ['Caso índice sintomático', 'Portador', 'Huésped susceptible', 'Vector'], correct: 1, why: 'Alberga y transmite el agente sin presentar síntomas.' },
        { q: '¿Cuál fue el mecanismo de transmisión?', options: ['Aérea', 'Fecal-oral (alimentos)', 'Vertical', 'Sangre'], correct: 1, why: 'Alimentos contaminados por manos con restos fecales.' },
        { q: '¿Qué representa el lapso de 12–48 h?', options: ['Período de incubación', 'Prevalencia', 'Seroconversión', 'Mortalidad'], correct: 0, why: 'Tiempo entre la exposición y el primer síntoma.' }
      ]
    },
    {
      id: 'automedicacion', title: 'Diarrea tras automedicarse', difficulty: 'Avanzado',
      scenario: 'Una paciente toma por su cuenta un antibiótico de amplio espectro durante 3 semanas "por si acaso". Desarrolla diarrea profusa y fiebre.',
      steps: [
        { q: '¿Qué barrera de defensa se perdió?', options: ['Química (pH gástrico)', 'Mecánica (peristaltismo)', 'Microbiológica (microbiota normal)', 'Inmunidad adquirida'], correct: 2, why: 'El antibiótico eliminó la microbiota que competía con los patógenos.' },
        { q: '¿Qué consecuencia poblacional tiene esta práctica?', options: ['Aumenta la seroprevalencia', 'Selecciona y disemina bacterias resistentes', 'Genera memoria inmunológica', 'Reduce la incidencia de TB'], correct: 1, why: 'Sobreviven las bacterias resistentes y se transmiten a otros.' },
        { q: '¿Qué eje de prevención aborda este problema?', options: ['Seguridad alimentaria', 'Educación: uso racional y receta obligatoria', 'Vacunación', 'Control de vectores'], correct: 1, why: 'Evitar la automedicación y exigir receta médica.' }
      ]
    },
    {
      id: 'sarm', title: 'Neumonía en terapia intensiva', difficulty: 'Avanzado',
      scenario: 'Un paciente intubado desarrolla neumonía. El cultivo aísla <em>Staphylococcus aureus</em> que no responde a oxacilina/meticilina. Otros dos pacientes del mismo pasillo presentan la misma cepa.',
      steps: [
        { q: '¿Qué indica la falta de respuesta a meticilina?', options: ['Es S. aureus resistente a meticilina (SARM)', 'Es un comensal inofensivo', 'Es una zoonosis', 'Es Klebsiella'], correct: 0, why: 'SARM no responde a β-lactámicos comunes.' },
        { q: '¿Cómo se diseminó probablemente entre pacientes?', options: ['Por la placenta', 'Contacto (manos del personal, equipo)', 'Por mosquitos', 'Línea germinal'], correct: 1, why: 'La transmisión horizontal por contacto es la principal en hospitales.' },
        { q: '¿Qué medida es más efectiva para cortar la cadena?', options: ['Precauciones estándar y de contacto: higiene de manos, batas, guantes y aislamiento', 'Vacuna BCG', 'Evitar alimentos crudos', 'Refrigerar insumos'], correct: 0, why: 'Interrumpe la vía de transmisión en el establecimiento de salud.' }
      ]
    }
  ];

  /* ───────────────────────── 5. REPASO (opción múltiple + SM-2) ───────────────────────── */
  const CARDS = [
    { id: 'bact-h1', topic: 'historia', subtopic: 'historia', question: '¿Quién demostró que cada enfermedad infecciosa es causada por un microorganismo específico?', options: ['Antonie van Leeuwenhoek', 'Robert Koch', 'Edward Jenner', 'Rebecca Lancefield'], correctIndex: 1, hints: ['Formuló cuatro postulados.', 'Aisló el bacilo de la tuberculosis en 1882.'], explanation: 'Robert Koch estableció los postulados que vinculan un agente con una enfermedad.' },
    { id: 'bact-h2', topic: 'historia', subtopic: 'historia', question: '¿Por qué se considera a Edward Jenner el padre de la inmunología?', options: ['Inventó el microscopio', 'Demostró que la viruela vacuna protegía contra la viruela humana (1796)', 'Clasificó a los estreptococos', 'Refutó la generación espontánea'], correctIndex: 1, hints: ['El término "vacuna" viene de "vaca".'], explanation: 'Jenner inoculó material de viruela bovina y demostró protección: el primer principio de la vacunación.' },
    { id: 'bact-h3', topic: 'historia', subtopic: 'historia', question: 'La clasificación de Rebecca Lancefield agrupa a los estreptococos según…', options: ['Su forma al microscopio', 'El carbohidrato C de su pared celular', 'Su resistencia a antibióticos', 'Su vía de transmisión'], correctIndex: 1, hints: ['Es una clasificación serológica (antígenos).'], explanation: 'Los serogrupos A, B, C… se basan en el carbohidrato C; S. pyogenes es del grupo A.' },
    { id: 'bact-m1', topic: 'mexico', subtopic: 'resistencia', question: '¿Qué significa que Klebsiella pneumoniae sea resistente a carbapenémicos?', options: ['Que es sensible a todo antibiótico', 'Que ya no responde a antibióticos considerados de último recurso', 'Que se transmite por vectores', 'Que es un comensal'], correctIndex: 1, hints: ['Los carbapenémicos se reservan para infecciones multirresistentes.'], explanation: 'Quedan muy pocas opciones terapéuticas: alta mortalidad y riesgo de diseminación hospitalaria.' },
    { id: 'bact-m2', topic: 'mexico', subtopic: 'enfermedades', question: '¿Por qué se vacuna con Tdap a las embarazadas?', options: ['Para evitar la escarlatina en la madre', 'Para que sus anticuerpos protejan al recién nacido contra tos ferina', 'Para tratar la tuberculosis', 'Para producir seroconversión en el padre'], correctIndex: 1, hints: ['Los bebés menores de 6 meses son los más afectados por Bordetella pertussis.'], explanation: 'Los anticuerpos IgG maternos cruzan la placenta y protegen al bebé antes de que se vacune.' },
    { id: 'bact-m3', topic: 'mexico', subtopic: 'enfermedades', question: '¿Cuál fue la causa del brote hospitalario por Klebsiella oxytoca en el Estado de México?', options: ['Transmisión aérea entre madres', 'Contaminación de insumos de nutrición parenteral', 'Picaduras de mosquitos', 'Agua de alberca'], correctIndex: 1, hints: ['Afectó el torrente sanguíneo de los recién nacidos.'], explanation: 'Fue un brote de fuente común: el insumo contaminado entraba directo a la sangre.' },
    { id: 'bact-e1', topic: 'terminologia', subtopic: 'epi-medidas', question: 'En una ciudad hay 500 personas con diabetes y este año se diagnosticaron 80 nuevas. ¿Qué cifra corresponde a la incidencia?', options: ['580', '500', '80', '420'], correctIndex: 2, hints: ['La incidencia solo cuenta casos NUEVOS.'], explanation: 'Los 80 diagnósticos nuevos son la incidencia; los 580 (nuevos + existentes) se usan para la prevalencia.', confusable: 'epi-medidas' },
    { id: 'bact-e2', topic: 'terminologia', subtopic: 'epi-medidas', question: 'Una enfermedad crónica que dura muchos años y casi no mata tiende a tener…', options: ['Prevalencia alta aunque la incidencia sea baja', 'Prevalencia baja e incidencia alta', 'Mortalidad muy alta', 'Seroconversión nula'], correctIndex: 0, hints: ['Prevalencia ≈ incidencia × duración.'], explanation: 'Los casos se acumulan porque duran mucho: la prevalencia crece aunque aparezcan pocos casos nuevos.', confusable: 'epi-medidas' },
    { id: 'bact-e3', topic: 'terminologia', subtopic: 'epi-patrones', question: '¿Qué diferencia a una pandemia de una epidemia?', options: ['La pandemia es menos grave', 'La pandemia se extiende a varios países o continentes', 'La epidemia siempre es viral', 'No hay diferencia'], correctIndex: 1, hints: ['La diferencia es la extensión geográfica, no la gravedad.'], explanation: 'Una pandemia es una epidemia que supera las fronteras de una región.', confusable: 'epi-patrones' },
    { id: 'bact-e4', topic: 'terminologia', subtopic: 'epi-patrones', question: 'Una enfermedad constante, con incidencia muy alta y que afecta por igual a todas las edades, es…', options: ['Endémica', 'Hiperendémica', 'Epidémica', 'Esporádica'], correctIndex: 1, hints: ['Es una endemia "intensificada".'], explanation: 'La hiperendemia es constante pero con frecuencia muy alta en todos los grupos de edad.', confusable: 'epi-patrones' },
    { id: 'bact-e5', topic: 'terminologia', subtopic: 'epi-sero', question: 'Un paciente era seronegativo para hepatitis B y tras vacunarse tiene anticuerpos. Esto es…', options: ['Seroprevalencia', 'Seroconversión', 'Incidencia', 'Portador'], correctIndex: 1, hints: ['Es un cambio en un INDIVIDUO.'], explanation: 'Seroconversión: paso de seronegativo a seropositivo tras infección o vacuna.', confusable: 'epi-sero' },
    { id: 'bact-e6', topic: 'terminologia', subtopic: 'clinica', question: 'Las manchas de Koplik permiten diagnosticar sarampión con alta seguridad. Son un signo…', options: ['Endémico', 'Patognomónico', 'Transitorio', 'Inespecífico'], correctIndex: 1, hints: ['Signo exclusivo de una sola enfermedad.'], explanation: 'Un signo patognomónico es específico de una enfermedad y confirma el diagnóstico.' },
    { id: 'bact-e7', topic: 'terminologia', subtopic: 'clinica', question: '¿Qué define a un portador?', options: ['Tiene síntomas graves', 'Alberga el agente sin síntomas y puede transmitirlo', 'Es inmune y no transmite', 'Es un vector artrópodo'], correctIndex: 1, hints: ['Asintomático pero contagioso.'], explanation: 'El portador es clave en epidemiología porque disemina sin ser detectado.', confusable: 'clinica' },
    { id: 'bact-t1', topic: 'transmision', subtopic: 'vertical', question: 'La transmisión vertical se refiere a…', options: ['Enfermedades genéticas heredadas', 'Transmisión de un agente infeccioso de la madre al hijo', 'Transmisión entre animales', 'Transmisión por agua'], correctIndex: 1, hints: ['Puede ser prenatal, perinatal o posnatal.'], explanation: 'Es contagio madre → hijo (no herencia genética, como dice por error el material).', confusable: 'epi-base' },
    { id: 'bact-t2', topic: 'transmision', subtopic: 'vertical', question: 'La sífilis congénita es un ejemplo de transmisión…', options: ['Perinatal', 'Prenatal (transplacentaria)', 'Posnatal', 'Por vector'], correctIndex: 1, hints: ['T. pallidum cruza la placenta.'], explanation: 'Treponema pallidum atraviesa la placenta durante el embarazo.' },
    { id: 'bact-t3', topic: 'transmision', subtopic: 'mecanismos', question: '¿Por qué la transmisión fecal-oral es controlable con medidas de salud pública?', options: ['Porque depende de conductas sexuales', 'Porque se corta con agua potable, drenaje e higiene de alimentos', 'Porque solo ocurre en hospitales', 'Porque es vertical'], correctIndex: 1, hints: ['Depende de infraestructura sanitaria.'], explanation: 'A diferencia de la venérea, depende de factores que el sistema de salud puede garantizar.' },
    { id: 'bact-t4', topic: 'transmision', subtopic: 'mecanismos', question: 'La rabia y la salmonelosis son ejemplos de…', options: ['Transmisión por artrópodos', 'Zoonosis', 'Transmisión vertical', 'Transmisión sanguínea'], correctIndex: 1, hints: ['Animal → humano.'], explanation: 'Las zoonosis son infecciones transmitidas de animales a humanos.' },
    { id: 'bact-t5', topic: 'transmision', subtopic: 'mecanismos', question: '¿Qué factores del microorganismo favorecen la adquisición de una infección?', options: ['Adherencia y penetración (patogenicidad)', 'Su color', 'Su tamaño únicamente', 'Que sea comensal'], correctIndex: 0, hints: ['Primero debe pegarse, luego invadir.'], explanation: 'Sin adherencia el microorganismo es arrastrado; sin penetración no invade tejidos.' },
    { id: 'bact-s1', topic: 'simbiosis', subtopic: 'simbiosis', question: 'Staphylococcus epidermidis en piel sana representa…', options: ['Mutualismo', 'Comensalismo', 'Parasitismo', 'Zoonosis'], correctIndex: 1, hints: ['Se beneficia sin dañar ni beneficiar claramente.'], explanation: 'Comensalismo (+/0). Puede volverse oportunista si cambian las condiciones.', confusable: 'simbiosis' },
    { id: 'bact-s2', topic: 'simbiosis', subtopic: 'simbiosis', question: 'Las bacterias del colon que producen vitamina K ilustran…', options: ['Parasitismo', 'Mutualismo', 'Comensalismo', 'Transmisión vertical'], correctIndex: 1, hints: ['Ambos ganan.'], explanation: 'Mutualismo (+/+): la bacteria obtiene hábitat y el huésped vitaminas.', confusable: 'simbiosis' },
    { id: 'bact-b1', topic: 'microbiota', subtopic: 'microbiota', question: '¿Dónde NO se encuentra normalmente microbiota?', options: ['Piel', 'Intestino grueso', 'Sangre y órganos internos', 'Vagina'], correctIndex: 2, hints: ['La microbiota vive en superficies y mucosas.'], explanation: 'La sangre y los órganos internos son estériles; encontrar bacterias ahí indica infección.' },
    { id: 'bact-b2', topic: 'microbiota', subtopic: 'microbiota', question: '¿Qué sitio anatómico tiene la microbiota más abundante?', options: ['Estómago', 'Intestino grueso', 'Conjuntiva', 'Uretra'], correctIndex: 1, hints: ['Hasta ~10¹¹ bacterias por gramo.'], explanation: 'El colon alberga la mayor densidad bacteriana, mayormente anaerobios.' },
    { id: 'bact-b3', topic: 'microbiota', subtopic: 'microbiota', question: 'Los microorganismos que se eliminan con el lavado de manos son principalmente de la microbiota…', options: ['Residente', 'Transitoria', 'Intestinal', 'Mutualista'], correctIndex: 1, hints: ['Se adquieren del entorno y duran poco.'], explanation: 'La microbiota transitoria se elimina con la higiene; la residente se restablece.', confusable: 'microbiota' },
    { id: 'bact-b4', topic: 'microbiota', subtopic: 'microbiota', question: '¿Por qué el estómago tiene muy poca microbiota?', options: ['Por su temperatura', 'Por el pH ácido (≈ 2)', 'Porque no tiene mucosa', 'Por el peristaltismo únicamente'], correctIndex: 1, hints: ['Es una barrera química.'], explanation: 'El ácido clorhídrico destruye a la mayoría de las bacterias ingeridas.' },
    { id: 'bact-d1', topic: 'defensas', subtopic: 'barreras', question: 'La lisozima de las lágrimas es una barrera…', options: ['Mecánica', 'Química', 'Microbiológica', 'Adquirida'], correctIndex: 1, hints: ['Es una enzima.'], explanation: 'La lisozima hidroliza el peptidoglicano de la pared bacteriana.' },
    { id: 'bact-d2', topic: 'defensas', subtopic: 'barreras', question: 'La competencia de la microbiota normal por nutrientes y sitios de unión es una barrera…', options: ['Química', 'Mecánica', 'Microbiológica', 'Inmunológica adquirida'], correctIndex: 2, hints: ['La ejercen otros microorganismos.'], explanation: 'Es la barrera microbiológica, que se pierde con el uso indiscriminado de antibióticos.' },
    { id: 'bact-d3', topic: 'defensas', subtopic: 'inmunidad', question: '¿Qué característica es exclusiva de la inmunidad adquirida?', options: ['Rapidez', 'Memoria inmunológica', 'Estar presente al nacer', 'Ser inespecífica'], correctIndex: 1, hints: ['Es la base de las vacunas.'], explanation: 'La memoria permite una respuesta más rápida e intensa ante una reexposición.', confusable: 'inmunidad' },
    { id: 'bact-d4', topic: 'defensas', subtopic: 'inmunidad', question: 'Un bebé que recibe anticuerpos por la leche materna tiene inmunidad…', options: ['Innata', 'Adquirida natural pasiva', 'Adquirida artificial activa', 'Ninguna'], correctIndex: 1, hints: ['No hubo intervención médica y no produjo él los anticuerpos.'], explanation: 'Es adquirida (anticuerpos específicos), natural (sin vacuna) y pasiva (vienen de la madre).' },
    { id: 'bact-p1', topic: 'prevencion', subtopic: 'prevencion', question: '¿Cuál es el tiempo mínimo recomendado para el lavado de manos?', options: ['5 segundos', '20 segundos', '2 minutos', '10 minutos'], correctIndex: 1, hints: ['Lo que dura cantar "Feliz cumpleaños" dos veces.'], explanation: 'Al menos 20 s con agua y jabón para eliminar la microbiota transitoria.' },
    { id: 'bact-p2', topic: 'prevencion', subtopic: 'prevencion', question: 'El uso de antibiograma y PCR para detectar cepas resistentes pertenece a…', options: ['Higiene personal', 'Vigilancia epidemiológica', 'Seguridad alimentaria', 'Vacunación'], correctIndex: 1, hints: ['Detección temprana de amenazas.'], explanation: 'La vigilancia detecta, notifica y monitorea brotes y resistencias.' }
  ];

  const TOPIC_LABELS = {
    historia: 'Historia',
    mexico: 'México y resistencia',
    terminologia: 'Terminología',
    transmision: 'Transmisión',
    simbiosis: 'Simbiosis',
    microbiota: 'Microbiota',
    defensas: 'Defensas e inmunidad',
    prevencion: 'Prevención'
  };

  const api = { SECTIONS, TERMS, CONFUSABLES, SORT_SETS, CASES, CARDS, TOPIC_LABELS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.BACTERIO_DATA = api;
})(typeof window !== 'undefined' ? window : globalThis);
