/* ============================================
   data/library-extra.js
   Entradas adicionales de la biblioteca (visibles en
   los perfiles Estudiante y Profesional). Mismo formato
   que data/library-data.js. Se usa type "manual" para
   que aparezcan en el filtro "Manual" sin tocar la vista.

   Fuente del esquema de vacunación: NTS N° 246-MINSA/
   DGIESP-2026 (RM 561-2026/MINSA), sección 6.2 y 6.3.4.
   ============================================ */

const NTS = 'NTS N° 246-MINSA/DGIESP-2026';

export const EXTRA = [
  /* ---------------- Inmunizaciones ---------------- */
  {
    id: 'manual-esquema-inmunizaciones-2026',
    type: 'manual',
    code: 'Inmunizaciones · Norma vigente',
    title: 'Esquema Nacional de Inmunizaciones 2026: qué cambió',
    tags: ['vacunas', 'vacunación', 'inmunizaciones', 'esquema', 'minsa', 'nts 246', 'hexavalente', 'calendario', 'norma'],
    meta: [
      ['Norma vigente', NTS],
      ['Aprobada por', 'RM N° 561-2026/MINSA (13 de junio de 2026)'],
      ['Reemplaza a', 'NTS N° 196-MINSA/DGIESP-2022 y sus modificatorias'],
    ],
    sections: [
      {
        h: 'Qué cambió',
        p: 'La NTS 246-2026 establece el nuevo Esquema Nacional de Inmunizaciones, de aplicación obligatoria a lo largo de todo el curso de vida. Reemplaza el esquema de 2022 y deja sin efecto las RM 884-2022, 099-2023, 218-2024, 474-2025, 709-2025 y 403-2026.',
      },
      {
        h: 'Vacuna hexavalente',
        p: 'Se incorpora la hexavalente (DPT-HvB-Hib-IPV): reemplaza a la pentavalente más la IPV. Su aplicación está supeditada al agotamiento de los stocks de pentavalente e IPV en el almacén nacional, regional y local. Mientras tanto se usa pentavalente + IPV.',
      },
      {
        h: 'Otras vacunas descritas en la norma',
        p: 'Neumococo conjugado PCV20, VPH nonavalente, anticuerpo monoclonal contra el virus respiratorio sincitial (VRS) en el recién nacido, y vacuna VRS en gestantes de 32 a 36 semanas.',
      },
      {
        h: 'Cómo usar estas fichas',
        p: 'El esquema está dividido por etapa de vida: gestantes y niñez, adolescentes y adultos, y personal de salud. Antes de vacunar verifica siempre el carné y confirma el esquema vigente del establecimiento.',
      },
      {
        h: 'Base legal',
        p: 'Ley N° 28010, Ley General de Vacunas: la vacunación es obligatoria para la salud pública nacional y el MINSA establece el calendario y vigila su cumplimiento.',
      },
    ],
  },
  {
    id: 'manual-esquema-gestante-nino',
    type: 'manual',
    code: 'Inmunizaciones · Gestantes y niñez (0 a 11 años)',
    title: 'Esquema de vacunación: gestantes, recién nacido y niñez',
    tags: ['vacunas', 'esquema', 'gestante', 'embarazo', 'recién nacido', 'niño', 'bcg', 'hvb', 'penta', 'hexavalente', 'ipv', 'rotavirus', 'neumococo', 'spr', 'influenza', 'varicela', 'dpt', 'apo', 'vph', 'tdap'],
    meta: [
      ['Fuente', `${NTS}, sección 6.2.1 y 6.2.2`],
      ['Aviso', 'Referencia de estudio; verifica con el carné y la norma'],
    ],
    sections: [
      {
        h: 'Gestante',
        p: 'Tdap: 1 dosis en cada gestación, de las 20 a las 36 semanas. VRS: 1 dosis en cada gestación, de las 32 a las 36 semanas. Influenza adulta: 1 dosis anual, en cualquier edad gestacional. Hepatitis B (si no está vacunada o tiene esquema incompleto): 1.ª dosis al contacto, 2.ª al mes y 3.ª al mes de la segunda; se completa aun después del parto.',
      },
      {
        h: 'Gestante sin esquema primario de dT',
        p: '1 dosis de Tdap y 2 de dT, según la edad gestacional en que inicie: 1.ª dosis (Tdap) desde las 20 semanas, 2.ª a los 2 meses de la primera y 3.ª a los 4 meses de la segunda. Con vacunación incompleta se prioriza Tdap entre las 20 y 36 semanas. Intervalo mínimo: 4 semanas. Una vez iniciado, se completa aun después del parto.',
      },
      {
        h: 'Recién nacido',
        p: 'BCG: dosis única. Hepatitis B (HvB): dosis única. Anticuerpo monoclonal contra VRS: dosis única en la etapa neonatal.',
      },
      {
        h: '2 meses',
        p: '1.ª dosis de: pentavalente (o hexavalente), antipolio inactivada IPV, rotavirus y neumococo.',
      },
      {
        h: '4 meses',
        p: '2.ª dosis de: pentavalente (o hexavalente), IPV, rotavirus y neumococo.',
      },
      {
        h: '6 meses',
        p: '3.ª dosis de pentavalente (o hexavalente) y de IPV. Influenza pediátrica, 1.ª dosis.',
      },
      {
        h: '1 a 6 meses',
        p: 'Anticuerpo monoclonal contra VRS, dosis única, si no lo recibió en la etapa neonatal o se considera de alto riesgo.',
      },
      {
        h: '7 meses',
        p: 'Influenza pediátrica, 2.ª dosis.',
      },
      {
        h: '12 meses',
        p: 'SPR (sarampión, paperas, rubéola), 1.ª dosis. Neumococo, 3.ª dosis. Varicela, 1.ª dosis. Influenza pediátrica, dosis única.',
      },
      {
        h: '15 meses',
        p: 'Antiamarílica (AMA), dosis única. Hepatitis A, dosis única.',
      },
      {
        h: '18 meses',
        p: '1.er refuerzo de DPT con IPV (o hexavalente). SPR, 2.ª dosis.',
      },
      {
        h: '2 y 3 años',
        p: '2 años: influenza pediátrica, dosis única; varicela, 2.ª dosis (se incorporará progresivamente). 3 años: influenza adulto, dosis única.',
      },
      {
        h: '4 años',
        p: 'Influenza adulto, dosis única. DPT, 2.º refuerzo. Antipolio oral (APO), 2.º refuerzo.',
      },
      {
        h: '5 a 11 años',
        p: 'SR/SPR, dosis única según cumplimiento del esquema primario (sin dosis o esquema incompleto) en zonas de brote. De 9 a 11 años: VPH, dosis única.',
      },
      {
        h: 'Notas de la norma',
        p: 'La hexavalente se aplica al agotarse los stocks de pentavalente e IPV. Considerar la IPV cuando el niño recibe pentavalente. La segunda dosis de varicela se incorpora de forma progresiva.',
      },
    ],
  },
  {
    id: 'manual-esquema-adolescente-adulto',
    type: 'manual',
    code: 'Inmunizaciones · Adolescentes, adultos y adulto mayor',
    title: 'Esquema de vacunación: adolescentes, adultos y adulto mayor',
    tags: ['vacunas', 'esquema', 'adolescente', 'adulto', 'adulto mayor', 'dt', 'tdap', 'hepatitis b', 'amarilica', 'spr', 'influenza', 'neumococo', 'vph'],
    meta: [
      ['Fuente', `${NTS}, sección 6.2.3 a 6.2.6`],
      ['Aviso', 'Referencia de estudio; verifica con el carné y la norma'],
    ],
    sections: [
      {
        h: '12 a 17 años',
        p: 'Influenza adulto: dosis única cada año. dT adulto: 3 dosis según esquema primario. HvB: 3 dosis según esquema primario. AMA: dosis única según esquema primario. SR/SPR: dosis única según cumplimiento del esquema primario, en zonas de brote. VPH: dosis única según esquema primario. De 14 a 17 años, Tdap: dosis única en zonas de brote de tos ferina y en gestantes.',
      },
      {
        h: '18 a 29 años (joven)',
        p: 'A los 18 años, VPH: dosis única según esquema primario. De 18 a 29 años: influenza adulto cada año; dT adulto 3 dosis; HvB 3 dosis; AMA dosis única; Tdap dosis única (zonas de brote de tos ferina y gestantes); SR/SPR dosis única en zonas de brote.',
      },
      {
        h: '30 a 59 años (adulto)',
        p: 'Influenza adulto: dosis única cada año. dT adulto: 3 dosis. HvB: 3 dosis. AMA: dosis única. Tdap: dosis única (zonas de brote de tos ferina y gestantes). SR/SPR: dosis única según cumplimiento del esquema primario, en zonas de brote.',
      },
      {
        h: '60 años a más',
        p: 'Influenza adulto: dosis única cada año. Neumococo: dosis única.',
      },
    ],
  },
  {
    id: 'manual-esquema-personal-salud',
    type: 'manual',
    code: 'Inmunizaciones · Personal y estudiantes de salud',
    title: 'Esquema de vacunación para personal de salud y estudiantes',
    tags: ['vacunas', 'personal de salud', 'estudiantes', 'enfermería', 'hepatitis b', 'influenza', 'dt', 'tdap', 'amarilica', 'neumococo', 'sr', 'spr', 'bioseguridad'],
    meta: [
      ['Fuente', `${NTS}, sección 6.3.4`],
      ['Aplica a', 'Personal asistencial y administrativo, y estudiantes de ciencias de la salud'],
    ],
    sections: [
      {
        h: 'Población objetivo',
        p: 'Personal asistencial, administrativo y estudiantes de ciencias de la salud, priorizando áreas asistenciales de emergencia, unidad de cuidados críticos y centro quirúrgico.',
      },
      {
        h: 'Hepatitis B',
        p: '3 dosis según esquema primario: 1.ª al contacto con el establecimiento, 2.ª al mes de la primera y 3.ª al sexto mes de la primera.',
      },
      {
        h: 'dT',
        p: '3 dosis según esquema primario: 1.ª al primer contacto, 2.ª a los 2 meses de la primera y 3.ª al sexto mes de la primera.',
      },
      {
        h: 'Otras vacunas',
        p: 'Influenza: una dosis anual. Antiamarílica: dosis única al contacto con el establecimiento, según esquema primario. Neumococo: dosis única. Tdap: una dosis en zonas con brotes de tos ferina (aplicación en unidades críticas desde 2027). SR/SPR: una dosis según el riesgo epidemiológico definido en el país.',
      },
      {
        h: 'Nota de la norma',
        p: 'Todo personal de una institución de salud cumple este esquema siempre que no haya recibido su esquema primario. También se aplican otras vacunas según las apruebe la Autoridad Nacional de Salud.',
      },
    ],
  },
  {
    id: 'manual-vacunacion-segura-esavi',
    type: 'manual',
    code: 'Inmunizaciones · Vacunación segura',
    title: 'Vacunación segura: ESAVI y errores programáticos',
    tags: ['esavi', 'vacunación segura', 'errores', 'anafilaxia', 'notificación', 'reacción adversa', 'vacunas'],
    meta: [
      ['Fuente', `${NTS}, anexos 9, 13, 14 y 15`],
      ['ESAVI', 'Evento supuestamente atribuido a la vacunación o inmunización'],
    ],
    sections: [
      {
        h: 'Cuándo notificar un ESAVI',
        p: 'Notifica aunque no tengas certeza de que la vacuna lo causó: la sospecha es razón suficiente. Los ESAVI graves se notifican dentro de las 24 horas de conocido el caso, y los leves o moderados en un plazo no mayor de 72 horas. Se usa un formato por paciente y, si falta un dato, se escribe "Desconocido".',
      },
      {
        h: 'ESAVI grave',
        p: 'Es todo evento que resulta en muerte, amenaza la vida, requiere hospitalización o la prolonga, produce discapacidad significativa o permanente, aborto o anomalía congénita.',
      },
      {
        h: 'Errores operativos y su consecuencia',
        p: 'Inyección no estéril (reutilizar jeringa o aguja, vacuna o diluyente contaminado): absceso, sepsis, infección transmitida por sangre. Error de reconstitución (diluyente incorrecto, reemplazo por un fármaco): absceso local, efecto adverso del fármaco, vacuna ineficaz. Lugar equivocado (BCG subcutánea, DPT/DT/TT muy superficial, inyección en glúteo): reacción o absceso local, daño al nervio ciático. Transporte o almacenamiento incorrecto: reacción local por vacuna congelada, vacuna ineficaz. Omisión de contraindicaciones: reacción grave previsible.',
      },
      {
        h: 'En el vacunatorio',
        p: 'Debe haber un kit de emergencia para anafilaxia (adrenalina con jeringa), termo porta vacunas con paquetes fríos y data logger, y cajas de bioseguridad para descartar jeringas y agujas. La vacunación está a cargo del profesional de enfermería y, en casos excepcionales, del técnico de enfermería capacitado.',
      },
    ],
  },

  /* ---------------- Proceso de Atención de Enfermería ---------------- */
  {
    id: 'manual-pae',
    type: 'manual',
    code: 'Proceso de Atención de Enfermería (PAE)',
    title: 'PAE: las 5 etapas del Proceso de Atención de Enfermería',
    tags: ['pae', 'proceso de atención de enfermería', 'valoración', 'diagnóstico', 'planificación', 'ejecución', 'evaluación', 'nanda', 'nic', 'noc', 'plan de cuidados', 'patrones funcionales', 'gordon'],
    meta: [
      ['Etapas', 'Valoración · Diagnóstico · Planificación · Ejecución · Evaluación'],
      ['Lenguaje estandarizado', 'NANDA (diagnóstico) · NOC (resultados) · NIC (intervenciones)'],
    ],
    sections: [
      {
        h: 'Qué es',
        p: 'Método sistemático y organizado para brindar cuidados individualizados, centrado en la respuesta de la persona a sus problemas de salud. Es cíclico: la evaluación puede llevar a una nueva valoración y a ajustar el plan.',
      },
      {
        h: '1. Valoración',
        p: 'Recolectar y organizar datos subjetivos (lo que refiere el paciente) y objetivos (examen físico, signos vitales, laboratorio) de varias fuentes: paciente, familia, historia clínica. Se organiza con un marco como los patrones funcionales de Marjory Gordon o los dominios de NANDA.',
      },
      {
        h: '2. Diagnóstico',
        p: 'Analizar los datos e identificar las respuestas humanas con un diagnóstico NANDA. Formato PES para diagnósticos reales: Problema (etiqueta NANDA), relacionado con (Etiología) y manifestado por (Signos y síntomas). Los diagnósticos de riesgo no llevan signos y síntomas: se enuncian con los factores de riesgo.',
      },
      {
        h: '3. Planificación',
        p: 'Priorizar los diagnósticos, fijar resultados esperados con NOC (con indicadores y escala de medición, por ejemplo de 1 a 5) y elegir las intervenciones y actividades de enfermería con NIC.',
      },
      {
        h: '4. Ejecución',
        p: 'Realizar las intervenciones planificadas, registrar lo realizado y la respuesta del paciente, y seguir valorando durante la atención.',
      },
      {
        h: '5. Evaluación',
        p: 'Comparar el estado actual con los resultados esperados (puntaje NOC inicial frente al actual). Si se logró, se resuelve el diagnóstico; si no, se revisa la valoración, el diagnóstico o las intervenciones y se ajusta el plan.',
      },
      {
        h: 'Ejemplo guiado en la biblioteca',
        p: 'Riesgo de infección (NANDA 00004), con la intervención Control de infecciones (NIC 6540) y el resultado Severidad de la infección (NOC 0703). Búscalos en Mi biblioteca para armar el plan completo; es un ejemplo orientativo, ajusta siempre al caso real.',
      },
    ],
  },

  /* ---------------- Normas MINSA ---------------- */
  {
    id: 'manual-normas-minsa',
    type: 'manual',
    code: 'Normativa · MINSA',
    title: 'Normas del MINSA de consulta frecuente',
    tags: ['normas', 'minsa', 'nts', 'normativa', 'resolución ministerial', 'petitorio', 'método canguro', 'ley', 'inmunizaciones'],
    meta: [
      ['Fuente oficial', 'gob.pe/minsa · Normas y documentos legales'],
      ['Aviso', 'Verifica la vigencia antes de aplicarlas'],
    ],
    sections: [
      {
        h: 'Inmunizaciones',
        p: `${NTS}, Esquema Nacional de Inmunizaciones (RM 561-2026/MINSA, 13 de junio de 2026). Reemplaza a la NTS 196-2022. Ley N° 28010, Ley General de Vacunas.`,
      },
      {
        h: 'Medicamentos esenciales',
        p: 'RM N° 633-2023/MINSA, que aprueba el Petitorio Nacional Único de Medicamentos Esenciales para el Sector Salud. Revisa si existe una versión más reciente.',
      },
      {
        h: 'Atención neonatal',
        p: 'Norma Técnica de Salud para la Atención Integral de Salud Neonatal. Directiva Sanitaria N° 108-MINSA/2020/DGIESP, Método Canguro (RM 440-2020/MINSA).',
      },
      {
        h: 'Cómo usar esta ficha',
        p: 'Es una guía de ubicación, no reemplaza el texto oficial. Las normas se actualizan; confirma siempre en la sede digital del MINSA.',
      },
    ],
  },

  /* ---------------- Terminología y abreviaturas ---------------- */
  {
    id: 'term-glosario-clinico',
    type: 'terminologia',
    code: 'Glosario · Terminología',
    title: 'Terminología clínica básica de enfermería',
    tags: ['terminologia', 'glosario', 'afasia', 'anamnesis', 'anuria', 'cianosis', 'disnea', 'edema', 'hematemesis', 'hematuria', 'hipoxemia', 'ictericia', 'isquemia', 'oliguria', 'perfusion', 'taquipnea', 'triaje'],
    meta: [
      ['Categoría', 'Terminología y abreviatura'],
      ['Uso', 'Consulta académica rápida'],
    ],
    sections: [
      { h: 'Afasia', p: 'Alteración de la capacidad para producir o comprender lenguaje.' },
      { h: 'Anamnesis', p: 'Entrevista estructurada para recoger antecedentes y datos de salud del paciente.' },
      { h: 'Anuria', p: 'Ausencia o producción prácticamente nula de orina (< 100 mL/24 h); requiere valoración clínica inmediata.' },
      { h: 'Cianosis', p: 'Coloración azulada de piel o mucosas asociada a alteración de oxigenación o perfusión.' },
      { h: 'Disnea', p: 'Sensación subjetiva de dificultad para respirar o falta de aire.' },
      { h: 'Edema', p: 'Acumulación de líquido en el espacio intersticial.' },
      { h: 'Hematemesis', p: 'Vómito con presencia de sangre fresca o digerida (en "posos de café").' },
      { h: 'Hematuria', p: 'Presencia de sangre en la orina (microscópica o macroscópica).' },
      { h: 'Hipoxemia', p: 'Disminución de la presión parcial o saturación de oxígeno en sangre arterial.' },
      { h: 'Ictericia', p: 'Coloración amarillenta de piel y mucosas por aumento de bilirrubina sérica.' },
      { h: 'Isquemia', p: 'Disminución del flujo sanguíneo a un tejido u órgano con déficit de oxígeno.' },
      { h: 'Oliguria', p: 'Disminución del volumen urinario (< 400 mL/24 h o < 0.5 mL/kg/h en adultos).' },
      { h: 'Perfusión', p: 'Paso adecuado de sangre oxigenada a través de los tejidos y lechos capilares.' },
      { h: 'Taquipnea', p: 'Aumento de la frecuencia respiratoria por encima del rango esperado para la edad.' },
      { h: 'Triage / triaje', p: 'Proceso de clasificación y priorización de pacientes según gravedad y urgencia clínica.' },
    ],
  },
  {
    id: 'term-abreviaturas-frecuentes',
    type: 'terminologia',
    code: 'Glosario · Abreviaturas',
    title: 'Abreviaturas frecuentes en registros de enfermería',
    tags: ['abreviaturas', 'terminologia', 'fc', 'fr', 'pa', 'spo2', 'vo', 'iv', 'im', 'sc', 'npo', 'prn', 'eva', 'epp', 'rcp', 'bh'],
    meta: [
      ['Categoría', 'Terminología y abreviatura'],
      ['Seguridad', 'Evitar abreviaturas ambiguas o no aprobadas por la institución'],
    ],
    sections: [
      { h: 'Signos vitales', p: 'FC: Frecuencia cardíaca · FR: Frecuencia respiratoria · PA: Presión arterial · SpO₂: Saturación periférica de oxígeno · T°: Temperatura.' },
      { h: 'Vías de administración', p: 'VO: Vía oral · IV: Intravenosa · IM: Intramuscular · SC: Subcutánea · SL: Sublingual · EV: Endovenosa.' },
      { h: 'Indicaciones y escalas', p: 'NPO: Nada por vía oral (confirmar orden vigente) · PRN: Según necesidad (acompañar de indicación clara) · EVA: Escala visual analógica del dolor · BH: Balance hídrico (ingresos y egresos).' },
      { h: 'Bioseguridad y emergencia', p: 'EPP: Equipo de protección personal · RCP: Reanimación cardiopulmonar · NKDA: Sin alergias medicamentosas conocidas.' },
    ],
  },

  /* ---------------- Código Ético y Deontología ---------------- */
  {
    id: 'cep-codigo-etica-deontologia',
    type: 'deontologia',
    code: 'CEP · Norma Oficial',
    title: 'Código Ético y Deontología — Colegio de Enfermeros del Perú',
    tags: ['codigo', 'etica', 'deontologia', 'cep', 'colegio de enfermeros', 'peru', 'norma', 'bioetica', 'derechos', 'deberes', 'pdf'],
    meta: [
      ['Institución', 'Colegio de Enfermeros del Perú (CEP)'],
      ['Fecha de referencia', '22 de septiembre de 2026'],
      ['Estructura', 'Disposiciones Generales · Ámbito de Aplicación · 8 Capítulos · 94 artículos · Anexos'],
      ['Documento oficial (PDF)', 'https://www.cep.org.pe/wp-content/uploads/2021/10/codigo_etica_deontologia.pdf'],
    ],
    sections: [
      {
        h: 'Propósito y ámbito de aplicación',
        p: 'Documento normativo del Colegio de Enfermeros del Perú que regula el ejercicio profesional de la enfermería bajo principios bioéticos (autonomía, beneficencia, no maleficencia y justicia), valores morales y deberes profesionales. Su cumplimiento es obligatorio para todos los profesionales de enfermería colegiados en el Perú en cualquier ámbito asistencial, docente, administrativo o de investigación.',
      },
      {
        h: 'Capítulo I · La enfermera(o) y la persona',
        p: 'Artículo 1°: Brinda cuidados de Enfermería respetando la dignidad humana y la particularidad de la persona, sin distinción de índole personal, política, cultural, económica o social. Enfatiza el respeto a la vida humana desde su concepción, el consentimiento informado, la privacidad, el secreto profesional y la protección de los derechos del paciente.',
      },
      {
        h: 'Capítulo II · La enfermera(o) y la sociedad',
        p: 'Establece la responsabilidad del profesional frente a la salud pública, las necesidades de la comunidad, la preservación del medio ambiente y la participación solidaria en situaciones de emergencia, desastres o crisis sanitarias.',
      },
      {
        h: 'Capítulo III · La enfermera(o) y el ejercicio profesional',
        p: 'Regula los estándares de competencia, actualización continua, colegiación obligatoria, calidad y seguridad del cuidado, responsabilidad ética/civil/penal y la obligación de llevar registros de enfermería veraces, claros y oportunos.',
      },
      {
        h: 'Capítulo IV · La enfermera(o) y las relaciones humanas',
        p: 'Determina las pautas de trato respetuoso, lealtad, solidaridad y trabajo colaborativo con colegas, otros profesionales del equipo de salud, pacientes y familias, evitando cualquier forma de discriminación, acoso o descalificación profesional.',
      },
      {
        h: 'Capítulo V · La enfermera(o) en docencia e investigación',
        p: 'Establece deberes éticos en la formación de futuros profesionales de enfermería y en el desarrollo de investigaciones científicas en seres humanos, priorizando el consentimiento informado, la integridad metodológica, la confidencialidad y el respeto a los derechos de los participantes.',
      },
      {
        h: 'Capítulo VI · La enfermera(o) en publicaciones y publicidad',
        p: 'Delimita las normas para la divulgación científica, respeto a la autoría intelectual, uso responsable de medios de comunicación y redes sociales, y prohibición de publicidad engañosa que comprometa la dignidad o prestigio de la profesión.',
      },
      {
        h: 'Capítulo VII · La enfermera(o) y los deberes con la profesión',
        p: 'Compromete al colegiado a velar por el prestigio de la orden profesional, respetar los estatutos y reglamentos del CEP, y contribuir activamente al desarrollo científico, gremial y ético de la enfermería.',
      },
      {
        h: 'Capítulo VIII · La enfermera(o) y los deberes institucionales',
        p: 'Regula el comportamiento ético frente a las instituciones públicas y privadas donde se ejerce la profesión, promoviendo condiciones laborales seguras, uso responsable de recursos y defensa de la calidad de atención.',
      },
      {
        h: 'Acceso al documento oficial',
        p: 'Consulta el texto íntegro de los 94 artículos en el PDF oficial del Colegio de Enfermeros del Perú: https://www.cep.org.pe/wp-content/uploads/2021/10/codigo_etica_deontologia.pdf',
      },
    ],
  },
];
