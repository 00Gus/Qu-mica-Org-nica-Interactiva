/**
 * Base de Conocimiento de Bioquímica QFB (Ciclo de Krebs, CTE/Fosforilación Oxidativa y Carbohidratos)
 * Basado en los temarios de la Facultad de Químico Farmacobiología.
 */
(function (root) {
  'use strict';

  const KREBS_CYCLE = {
    title: 'Ciclo de los Ácidos Tricarboxílicos (Ciclo de Krebs)',
    precursorNote: 'Movilización previa: Piruvato (3C) + CoA-SH + NAD⁺ → Acetil-CoA (2C) + CO₂ + NADH + H⁺ (Complejo Piruvato Deshidrogenasa en matriz mitocondrial).',
    balancePerAcetyl: { NADH: 3, FADH2: 1, GTP: 1, CO2: 2 },
    steps: [
      {
        step: 1,
        substrate: 'Oxaloacetato (4C) + Acetil-CoA (2C)',
        product: 'Citrato (6C)',
        enzyme: 'Citrato sintasa',
        reactionType: 'Condensación (irreversible)',
        cofactorsIn: ['H₂O'],
        cofactorsOut: ['CoA-SH'],
        energyYield: null,
        location: 'Matriz mitocondrial',
        note: 'Punto de entrada del grupo acetilo (2C) al ciclo sobre el oxaloacetato (4C) para formar citrato (6C).'
      },
      {
        step: 2,
        substrate: 'Citrato (6C)',
        product: '(2R,3S)-Isocitrato (6C)',
        enzyme: 'Aconitasa',
        reactionType: 'Isomerización vía [cis-aconitato]',
        cofactorsIn: ['H₂O'],
        cofactorsOut: ['H₂O'],
        energyYield: null,
        location: 'Matriz mitocondrial',
        note: 'Deshidratación seguida de rehidratación pasando por el intermediario cis-aconitato. Contiene centro Fe-S (sensible a ROS).'
      },
      {
        step: 3,
        substrate: 'Isocitrato (6C)',
        product: 'α-Cetoglutarato (5C)',
        enzyme: 'Isocitrato deshidrogenasa',
        reactionType: 'Descarboxilación oxidativa',
        cofactorsIn: ['NAD⁺'],
        cofactorsOut: ['NADH + H⁺', 'CO₂'],
        energyYield: '1 NADH (≈ 3 ATP en CTE)',
        location: 'Matriz mitocondrial',
        note: 'Primera oxidación y primera pérdida de carbono como CO₂ (pasa por oxalsuccinato). Enzima reguladora clave del ciclo.'
      },
      {
        step: 4,
        substrate: 'α-Cetoglutarato (5C)',
        product: 'Succinil-CoA (4C)',
        enzyme: 'Complejo α-cetoglutarato deshidrogenasa',
        reactionType: 'Descarboxilación oxidativa',
        cofactorsIn: ['NAD⁺', 'CoA-SH'],
        cofactorsOut: ['NADH + H⁺', 'CO₂'],
        energyYield: '1 NADH (≈ 3 ATP en CTE)',
        location: 'Matriz mitocondrial',
        note: 'Segunda pérdida de CO₂; forma un enlace tioéster de alta energía en el succinil-CoA.'
      },
      {
        step: 5,
        substrate: 'Succinil-CoA (4C)',
        product: 'Succinato (4C)',
        enzyme: 'Succinil-CoA sintetasa',
        reactionType: 'Fosforilación a nivel de sustrato',
        cofactorsIn: ['GDP + Pi'],
        cofactorsOut: ['GTP (≡ ATP)', 'CoA-SH'],
        energyYield: '1 GTP (1 ATP)',
        location: 'Matriz mitocondrial',
        note: 'Única etapa del ciclo que genera directamente un nucleótido trifosfato (GTP) por fosforilación a nivel de sustrato.'
      },
      {
        step: 6,
        substrate: 'Succinato (4C)',
        product: 'Fumarato (4C)',
        enzyme: 'Succinato deshidrogenasa (Complejo II)',
        reactionType: 'Oxidación (deshidrogenación)',
        cofactorsIn: ['FAD'],
        cofactorsOut: ['FADH₂'],
        energyYield: '1 FADH₂ (≈ 2 ATP en CTE)',
        location: 'Membrana interna mitocondrial',
        note: '¡Dato clave de examen! Es la ÚNICA enzima del ciclo de Krebs anclada en la membrana interna mitocondrial (forma parte del Complejo II).'
      },
      {
        step: 7,
        substrate: 'Fumarato (4C)',
        product: 'L-Malato (4C)',
        enzyme: 'Fumarasa',
        reactionType: 'Hidratación estereoespecífica',
        cofactorsIn: ['H₂O'],
        cofactorsOut: [],
        energyYield: null,
        location: 'Matriz mitocondrial',
        note: 'Adición de agua al doble enlace trans del fumarato para dar exclusivamente L-malato.'
      },
      {
        step: 8,
        substrate: 'L-Malato (4C)',
        product: 'Oxaloacetato (4C)',
        enzyme: 'Malato deshidrogenasa',
        reactionType: 'Oxidación',
        cofactorsIn: ['NAD⁺'],
        cofactorsOut: ['NADH + H⁺'],
        energyYield: '1 NADH (≈ 3 ATP en CTE)',
        location: 'Matriz mitocondrial',
        note: 'Regenera el oxaloacetato para cerrar el ciclo y produce el tercer NADH.'
      }
    ]
  };

  /**
   * Metabolitos del ciclo (modelo 3D). Se muestran en forma ácida (protonada) como en el diagrama de referencia.
   * En los tioésteres, "[13CH3]" es un marcador que el visor 3D dibuja como el bloque "CoA".
   * stepIndex: índice en KREBS_CYCLE.steps de la reacción donde el metabolito es sustrato.
   */
  const KREBS_METABOLITES = [
    {
      id: 'pyruvate', name: 'Piruvato', carbons: 3, smiles: 'CC(=O)C(=O)O', formula: 'C₃H₄O₃',
      stepIndex: 0, next: 'acetylcoa',
      note: 'α-Cetoácido de 3C, producto final de la glucólisis. Entra a la mitocondria y la piruvato deshidrogenasa lo convierte en Acetil-CoA liberando CO₂.'
    },
    {
      id: 'acetylcoa', name: 'Acetil-CoA', carbons: 2, smiles: 'CC(=O)S[13CH3]', formula: 'CH₃CO–S–CoA',
      stepIndex: 0, next: 'citrate',
      note: 'Grupo acetilo (2C) unido a la Coenzima A por un enlace tioéster de alta energía. Aporta los 2 carbonos que se oxidan en cada vuelta.'
    },
    {
      id: 'oaa', name: 'Oxalacetato', carbons: 4, smiles: 'O=C(O)CC(=O)C(=O)O', formula: 'C₄H₄O₅',
      stepIndex: 0, next: 'citrate',
      note: 'Aceptor de 4C del grupo acetilo. Se regenera al final de cada vuelta; también se repone desde piruvato por la piruvato carboxilasa (reacción anaplerótica).'
    },
    {
      id: 'citrate', name: 'Citrato', carbons: 6, smiles: 'OC(=O)CC(O)(C(=O)O)CC(=O)O', formula: 'C₆H₈O₇',
      stepIndex: 1, next: 'cisaconitate',
      note: 'Ácido tricarboxílico de 6C (da nombre al ciclo). Es aquiral, pero la aconitasa distingue sus dos brazos –CH₂–COOH (molécula proquiral).'
    },
    {
      id: 'cisaconitate', name: 'cis-Aconitato', carbons: 6, smiles: 'OC(=O)C/C(C(=O)O)=C/C(=O)O', formula: 'C₆H₆O₆',
      stepIndex: 1, next: 'isocitrate',
      note: 'Intermediario unido a la aconitasa: se forma al perder H₂O el citrato y se rehidrata para dar isocitrato. Observa el doble enlace C=C en configuración cis (Z).'
    },
    {
      id: 'isocitrate', name: 'D-Isocitrato', carbons: 6, smiles: 'OC(=O)[C@H](O)[C@H](CC(=O)O)C(=O)O', formula: 'C₆H₈O₇',
      stepIndex: 2, next: 'akg',
      note: 'Isómero del citrato con el –OH movido a un carbono secundario (2R,3S). Ese –OH ahora puede oxidarse: primera descarboxilación oxidativa del ciclo.'
    },
    {
      id: 'akg', name: 'α-Cetoglutarato', carbons: 5, smiles: 'OC(=O)CCC(=O)C(=O)O', formula: 'C₅H₆O₅',
      stepIndex: 3, next: 'succoa',
      note: 'α-Cetoácido de 5C. Encrucijada metabólica: se interconvierte con el glutamato (transaminación). Sufre la segunda descarboxilación oxidativa.'
    },
    {
      id: 'succoa', name: 'Succinil-CoA', carbons: 4, smiles: 'OC(=O)CCC(=O)S[13CH3]', formula: 'HOOC–CH₂CH₂–CO–S–CoA',
      stepIndex: 4, next: 'succinate',
      note: 'Tioéster de alta energía de 4C. Su ruptura impulsa la única fosforilación a nivel de sustrato del ciclo (GTP).'
    },
    {
      id: 'succinate', name: 'Succinato', carbons: 4, smiles: 'OC(=O)CCC(=O)O', formula: 'C₄H₆O₄',
      stepIndex: 5, next: 'fumarate',
      note: 'Diácido saturado y simétrico de 4C. Lo oxida la succinato deshidrogenasa (Complejo II), única enzima del ciclo en la membrana interna.'
    },
    {
      id: 'fumarate', name: 'Fumarato', carbons: 4, smiles: 'OC(=O)/C=C/C(=O)O', formula: 'C₄H₄O₄',
      stepIndex: 6, next: 'malate',
      note: 'Isómero trans (E) del ácido butenodioico: los dos –COOH quedan en lados opuestos del doble enlace. Gíralo para comprobar que es plano.'
    },
    {
      id: 'malate', name: 'L-Malato', carbons: 4, smiles: 'OC(=O)C[C@H](O)C(=O)O', formula: 'C₄H₆O₅',
      stepIndex: 7, next: 'oaa',
      note: 'Configuración (S). La fumarasa añade H₂O de forma estereoespecífica y solo produce el enantiómero L. Su oxidación genera el tercer NADH.'
    }
  ];

  /** Flechas del diagrama (igual que el esquema de referencia). kind colorea los cofactores. */
  const KREBS_ARCS = [
    { from: 'oaa', to: 'citrate', stepIndex: 0, enzyme: ['Citrato sintasa'], cofactor: '+ Acetil-CoA + H₂O → CoA-SH', kind: 'water' },
    { from: 'citrate', to: 'cisaconitate', stepIndex: 1, enzyme: ['Aconitasa'], cofactor: '− H₂O', kind: 'water' },
    { from: 'cisaconitate', to: 'isocitrate', stepIndex: 1, enzyme: ['Aconitasa'], cofactor: '+ H₂O', kind: 'water' },
    { from: 'isocitrate', to: 'akg', stepIndex: 2, enzyme: ['Isocitrato', 'deshidrogenasa'], cofactor: 'NAD⁺ → NADH + CO₂', kind: 'nadh' },
    { from: 'akg', to: 'succoa', stepIndex: 3, enzyme: ['α-Cetoglutarato', 'deshidrogenasa'], cofactor: 'NAD⁺ + CoA → NADH + CO₂', kind: 'nadh' },
    { from: 'succoa', to: 'succinate', stepIndex: 4, enzyme: ['Succinil-CoA', 'sintetasa'], cofactor: 'GDP + Pᵢ → GTP + CoA', kind: 'gtp' },
    { from: 'succinate', to: 'fumarate', stepIndex: 5, enzyme: ['Succinato', 'deshidrogenasa'], cofactor: 'FAD → FADH₂ (Q → QH₂)', kind: 'fadh' },
    { from: 'fumarate', to: 'malate', stepIndex: 6, enzyme: ['Fumarasa'], cofactor: '+ H₂O', kind: 'water' },
    { from: 'malate', to: 'oaa', stepIndex: 7, enzyme: ['Malato', 'deshidrogenasa'], cofactor: 'NAD⁺ → NADH', kind: 'nadh' }
  ];

  /** Qué cambia entre un metabolito y el siguiente (modo comparar del visor 3D). */
  const KREBS_TRANSITIONS = {
    pyruvate: 'Piruvato deshidrogenasa: pierde CO₂ (−1C), se oxida (NAD⁺ → NADH) y el acetilo se une a la CoA.',
    acetylcoa: 'Citrato sintasa: el acetilo (2C) se condensa con oxalacetato (4C) y se libera CoA-SH → citrato (6C).',
    oaa: 'Citrato sintasa: recibe el acetilo del Acetil-CoA → citrato (6C).',
    citrate: 'Aconitasa: sale H₂O y se forma el doble enlace C=C (cis).',
    cisaconitate: 'Aconitasa: entra H₂O del otro lado; el –OH queda en un carbono secundario.',
    isocitrate: 'Isocitrato DH: el –OH se oxida a C=O (NADH) y se pierde un –COOH como CO₂ (6C → 5C).',
    akg: 'α-KG DH: se pierde otro CO₂ (5C → 4C), se forma NADH y el carbonilo queda unido a CoA (tioéster).',
    succoa: 'Succinil-CoA sintetasa: se rompe el tioéster; su energía forma GTP y queda un –COOH libre.',
    succinate: 'Succinato DH: se quitan 2 H del –CH₂–CH₂– (FAD → FADH₂) → doble enlace trans.',
    fumarate: 'Fumarasa: se añade H₂O al doble enlace → –OH en un solo lado (L-malato).',
    malate: 'Malato DH: el –OH se oxida a C=O (NAD⁺ → NADH) y se regenera el oxalacetato.'
  };

  const ETC_DATA = {
    complexes: [
      {
        id: 'CI',
        name: 'Complejo I',
        fullName: 'NADH-ubiquinona oxidorreductasa (NADH deshidrogenasa)',
        prostheticGroups: 'FMN (riboflavina) + 8 centros Fe-S',
        protonsPumped: 4,
        reaction: 'NADH + H⁺ + Q → NAD⁺ + QH₂',
        note: 'Forma de L. Recibe 2 e⁻ del NADH y los transfiere a la Coenzima Q. Sitio de generación de ROS.'
      },
      {
        id: 'CII',
        name: 'Complejo II',
        fullName: 'Succinato deshidrogenasa',
        prostheticGroups: 'FAD + 3 centros Fe-S + Hemo b',
        protonsPumped: 0,
        reaction: 'Succinato + Q → Fumarato + QH₂',
        note: 'No atraviesa completamente la membrana interna, por lo que NO bombea protones (0 H⁺).'
      },
      {
        id: 'CoQ',
        name: 'Coenzima Q (Ubiquinona)',
        fullName: 'Benzoquinona con cadena isoprenoide hidrofóbica',
        prostheticGroups: 'Transportador móvil liposoluble',
        protonsPumped: 0,
        reaction: 'Q → QH• (semiquinona) → QH₂ (ubiquinol)',
        note: 'Difunde libremente en la bicapa lipídica. Recoge e⁻ de Complejos I y II y los entrega al Complejo III.'
      },
      {
        id: 'CIII',
        name: 'Complejo III',
        fullName: 'Citocromo c oxidorreductasa (bc₁)',
        prostheticGroups: 'Centro Fe-S (Rieske), Hemo bL, Hemo bH, Citocromo c₁',
        protonsPumped: 4,
        reaction: 'QH₂ + 2 Cyt c (ox) → Q + 2 Cyt c (red) + 2 H⁺',
        note: 'Opera mediante el ciclo Q. Bombea 4 H⁺ al espacio intermembranal. Puede generar radicales libres (O₂•⁻).'
      },
      {
        id: 'CytC',
        name: 'Citocromo c',
        fullName: 'Proteína periférica móvil con Hemo C',
        prostheticGroups: 'Grupo Hemo C (Fe²⁺ / Fe³⁺)',
        protonsPumped: 0,
        reaction: 'Transporta 1 e⁻ a la vez de CIII → CIV',
        note: 'Además de transportar e⁻, su liberación al citoplasma activa las caspasas 9 y 3 iniciando la apoptosis intrínseca.'
      },
      {
        id: 'CIV',
        name: 'Complejo IV',
        fullName: 'Citocromo c oxidasa',
        prostheticGroups: '2 iones Cu + Citocromo a y a₃ (Hemo A)',
        protonsPumped: 2,
        reaction: '2 Cyt c (red) + ½ O₂ + 2 H⁺ → 2 Cyt c (ox) + H₂O',
        note: 'Aceptor final de electrones es el O₂, reduciéndose a H₂O. Bombea 2 H⁺ por par de electrones.'
      },
      {
        id: 'CV',
        name: 'ATP Sintasa (Complejo V)',
        fullName: 'Motor molecular F₀F₁',
        prostheticGroups: 'F₀ (canal H⁺, anillo c) + F₁ (α₃β₃γδε, 3 sitios catalíticos)',
        protonsPumped: -3,
        reaction: 'ADP + Pi + H⁺(espacio intermembranal) → ATP + H₂O',
        note: 'Mecanismo rotatorio de Paul Boyer y John Walker: la subunidad γ gira 120° interconvirtiendo las subunidades β entre estados Abierta (O), Laxa (L) y Tensa (T).'
      }
    ],
    perturbations: [
      {
        id: 'none',
        name: 'Condición normal (Fisiológica)',
        category: 'normal',
        target: 'Ninguno',
        electronFlow: 'Activo (en cascada hasta O₂)',
        oxygenConsumption: 'Normal / Alto',
        protonGradient: 'Intacto (fuerza proto-motriz ΔpH + Δψ)',
        atpSynthesis: 'Activa (acoplada)',
        heatAndRos: 'Calor basal; ROS controladas',
        explanation: 'La teoría quimiosmótica de Peter Mitchell acopla el flujo exergónico de electrones con el bombeo de H⁺ y la síntesis endergónica de ATP.'
      },
      {
        id: 'rotenone',
        name: 'Rotenona / Amital',
        category: 'inhibitor_etc',
        target: 'Complejo I',
        electronFlow: 'Bloqueado desde NADH (FADH₂ vía CII aún puede entrar)',
        oxygenConsumption: 'Disminuido para NADH',
        protonGradient: 'Reducido',
        atpSynthesis: 'Disminuida desde NADH',
        heatAndRos: 'Acumulación de NADH reducido',
        explanation: 'Rotenona (insecticida) y Amital (barbitúrico) bloquean el paso de electrones del Complejo I a la Coenzima Q.'
      },
      {
        id: 'antimycin',
        name: 'Antimicina A',
        category: 'inhibitor_etc',
        target: 'Complejo III (Citocromo b → c₁)',
        electronFlow: 'Detenido en Complejo III (bloquea tanto NADH como FADH₂)',
        oxygenConsumption: 'Casi nulo',
        protonGradient: 'Cae progresivamente',
        atpSynthesis: 'Detenida',
        heatAndRos: 'Aumentan ROS en CoQ / CIII',
        explanation: 'Antibiótico que bloquea la transferencia de electrones del citocromo b al citocromo c₁ en el Complejo III.'
      },
      {
        id: 'cyanide',
        name: 'Cianuro (CN⁻) / CO / Azida (N₃⁻)',
        category: 'inhibitor_etc',
        target: 'Complejo IV (Citocromo oxidasa)',
        electronFlow: 'Totalmente detenido; todos los transportadores previos quedan reducidos',
        oxygenConsumption: 'Cero (O₂ no se reduce a H₂O)',
        protonGradient: 'Colapsa',
        atpSynthesis: 'Cero',
        heatAndRos: 'Hipoxia citotóxica fatal',
        explanation: 'Inhibidores potentes del Complejo IV (se unen al Fe/Cu de la citocromo oxidasa), impidiendo la reducción del O₂ a H₂O.'
      },
      {
        id: 'oligomycin',
        name: 'Oligomicina',
        category: 'inhibitor_atp',
        target: 'ATP Sintasa (Subunidad F₀)',
        electronFlow: 'Se detiene secundariamente por fuerza inversa',
        oxygenConsumption: 'Se detiene (a menos que haya un desacoplante)',
        protonGradient: 'Muy elevado (acumulación máxima de H⁺)',
        atpSynthesis: 'Bloqueada directamente',
        heatAndRos: 'Presión protónica inversa detiene la cadena',
        explanation: 'Bloquea el canal de protones F₀. Al no poder regresar los H⁺ a la matriz, el gradiente crece tanto que frena el bombeo y el flujo de electrones.'
      },
      {
        id: 'dnp',
        name: '2,4-Dinitrofenol (DNP/DNF) / Termogenina (UCP1)',
        category: 'uncoupler',
        target: 'Membrana interna (ionóforo H⁺ / canal UCP1)',
        electronFlow: 'Acelerado al máximo (sin freno)',
        oxygenConsumption: 'Muy aumentado',
        protonGradient: 'Disipado / Anulado (H⁺ regresan sin pasar por F₀)',
        atpSynthesis: 'Nula / Muy baja (desacoplada)',
        heatAndRos: 'Gran liberación de CALOR (fiebre / termogénesis)',
        explanation: 'Los desacoplantes permiten el regreso de H⁺ a la matriz saltándose la ATP sintasa. La energía libre se disipa como calor. UCP1 es natural en grasa parda e hibernación.'
      }
    ],
    energyBalance: [
      { stage: 'Glucólisis (Citosol)', input: 'Glucosa', output: '2 Piruvato', coenzymes: '2 NADH + 2 ATP', atpTotal: '6 (ó 4) + 2 = 8 (ó 6) ATP' },
      { stage: 'Descarboxilación del Piruvato', input: '2 Piruvato', output: '2 Acetil-CoA + 2 CO₂', coenzymes: '2 NADH', atpTotal: '6 ATP (vía CTE)' },
      { stage: 'Ciclo de Krebs (×2 vueltas)', input: '2 Acetil-CoA', output: '4 CO₂', coenzymes: '6 NADH + 2 FADH₂ + 2 GTP', atpTotal: '18 + 4 + 2 = 24 ATP' },
      { stage: 'Balance Global Teórico', input: 'Glucosa + 6 O₂', output: '6 CO₂ + 6 H₂O', coenzymes: '10 NADH + 2 FADH₂ + 4 ATP/GTP', atpTotal: '38 ATP (procariota) / 36–38 ATP (eucariota)' }
    ],
    mitochondriaParts: [
      { name: 'Membrana Externa', detail: 'Bicapa permeable a iones y metabolitos gracias a proteínas formadoras de poros llamadas porinas.' },
      { name: 'Espacio Intermembranal', detail: 'Alta concentración de protones (H⁺) bombeados por los complejos I, III y IV (pH más ácido).' },
      { name: 'Membrana Interna', detail: '80% proteínas, sin poros, altamente selectiva. Forma crestas mitocondriales; aloja Complejos I–IV (incluyendo succinato DH) y ATP sintasa.' },
      { name: 'Matriz Mitocondrial', detail: 'Contiene complejo piruvato DH, enzimas de Krebs (excepto succinato DH), β-oxidación, oxidación de aminoácidos, parte del ciclo de la urea y ribosomas.' }
    ]
  };

  const CARBS_DATA = {
    monosaccharides: [
      {
        id: 'glyceraldehyde',
        name: 'D-Gliceraldehído',
        type: 'Aldotriosa (3C)',
        chiralCenters: 1,
        isomersCount: 2,
        isD: true,
        isReducing: true,
        fischerOH: ['R'],
        functionQFB: 'Referencia para la serie D/L; intermediario clave en glucólisis (como fosfato).'
      },
      {
        id: 'dha',
        name: 'Dihidroxiacetona',
        type: 'Cetotriosa (3C)',
        chiralCenters: 0,
        isomersCount: 0,
        isD: null,
        isReducing: true,
        fischerOH: [],
        functionQFB: 'ÚNICO monosacárido sin carbonos quirales (ópticamente inactivo). Presente en glucólisis.'
      },
      {
        id: 'ribose',
        name: 'D-Ribosa',
        type: 'Aldopentosa (5C)',
        chiralCenters: 3,
        isomersCount: 8,
        isD: true,
        isReducing: true,
        fischerOH: ['R', 'R', 'R'],
        functionQFB: 'Sintetizada en vía de pentosas fosfato. Forma parte de ARN, ATP, GTP, NAD⁺, FAD, FMN y CoA.'
      },
      {
        id: 'glucose',
        name: 'D-Glucosa',
        type: 'Aldohexosa (6C)',
        chiralCenters: 4,
        isomersCount: 16,
        isD: true,
        isReducing: true,
        fischerOH: ['R', 'L', 'R', 'R'],
        functionQFB: 'Principal fuente de energía celular. En solución forma principalmente piranosa (α 38%, β 62% por mutarrotación).'
      },
      {
        id: 'mannose',
        name: 'D-Manosa',
        type: 'Aldohexosa (6C)',
        chiralCenters: 4,
        isomersCount: 16,
        isD: true,
        isReducing: true,
        fischerOH: ['L', 'L', 'R', 'R'],
        functionQFB: 'Epímero en C2 de la D-glucosa. Importante en reconocimiento celular (glicoproteínas).'
      },
      {
        id: 'galactose',
        name: 'D-Galactosa',
        type: 'Aldohexosa (6C)',
        chiralCenters: 4,
        isomersCount: 16,
        isD: true,
        isReducing: true,
        fischerOH: ['R', 'L', 'L', 'R'],
        functionQFB: 'Epímero en C4 de la D-glucosa. Presente en la lactosa (leche) y en agar-agar.'
      },
      {
        id: 'fructose',
        name: 'D-Fructosa',
        type: 'Cetohexosa (6C)',
        chiralCenters: 3,
        isomersCount: 8,
        isD: true,
        isReducing: true,
        fischerOH: ['L', 'R', 'R'],
        functionQFB: 'Azúcar de las frutas. Cicla como furanosa (31% β, 9% α) o piranosa (57% β) mediante enlace hemicetal.'
      }
    ],
    disaccharides: [
      {
        id: 'sucrose',
        name: 'Sacarosa',
        monomers: 'α-D-Glucosa + β-D-Fructosa',
        linkage: 'α(1→2)β O-glicosídico',
        reducing: false,
        enzyme: 'Sacarasa',
        note: 'Azúcar de mesa (caña). NO es reductor porque ambos carbonos anoméricos (C1 de Glc y C2 de Fru) están comprometidos en el enlace.'
      },
      {
        id: 'lactose',
        name: 'Lactosa',
        monomers: 'β-D-Galactosa + D-Glucosa',
        linkage: 'β(1→4) O-glicosídico',
        reducing: true,
        enzyme: 'Lactasa',
        note: 'Azúcar de la leche. ES reductor porque conserva libre el OH hemiacetálico del C1 anomérico de la glucosa.'
      },
      {
        id: 'maltose',
        name: 'Maltosa',
        monomers: 'α-D-Glucosa + D-Glucosa',
        linkage: 'α(1→4) O-glicosídico',
        reducing: true,
        enzyme: 'Maltasa',
        note: 'Azúcar de malta/cebada germinada. ES reductor (carbono anomérico libre en la segunda glucosa).'
      },
      {
        id: 'cellobiose',
        name: 'Celobiosa',
        monomers: 'β-D-Glucosa + D-Glucosa',
        linkage: 'β(1→4) O-glicosídico',
        reducing: true,
        enzyme: 'Celobiasa (no en humanos)',
        note: 'Producto de hidrólisis de la celulosa. ES reductor.'
      }
    ],
    polysaccharides: [
      {
        id: 'starch',
        name: 'Almidón',
        category: 'Homopolisacárido de reserva (vegetal)',
        structure: 'Amilosa (hélice α-1,4) + Amilopectina (α-1,4 con ramas α-1,6)',
        enzymeOrTest: 'Ptialina / Amilasa · Prueba de Lugol (violeta intenso, reversible al calentar)',
        note: 'Almacenado en amiloplastos de tubérculos y semillas.'
      },
      {
        id: 'glycogen',
        name: 'Glucógeno',
        category: 'Homopolisacárido de reserva (animal)',
        structure: 'Cadena α-1,4 muy ramificada con enlaces α-1,6 cada 8–12 residuos',
        enzymeOrTest: 'Glucógeno fosforilasa y sintasa · Tinción PAS',
        note: 'Hígado (10% peso húmedo) y músculo (2%). Ventaja osmótica: 0.01 μM vs 0.4 M de glucosa libre (evita lisis). Muchas puntas no reductoras aceleran síntesis y degradación.'
      },
      {
        id: 'cellulose',
        name: 'Celulosa',
        category: 'Homopolisacárido estructural (vegetal)',
        structure: 'Cadena lineal no ramificada de D-glucosa con enlaces β(1→4)',
        enzymeOrTest: 'Celulasa (ausente en humanos)',
        note: 'Forma microfibrillas en la pared celular vegetal.'
      },
      {
        id: 'chitin',
        name: 'Quitina',
        category: 'Homopolisacárido estructural',
        structure: 'Polímero lineal de N-acetil-D-glucosamina (GlcNAc) con enlaces β(1→4)',
        enzymeOrTest: 'No digerible por vertebrados',
        note: 'Exoesqueleto de crustáceos/artrópodos y pared celular de hongos.'
      },
      {
        id: 'peptidoglycan',
        name: 'Peptidoglicano',
        category: 'Heteropolisacárido estructural (bacterias)',
        structure: 'N-acetilglucosamina (GlcNAc) + Ác. N-acetilmurámico (NAM) unidos a péptido',
        enzymeOrTest: 'Lisozima (presente en lágrimas)',
        note: 'Pared celular bacteriana; evita que la bacteria se hinche y se lise.'
      },
      {
        id: 'dextrans_agar_gag',
        name: 'Dextranos, Agar-Agar y GAGs',
        category: 'Otros polisacáridos de interés QFB',
        structure: 'Dextranos: α(1→6) en placa dental · Agar: D-galactosa (Gelidium) · GAGs: GlcNAc + ác. glucurónico',
        enzymeOrTest: 'Tejido conjuntivo: condroitín sulfato, queratán sulfato, heparina, dermatán sulfato, hialuronato',
        note: 'El ácido hialurónico y GAGs dan estructura al cartílago, hueso y matriz extracelular.'
      }
    ],
    modifiedAndFunctions: [
      { name: 'Glucosamina y GlcNAc', role: 'Glucosamina en articulaciones; N-acetilglucosamina (GlcNAc) es monómero de quitina y peptidoglicano bacteriano.' },
      { name: 'N-Acetilgalactosamina (GalNAc)', role: 'Constituyente de glicoproteínas hormonales como FSH (foliculoestimulante) y LH (luteinizante).' },
      { name: 'Ácidos Siálicos (Neu-5-Ac)', role: 'Unidos a lípidos llamados gangliósidos en la membrana de las neuronas del Sistema Nervioso Central.' },
      { name: 'Ácido Ascórbico (Vitamina C) y Fucosa', role: 'Derivados de monosacáridos; la fucosa participa en reconocimiento en superficie celular.' },
      { name: 'Funciones Metabólicas Clave', role: 'Aportan 4 kcal/g; ahorran proteínas; evitan cetosis (acumulación de cuerpos cetónicos); generan NADPH antioxidante en vía de pentosas fosfato.' }
    ]
  };

  const CONFUSABLE_PAIRS = {
    'oligomycin_vs_dnp': {
      title: 'Trampa clásica QFB: Inhibidor de F₀ vs. Desacoplante',
      leftTitle: 'Oligomicina (Inhibidor de ATP sintasa)',
      leftPoints: [
        'Bloquea el canal de protones F₀.',
        'Acumula H⁺ al máximo en el espacio intermembranal.',
        'Detiene la síntesis de ATP Y frena secundariamente el flujo de e⁻ y el consumo de O₂.'
      ],
      rightTitle: '2,4-Dinitrofenol / Termogenina UCP1 (Desacoplante)',
      rightPoints: [
        'Abre una vía alternativa para que regresen los H⁺ sin pasar por F₀.',
        'Disipa el gradiente de protones.',
        'El flujo de e⁻ y consumo de O₂ se ACELERAN, pero NO se produce ATP: la energía se libera como CALOR.'
      ]
    },
    'complex2_vs_others': {
      title: 'Complejo II vs. Complejos I, III y IV',
      leftTitle: 'Complejo II (Succinato deshidrogenasa)',
      leftPoints: [
        'Única enzima del ciclo de Krebs en la membrana interna mitocondrial.',
        'Recibe e⁻ del FADH₂ (succinato → fumarato).',
        'Bombea 0 H⁺ (no atraviesa toda la membrana) → ~2 ATP por FADH₂.'
      ],
      rightTitle: 'Complejos I, III y IV',
      rightPoints: [
        'Son bombas protónicas transmembranales.',
        'Bombean 4 H⁺ (I), 4 H⁺ (III) y 2 H⁺ (IV) = 10 H⁺ desde NADH.',
        'Permiten mayor rendimiento (~3 ATP por NADH).'
      ]
    },
    'sucrose_vs_reducing': {
      title: 'Azúcar NO reductor vs. Azúcares reductores',
      leftTitle: 'Sacarosa (NO reductor)',
      leftPoints: [
        'α-D-Glucosa (C1) unida a β-D-Fructosa (C2).',
        'Ambos carbonos anoméricos están ocupados en el enlace.',
        'No tiene OH hemiacetálico libre → no reduce iones cúpricos.'
      ],
      rightTitle: 'Lactosa, Maltosa y Celobiosa (Reductores)',
      rightPoints: [
        'Enlace entre C1 de un azúcar y C4 del otro.',
        'El segundo monosacárido conserva su C1 anomérico libre.',
        'Sí reducen iones cúpricos.'
      ]
    },
    'starch_glycogen_vs_cellulose': {
      title: 'Enlaces α(1→4) vs. β(1→4) en Polisacáridos',
      leftTitle: 'Almidón y Glucógeno: α(1→4) + ramas α(1→6)',
      leftPoints: [
        'Función de reserva energética (vegetal / animal).',
        'Digeribles por amilasas humanas.',
        'Glucógeno tiene ramas α(1→6) cada 8–12 glucosas.'
      ],
      rightTitle: 'Celulosa y Quitina: β(1→4) lineales',
      rightPoints: [
        'Función estructural (pared vegetal / exoesqueleto).',
        'No digeribles por humanos (sin celulasa).',
        'Cadenas rectas empaquetadas por puentes de H.'
      ]
    }
  };

  const BIOCHEM_CARDS = [
    // ─── CICLO DE KREBS ───
    {
      id: 'krebs-1',
      topic: 'krebs',
      subtopic: 'krebs-steps',
      question: '¿Qué enzima del ciclo de Krebs es la ÚNICA que se encuentra anclada en la membrana interna mitocondrial en lugar de la matriz?',
      options: ['Citrato sintasa', 'Isocitrato deshidrogenasa', 'Succinato deshidrogenasa', 'Malato deshidrogenasa'],
      correctIndex: 2,
      hints: ['También forma parte directa de la cadena respiratoria.', 'Cataliza la oxidación de succinato a fumarato usando FAD.'],
      explanation: 'La succinato deshidrogenasa (Complejo II) está embebida en la membrana interna mitocondrial; todas las demás enzimas del ciclo de Krebs están en la matriz.',
      confusableWith: 'complex2_vs_others'
    },
    {
      id: 'krebs-2',
      topic: 'krebs',
      subtopic: 'krebs-yield',
      question: 'Por cada vuelta del ciclo de Krebs (1 molécula de Acetil-CoA), ¿qué coenzimas reducidas y nucleótidos de alta energía se obtienen?',
      options: ['2 NADH, 2 FADH₂, 1 GTP', '3 NADH, 1 FADH₂, 1 GTP', '3 NADH, 2 FADH₂, 2 ATP', '1 NADH, 1 FADH₂, 2 GTP'],
      correctIndex: 1,
      hints: ['Cuenta las deshidrogenasas dependientes de NAD⁺: isocitrato, α-cetoglutarato y malato.', 'Además hay 1 FADH₂ en succinato DH y 1 GTP en succinil-CoA sintetasa.'],
      explanation: 'Cada Acetil-CoA produce 3 NADH, 1 FADH₂, 1 GTP y 2 CO₂. Como una glucosa genera 2 Acetil-CoA, el rendimiento por glucosa es el doble (6 NADH, 2 FADH₂, 2 GTP).'
    },
    {
      id: 'krebs-3',
      topic: 'krebs',
      subtopic: 'krebs-steps',
      question: '¿En qué paso del ciclo de Krebs ocurre una fosforilación a nivel de sustrato (síntesis directa de GTP)?',
      options: ['Citrato → Isocitrato', 'α-Cetoglutarato → Succinil-CoA', 'Succinil-CoA → Succinato', 'Fumarato → L-Malato'],
      correctIndex: 2,
      hints: ['Requiere romper un enlace tioéster rico en energía.', 'La enzima es la succinil-CoA sintetasa.'],
      explanation: 'La conversión de succinil-CoA a succinato acopla la hidrólisis del enlace tioéster con la síntesis de GTP (equivalente a ATP) a partir de GDP + Pi.'
    },
    {
      id: 'krebs-4',
      topic: 'krebs',
      subtopic: 'krebs-steps',
      question: '¿Cuáles son las dos reacciones del ciclo de Krebs donde se libera CO₂ (descarboxilación oxidativa)?',
      options: [
        'Citrato → Isocitrato y Malato → Oxaloacetato',
        'Isocitrato → α-Cetoglutarato y α-Cetoglutarato → Succinil-CoA',
        'Succinato → Fumarato y Fumarato → Malato',
        'Oxaloacetato → Citrato y Succinil-CoA → Succinato'
      ],
      correctIndex: 1,
      hints: ['Observa dónde disminuye el número de carbonos: de 6C a 5C y de 5C a 4C.', 'Ambas reacciones producen NADH + H⁺.'],
      explanation: 'Isocitrato (6C) pierde 1 CO₂ para dar α-cetoglutarato (5C), y éste pierde otro CO₂ para dar succinil-CoA (4C).'
    },
    {
      id: 'krebs-5',
      topic: 'krebs',
      subtopic: 'krebs-redox',
      question: 'En las reacciones redox del metabolismo, ¿de qué vitamina derivan el NAD⁺ y el FAD/FMN respectivamente?',
      options: [
        'Tiamina (B1) y Ácido ascórbico (C)',
        'Niacina (nicotinamida) y Riboflavina (B2)',
        'Piridoxina (B6) y Cobalamina (B12)',
        'Biotina y Ácido fólico'
      ],
      correctIndex: 1,
      hints: ['NAD⁺ contiene el anillo de nicotinamida.', 'FAD y FMN son nucleótidos de flavina.'],
      explanation: 'El NAD⁺ deriva de la niacina (asociado reversiblemente a deshidrogenasas) y FAD/FMN derivan de la riboflavina (unidos covalentemente a flavoproteínas).'
    },
    {
      id: 'krebs-6',
      topic: 'krebs',
      subtopic: 'krebs-steps',
      question: '¿Qué intermediario se forma transitoriamente durante la isomerización del citrato a (2R,3S)-isocitrato por la aconitasa?',
      options: ['Oxalsuccinato', 'cis-Aconitato', 'Fumarato', 'Piruvato'],
      correctIndex: 1,
      hints: ['Lleva el nombre de la enzima aconitasa.', 'Se forma por deshidratación temporal antes de rehidratar.'],
      explanation: 'La aconitasa deshidrata el citrato a [cis-aconitato] y lo rehidrata en posición vecina para obtener isocitrato.'
    },

    // ─── CADENA DE TRANSPORTE DE ELECTRONES Y FOSFORILACIÓN OXIDATIVA ───
    {
      id: 'etc-1',
      topic: 'etc',
      subtopic: 'etc-complexes',
      question: 'Por cada par de electrones transferidos desde el NADH hasta el O₂, ¿cuántos protones (H⁺) bombean los complejos I, II, III y IV respectivamente?',
      options: ['4, 2, 4, 2', '4, 0, 4, 2', '2, 0, 4, 4', '4, 4, 2, 0'],
      correctIndex: 1,
      hints: ['El Complejo II no atraviesa toda la membrana interna.', 'En total el NADH bombea 10 H⁺ y el FADH₂ bombea 6 H⁺.'],
      explanation: 'Complejo I bombea 4 H⁺, Complejo II bombea 0 H⁺, Complejo III bombea 4 H⁺ y Complejo IV bombea 2 H⁺.',
      confusableWith: 'complex2_vs_others'
    },
    {
      id: 'etc-2',
      topic: 'etc',
      subtopic: 'etc-inhibitors',
      question: '¿Cuál es el efecto metabólico de la Oligomicina sobre la mitocondria?',
      options: [
        'Disipa el gradiente de H⁺ y acelera el consumo de O₂ generando calor',
        'Bloquea el canal F₀ de la ATP sintasa, acumula H⁺ y detiene secundariamente el transporte de electrones',
        'Inhibe únicamente al Complejo II sin afectar al Complejo I',
        'Oxida al citocromo c para activar la apoptosis'
      ],
      correctIndex: 1,
      hints: ['Es un inhibidor de la fosforilación, NO un desacoplante.', 'Bloquea la subunidad F₀ impidiendo el regreso de protones.'],
      explanation: 'La oligomicina bloquea F₀; al acumularse H⁺ en el espacio intermembranal se genera una fuerza inversa que frena también el transporte de electrones.',
      confusableWith: 'oligomycin_vs_dnp'
    },
    {
      id: 'etc-3',
      topic: 'etc',
      subtopic: 'etc-inhibitors',
      question: '¿Cómo actúan los desacoplantes como el 2,4-dinitrofenol (DNP) o la termogenina (UCP1) de la grasa parda?',
      options: [
        'Bloquean al Complejo IV impidiendo la reducción del O₂',
        'Anulan el gradiente de H⁺ permitiendo el flujo de e⁻ sin síntesis de ATP, liberando calor',
        'Inhiben a la succinato deshidrogenasa en el ciclo de Krebs',
        'Aumentan la síntesis de ATP bloqueando la salida de agua'
      ],
      correctIndex: 1,
      hints: ['El transporte de electrones NO se inhibe; de hecho se acelera.', 'Explican la termogénesis en animales que hibernan.'],
      explanation: 'Los desacoplantes transportan H⁺ de regreso a la matriz sin pasar por la ATP sintasa; el gradiente desaparece, no hay ATP y la energía se disipa como calor.',
      confusableWith: 'oligomycin_vs_dnp'
    },
    {
      id: 'etc-4',
      topic: 'etc',
      subtopic: 'etc-inhibitors',
      question: '¿Qué complejos de la cadena respiratoria son inhibidos por (1) Rotenona/Amital, (2) Antimicina A y (3) Cianuro/CO/Azida, en ese orden?',
      options: [
        'Complejo I, Complejo III, Complejo IV',
        'Complejo II, Complejo III, Complejo IV',
        'Complejo I, Complejo II, ATP sintasa',
        'Complejo III, Complejo IV, Complejo I'
      ],
      correctIndex: 0,
      hints: ['El cianuro y el CO bloquean el paso final hacia el oxígeno.', 'Rotenona impide el paso de NADH a CoQ.'],
      explanation: 'Rotenona y Amital inhiben el Complejo I; Antimicina A inhibe el Complejo III (cyt b → c₁); Cianuro, CO y Azida inhiben el Complejo IV.'
    },
    {
      id: 'etc-5',
      topic: 'etc',
      subtopic: 'etc-atp-synthase',
      question: 'En el mecanismo rotatorio de la ATP sintasa (Boyer y Walker), ¿qué ocurre en la conformación Tensa (T) de la subunidad β?',
      options: [
        'Tiene nula afinidad y libera el ATP recién formado',
        'Retiene débilmente ADP + Pi',
        'Tiene alta afinidad y cataliza la síntesis del ATP',
        'Bombea protones desde la matriz hacia el espacio intermembranal'
      ],
      correctIndex: 2,
      hints: ['Los tres estados son Abierta (O), Laxa (L) y Tensa (T).', 'La rotación de 120° de la subunidad γ interconvierte las tres formas β.'],
      explanation: 'Abierta (O): nula afinidad (une/libera); Laxa (L): retiene ADP + Pi; Tensa (T): alta afinidad, sintetiza el ATP.'
    },
    {
      id: 'etc-6',
      topic: 'etc',
      subtopic: 'etc-complexes',
      question: 'Además de transportar electrones del Complejo III al IV, ¿en qué proceso celular participa el Citocromo c al salir de la mitocondria?',
      options: [
        'Glucogénesis hepática',
        'Apoptosis intrínseca (activación de caspasas 9 y 3)',
        'Síntesis de ácidos siálicos',
        'Beta-oxidación peroxisomal'
      ],
      correctIndex: 1,
      hints: ['Es regulado por proteínas de la familia Bcl-2 / Bcl-XL.', 'Activa la cascada de caspasas.'],
      explanation: 'Cuando se libera al citoplasma, el citocromo c se une a factores que activan la caspasa-9 y caspasa-3, desencadenando la apoptosis intrínseca.'
    },
    {
      id: 'etc-7',
      topic: 'etc',
      subtopic: 'etc-complexes',
      question: '¿Qué propiedad distingue a la Coenzima Q (Ubiquinona) del resto de los complejos de la cadena respiratoria?',
      options: [
        'Contiene un grupo hemo con cobre',
        'No es una proteína, sino una benzoquinona hidrofóbica móvil en la bicapa lipídica',
        'Está en el espacio intermembranal unida al ADN mitocondrial',
        'Bombea 4 protones directamente al espacio intermembranal'
      ],
      correctIndex: 1,
      hints: ['Posee una larga cadena lateral isoprenoide.', 'Conecta los complejos I y II con el complejo III.'],
      explanation: 'A diferencia de los complejos I–IV (proteicos), la CoQ es una molécula pequeña e hidrofóbica que difunde libremente en la membrana interna.'
    },
    {
      id: 'etc-8',
      topic: 'etc',
      subtopic: 'etc-yield',
      question: 'Según el balance teórico completo de oxidación de 1 molécula de glucosa (Glucólisis + PDH + Krebs + CTE), ¿cuántos ATP totales se obtienen?',
      options: ['12 ATP', '24 ATP', '36 a 38 ATP', '48 ATP'],
      correctIndex: 2,
      hints: ['Incluye 2 ATP de glucólisis, 2 GTP de Krebs y el aporte de 10 NADH + 2 FADH₂.', '38 ATP en procariotas y 36–38 ATP en eucariotas.'],
      explanation: 'El balance global teórico de la respiración aerobia rinde 38 ATP en procariotas y 36/38 ATP en eucariotas.'
    },

    // ─── CARBOHIDRATOS ───
    {
      id: 'carbs-1',
      topic: 'carbs',
      subtopic: 'carbs-stereo',
      question: '¿Cuál es el ÚNICO monosacárido que NO presenta carbonos quirales ni isomería óptica?',
      options: ['D-Gliceraldehído', 'Dihidroxiacetona', 'D-Ribulosa', 'D-Eritrosa'],
      correctIndex: 1,
      hints: ['Es una cetotriosa simétrica (CH₂OH–CO–CH₂OH).', 'Su carbono 2 es un carbonilo y C1 y C3 tienen dos hidrógenos.'],
      explanation: 'La dihidroxiacetona carece de carbonos asimétricos, por lo que no tiene actividad óptica ni enantiómeros D/L.'
    },
    {
      id: 'carbs-2',
      topic: 'carbs',
      subtopic: 'carbs-stereo',
      question: 'Para clasificar un monosacárido como isómero D o L en proyección de Fischer, ¿qué átomo de carbono se observa?',
      options: [
        'El carbono 1 (grupo carbonilo)',
        'El carbono 2 siempre',
        'El penúltimo átomo de carbono (el carbono quiral más alejado del carbonilo)',
        'El último carbono (CH₂OH)'
      ],
      correctIndex: 2,
      hints: ['Si el –OH está a la derecha es D; si está a la izquierda es L.', 'En la D-glucosa (6C) corresponde al carbono 5.'],
      explanation: 'La serie D o L se determina por la orientación del –OH en el penúltimo carbono (C5 en hexosas). Los isómeros D son los utilizados biológicamente.'
    },
    {
      id: 'carbs-3',
      topic: 'carbs',
      subtopic: 'carbs-stereo',
      question: 'Aplicando la regla de Van’t Hoff (2ⁿ) a una aldohexosa como la glucosa (que posee 4 centros quirales), ¿cuántos estereoisómeros tiene?',
      options: ['4', '8', '16', '32'],
      correctIndex: 2,
      hints: ['Calcula 2 elevado a la 4.', '8 pertenecen a la serie D y 8 a la serie L.'],
      explanation: 'Con n = 4 centros quirales, 2⁴ = 16 estereoisómeros posibles (8 D-aldohexosas y 8 L-aldohexosas).'
    },
    {
      id: 'carbs-4',
      topic: 'carbs',
      subtopic: 'carbs-stereo',
      question: '¿Cómo se llaman dos azúcares que difieren únicamente en la configuración alrededor de un solo átomo de carbono quiral (como D-glucosa y D-manosa en C2)?',
      options: ['Anómeros', 'Epímeros', 'Enantiómeros', 'Polisacáridos'],
      correctIndex: 1,
      hints: ['No confundir con anómeros, que difieren específicamente en el carbono anomérico al ciclarse.', 'D-glucosa y D-galactosa también lo son en C4.'],
      explanation: 'Los epímeros difieren en la configuración de un único carbono asimétrico (D-glucosa y D-manosa son epímeros en C2).'
    },
    {
      id: 'carbs-5',
      topic: 'carbs',
      subtopic: 'carbs-cyclic',
      question: '¿Qué es la mutarrotación en los monosacáridos en disolución acuosa?',
      options: [
        'La conversión irreversible de una aldosa en una cetosa',
        'La interconversión en equilibrio entre las formas α y β (piranosa y furanosa)',
        'La hidrólisis ácida de un disacárido',
        'La pérdida del grupo OH en el carbono 2'
      ],
      correctIndex: 1,
      hints: ['Pasa por la forma abierta de cadena lineal.', 'En D-glucosa el equilibrio es ~38% α-piranosa y ~62% β-piranosa.'],
      explanation: 'Al disolverse en agua, los anómeros α y β se interconvierten fácilmente a través de la forma abierta hasta alcanzar un equilibrio.'
    },
    {
      id: 'carbs-6',
      topic: 'carbs',
      subtopic: 'carbs-disaccharides',
      question: '¿Por qué la SACAROSA (azúcar de mesa) NO es un azúcar reductor, a diferencia de la lactosa y la maltosa?',
      options: [
        'Porque tiene peso molecular demasiado alto',
        'Porque sus enlaces son β(1→4)',
        'Porque ambos carbonos anoméricos (C1 de α-glucosa y C2 de β-fructosa) participan en el enlace O-glicosídico y no queda OH hemiacetálico libre',
        'Porque carece de átomos de oxígeno en el anillo'
      ],
      correctIndex: 2,
      hints: ['Un azúcar es reductor si conserva un OH hemiacetálico libre capaz de abrirse.', 'En sacarosa el enlace es α(1→2)β.'],
      explanation: 'La sacarosa une los dos carbonos anoméricos entre sí; al no tener extremo hemiacetálico libre, no reduce a los iones cúpricos.',
      confusableWith: 'sucrose_vs_reducing'
    },
    {
      id: 'carbs-7',
      topic: 'carbs',
      subtopic: 'carbs-disaccharides',
      question: '¿Qué monosacáridos y tipo de enlace conforman la LACTOSA?',
      options: [
        'α-D-Glucosa + β-D-Fructosa, enlace α(1→2)',
        'β-D-Galactosa + D-Glucosa, enlace β(1→4)',
        'Dos α-D-Glucosas, enlace α(1→4)',
        'Dos β-D-Glucosas, enlace β(1→4)'
      ],
      correctIndex: 1,
      hints: ['Es el azúcar de la leche y es digerida por la lactasa.', 'Conserva libre el carbono anomérico de la glucosa (azúcar reductor).'],
      explanation: 'La lactosa está formada por β-D-galactosa y D-glucosa unidas por enlace β(1→4) O-glicosídico.',
      confusableWith: 'sucrose_vs_reducing'
    },
    {
      id: 'carbs-8',
      topic: 'carbs',
      subtopic: 'carbs-polysaccharides',
      question: '¿Por qué es fisiológicamente vital que las células almacenen glucosa como GLUCÓGENO altamente ramificado en lugar de glucosa libre?',
      options: [
        'Porque la glucosa libre a 0.4 M elevaría peligrosamente la osmolaridad provocando entrada de agua y ruptura celular, y las ramificaciones crean muchos extremos no reductores para síntesis/degradación rápida',
        'Porque el glucógeno tiene enlaces β(1→4) que aportan rigidez a la membrana',
        'Porque el glucógeno es soluble en lípidos de membrana',
        'Porque contiene nitrógeno para sintetizar proteínas'
      ],
      correctIndex: 0,
      hints: ['Compara 0.4 M de glucosa libre contra 0.01 μM de glucógeno.', 'Las enzimas glucógeno fosforilasa y sintasa actúan en los extremos no reductores.'],
      explanation: 'El glucógeno es insoluble y reduce drásticamente la osmolaridad; además, sus ramas α(1→6) cada 8–12 residuos multiplican los extremos no reductores.',
      confusableWith: 'starch_glycogen_vs_cellulose'
    },
    {
      id: 'carbs-9',
      topic: 'carbs',
      subtopic: 'carbs-polysaccharides',
      question: 'En la prueba de Lugol para identificar ALMIDÓN, ¿qué ocurre al calentar la disolución violeta intenso y luego enfriarla?',
      options: [
        'Se vuelve irreversiblemente roja por hidrólisis',
        'El color desaparece al calentar (el yodo sale de la hélice de amilosa) y reaparece violeta al enfriar',
        'Precipita un sólido verde insoluble',
        'No cambia de color con la temperatura'
      ],
      correctIndex: 1,
      hints: ['Los átomos de yodo se alojan dentro de la hélice α(1→4) de la amilosa.', 'Es una interacción física reversible dependiente de la estructura helicoidal.'],
      explanation: 'Al calentar se desarma la interacción hélice-yodo y la solución queda transparente; al enfriar, el yodo vuelve a entrar a las espiras de amilosa.'
    },
    {
      id: 'carbs-10',
      topic: 'carbs',
      subtopic: 'carbs-polysaccharides',
      question: '¿Qué polisacárido forma la pared celular bacteriana y qué enzima presente en las lágrimas lo degrada?',
      options: [
        'Quitina — Celulasa',
        'Peptidoglicano (GlcNAc + NAM + péptido) — Lisozima',
        'Dextrano — Amilasa',
        'Ácido hialurónico — Maltasa'
      ],
      correctIndex: 1,
      hints: ['Evita que la bacteria se hinche y se lise.', 'Su enzima degradadora es una defensa natural en secreciones como las lágrimas.'],
      explanation: 'El peptidoglicano es un heteropolímero de N-acetilglucosamina y ácido N-acetilmurámico unido a péptidos; la lisozima rompe sus enlaces glicosídicos.'
    },
    {
      id: 'carbs-11',
      topic: 'carbs',
      subtopic: 'carbs-derivatives',
      question: '¿En qué se diferencian químicamente la β-D-ribosa (ARN) y la β-D-desoxirribosa (ADN)?',
      options: [
        'La desoxirribosa es una hexosa y la ribosa una pentosa',
        'A la desoxirribosa le falta el grupo –OH en el carbono 2 (tiene –H en su lugar)',
        'La desoxirribosa tiene un grupo amino en C2',
        'La ribosa es de la serie L y la desoxirribosa de la serie D'
      ],
      correctIndex: 1,
      hints: ['El prefijo "desoxi-" indica pérdida de un oxígeno.', 'Observa el carbono 2 del anillo de furanosa.'],
      explanation: 'La desoxirribosa deriva de la ribosa por pérdida del grupo hidroxilo (–OH) en el carbono 2, quedando solo un hidrógeno (–H).'
    },
    {
      id: 'carbs-12',
      topic: 'carbs',
      subtopic: 'carbs-derivatives',
      question: '¿Qué monosacáridos modificados se unen a lípidos formando gangliósidos en las membranas de las neuronas del SNC?',
      options: ['Glucosamina', 'Ácidos siálicos (ej. Neu-5-Ac)', 'Fucosa', 'Dihidroxiacetona'],
      correctIndex: 1,
      hints: ['Tienen 9 carbonos e incluyen al ácido N-acetilneuramínico.', 'Son esenciales en la superficie neuronal.'],
      explanation: 'Los ácidos siálicos (como el ácido N-acetilneuramínico, Neu-5-Ac) forman parte de los gangliósidos en las neuronas del SNC.'
    },
    {
      id: 'carbs-13',
      topic: 'carbs',
      subtopic: 'carbs-functions',
      question: '¿Qué ocurre metabólicamente cuando la ingestión de carbohidratos es deficiente?',
      options: [
        'Las grasas se metabolizan anormalmente acumulándose como cuerpos cetónicos (cetosis) y se sacrifican proteínas',
        'Se acelera la síntesis de glucógeno hepático',
        'Aumenta la producción de celulosa endógena',
        'Se bloquea la vía de las pentosas fosfato aumentando el ATP'
      ],
      correctIndex: 0,
      hints: ['Los carbohidratos tienen función de ahorro de proteínas y regulación del metabolismo lipídico.', 'La acumulación de cuerpos cetónicos produce cetosis.'],
      explanation: 'Sin suficientes carbohidratos, el organismo desvía proteínas a fines energéticos y metaboliza grasas en exceso generando cuerpos cetónicos (cetosis).'
    },
    {
      id: 'etc-9',
      topic: 'etc',
      subtopic: 'etc-mitochondria',
      question: '¿Por qué la membrana externa mitocondrial es permeable a iones y metabolitos mientras que la interna es altamente impermeable?',
      options: [
        'La externa contiene porinas (proteínas formadoras de poros) y la interna tiene 80% proteínas sin poros',
        'La externa está hecha de celulosa y la interna de peptidoglicano',
        'La interna tiene poros gigantes para dejar pasar protones libremente',
        'La externa contiene la ATP sintasa'
      ],
      correctIndex: 0,
      hints: ['La impermeabilidad de la membrana interna a los H⁺ es esencial para la hipótesis quimiosmótica.', 'Las proteínas de poro en la membrana externa tienen nombre específico.'],
      explanation: 'La membrana externa posee porinas; la membrana interna carece de poros (80% proteínas) para mantener el gradiente electroquímico de H⁺.'
    },
    {
      id: 'etc-10',
      topic: 'etc',
      subtopic: 'etc-complexes',
      question: '¿En qué puntos de la cadena respiratoria se pueden generar especies reactivas de oxígeno (ROS / radicales libres)?',
      options: [
        'En la ATP sintasa exclusivamente',
        'En el paso del Complejo I a la CoQ y desde QH₂ al Complejo III',
        'En la membrana externa por las porinas',
        'En la transformación de fumarato a malato'
      ],
      correctIndex: 1,
      hints: ['Involucra a la Coenzima Q (semiquinona) interactuando con Complejo I y Complejo III.', 'Puede dañar enzimas de la matriz como aconitasa y α-KGDH.'],
      explanation: 'Durante el transporte de electrones se forman radicales libres (O₂•⁻) principalmente en el paso del Complejo I a la CoQ y de QH₂ al Complejo III.'
    }
  ];

  const api = {
    KREBS_CYCLE,
    KREBS_METABOLITES,
    KREBS_ARCS,
    KREBS_TRANSITIONS,
    ETC_DATA,
    CARBS_DATA,
    CONFUSABLE_PAIRS,
    BIOCHEM_CARDS
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  root.BIOCHEM_DATA = api;
})(typeof window !== 'undefined' ? window : globalThis);
