/* ============================================
   library-data.js
   Contenido base de la biblioteca (EN10).
   Dataset semilla: NANDA, NIC, NOC, Vademécum y
   Manual de procedimientos. Cada entrada es una
   referencia educativa resumida para consulta
   rápida. Se pueden agregar más entradas desde
   la propia app (quedan guardadas en localStorage
   y se suman a esta base).

   Contenido editable de la vista:
   - type: 'nanda' | 'nic' | 'noc' | 'vademecum' | 'manual'
   - code: código corto (p. ej. NANDA 00004)
   - title: título del diagnóstico, etiqueta, fármaco o procedimiento
   - tags:  palabras clave para el buscador
   - meta:  pares etiqueta/valor (posología, indicaciones, etc.)
   - sections: [{ h, p }] cuerpo del contenido
   ============================================ */

export const LIBRARY = [
  /* ------------------- NANDA ------------------- */
  {
    id: 'nanda-00004',
    type: 'nanda',
    code: '00004',
    title: 'Riesgo de infección',
    tags: ['infeccion', 'riesgo', 'biologico', 'defensas', 'procedimientos invasivos'],
    meta: [
      ['Dominio', '11 · Seguridad / protección'],
      ['Clase', '1 · Infección'],
      ['Diagnóstico', 'Riesgo de infección'],
    ],
    sections: [
      { h: 'Definición', p: 'Susceptibilidad a la invasión y proliferación de organismos patógenos que puede comprometer la salud.' },
      { h: 'Factores de riesgo', p: 'Procedimientos invasivos, tratamiento farmacológico que inmunosuprime, destrucción de la barrera cutánea, desnutrición, conocimientos insuficientes para evitar la exposición a patógenos, edad extrema, enfermedades crónicas.' },
      { h: 'Población de riesgo', p: 'Pacientes con herida quirúrgica o catéteres, inmunodeprimidos, recién nacidos y adultos mayores, hospitalizados prolongados.' },
      { h: 'Valoración sugerida', p: 'Vigilar signos locales y sistémicos de infección (enrojecimiento, calor, secreción, fiebre), estado de defensas, integridad cutánea y resultados de laboratorio (leucocitos, PCR).' },
    ],
  },
  {
    id: 'nanda-00028',
    type: 'nanda',
    code: '00028',
    title: 'Riesgo de desequilibrio del volumen de líquidos',
    tags: ['líquidos', 'hidratación', 'deshidratacion', 'balance', 'electrolitos'],
    meta: [
      ['Dominio', '2 · Nutrición'],
      ['Clase', '5 · Hidratación'],
      ['Diagnóstico', 'Riesgo de desequilibrio del volumen de líquidos'],
    ],
    sections: [
      { h: 'Definición', p: 'Riesgo de disminución, aumento o cambio rápido de una sobrecarga de líquidos o de la pérdida de líquidos corporales.' },
      { h: 'Factores de riesgo', p: 'Pérdidas anormales de líquidos (vómitos, diarrea, fiebre alta, drenajes), aporte insuficiente, medicación diurética, hemodiálisis, quemaduras.' },
      { h: 'Población de riesgo', p: 'Adultos mayores, pacientes postquirúrgicos, críticos, con enfermedades renales o cardíacas.' },
      { h: 'Valoración sugerida', p: 'Balance hídrico (ingresos y egresos), peso diario, turgencia de la piel, mucosa oral, diuresis y concentración urinaria.' },
    ],
  },
  {
    id: 'nanda-00146',
    type: 'nanda',
    code: '00146',
    title: 'Ansiedad',
    tags: ['ansiedad', 'emocional', 'estres', 'psicosocial', 'miedo'],
    meta: [
      ['Dominio', '9 · Afrontamiento / tolerancia al estrés'],
      ['Clase', '2 · Respuestas de afrontamiento'],
      ['Diagnóstico', 'Ansiedad'],
    ],
    sections: [
      { h: 'Definición', p: 'Sensación vaga e intranquilizadora de malestar o amenaza acompañada de respuesta autónoma (origen con frecuencia desconocido o no identificable para la persona).' },
      { h: 'Características definitorias', p: 'Inquietud, temor, nerviosismo, preocupación, dificultad para concentrarse, tensión facial, aumento de la frecuencia cardíaca y respiratoria, insomnio.' },
      { h: 'Factores relacionados', p: 'Situación de amenaza para el rol, la autoestima o la seguridad, crisis situacionales, cambio de estado de salud, hospitalización, falta de información.' },
      { h: 'Intervenciones sugeridas', p: 'Establecer una relación de confianza, proporcionar información clara y honesta, enseñar técnicas de relajación y respiración, fomentar la expresión de temores.' },
    ],
  },
  {
    id: 'nanda-00032',
    type: 'nanda',
    code: '00032',
    title: 'Patrón respiratorio ineficaz',
    tags: ['respiratorio', 'disnea', 'ventilacion', 'oxigenacion'],
    meta: [
      ['Dominio', '3 · Eliminación e intercambio'],
      ['Clase', '4 · Función respiratoria'],
      ['Diagnóstico', 'Patrón respiratorio ineficaz'],
    ],
    sections: [
      { h: 'Definición', p: 'Inspiración y/o espiración que no proporciona una ventilación adecuada.' },
      { h: 'Características definitorias', p: 'Disnea, uso de musculatura accesoria, aleteo nasal, alteración del patrón y la profundidad respiratoria, taquipnea o bradipnea, cianosis.' },
      { h: 'Factores relacionados', p: 'Hiperventilación, fatiga muscular, dolor, ansiedad, posición corporal, obstrucción de vías aéreas, condición neuromuscular.' },
      { h: 'Intervenciones sugeridas', p: 'Vigilar frecuencia, ritmo, profundidad y esfuerzo respiratorio; mantener vía aérea permeable; posicionar en semifowler/fowler; administrar oxígeno según indicación; monitorizar saturación.' },
    ],
  },
  {
    id: 'nanda-00110',
    type: 'nanda',
    code: '00110',
    title: 'Déficit de autocuidado: baño',
    tags: ['autocuidado', 'higiene', 'bano', 'dependencia'],
    meta: [
      ['Dominio', '4 · Actividad / reposo'],
      ['Clase', '2 · Autocuidado'],
      ['Diagnóstico', 'Déficit de autocuidado: baño'],
    ],
    sections: [
      { h: 'Definición', p: 'Deterioro de la capacidad para realizar o completar por sí mismo las actividades de limpieza del propio cuerpo.' },
      { h: 'Factores relacionados', p: 'Dolor, deterioro neuromuscular o musculoesquelético, debilidad, disminución de la motivación, barreras del entorno, deterioro cognitivo.' },
      { h: 'Población de riesgo', p: 'Pacientes postquirúrgicos, con movilidad reducida, adultos mayores, pacientes con dolor o fatiga.' },
      { h: 'Intervenciones sugeridas', p: 'Evaluar el nivel de dependencia, proporcionar ayuda según necesidad, fomentar la autonomía en la medida de lo posible, mantener la privacidad y la seguridad en el baño.' },
    ],
  },

  /* ------------------- NIC ------------------- */
  {
    id: 'nic-6540',
    type: 'nic',
    code: '6540',
    title: 'Control de infecciones',
    tags: ['infeccion', 'control', 'bioseguridad', 'aislamiento'],
    meta: [
      ['Clase', 'V · Control de riesgos'],
      ['Campo', '4 · Seguridad'],
      ['Intervención', 'Control de infecciones'],
    ],
    sections: [
      { h: 'Definición', p: 'Minimizar el riesgo de transmisión de agentes patógenos de un paciente a otro.' },
      { h: 'Actividades', p: 'Aplicar las precauciones estándar y de aislamiento según indicación; lavado de manos antes y después del contacto con el paciente; uso correcto de EPP; vigilancia de signos de infección; educar al paciente y familia sobre higiene.' },
      { h: 'Nota', p: 'Verificar las normas institucionales de bioseguridad y reportes de vigilancia epidemiológica.' },
    ],
  },
  {
    id: 'nic-3320',
    type: 'nic',
    code: '3320',
    title: 'Oxigenoterapia',
    tags: ['oxigeno', 'oxigenoterapia', 'saturacion', 'disnea'],
    meta: [
      ['Clase', 'G · Control cardiorrespiratorio'],
      ['Campo', '2 · Fisiológico: complejo'],
      ['Intervención', 'Oxigenoterapia'],
    ],
    sections: [
      { h: 'Definición', p: 'Administración de oxígeno suplementario y vigilancia de su eficacia.' },
      { h: 'Actividades', p: 'Verificar prescripción de oxígeno, flujo y método de administración (cánula nasal, mascarilla, mascarilla con reservorio); humedificar si es necesario; vigilar SpO₂ y signos de hipoxia/retensión de CO₂; asegurar vía aérea permeable.' },
      { h: 'Precauciones', p: 'En pacientes EPOC usar concentraciones bajas controladas. Alejar toda llama o fuente de ignición. No retirar por completo el oxígeno antes de valorar la tolerancia.' },
    ],
  },
  {
    id: 'nic-5820',
    type: 'nic',
    code: '5820',
    title: 'Disminución de la ansiedad',
    tags: ['ansiedad', 'relajacion', 'apoyo', 'emocional'],
    meta: [
      ['Clase', 'S · Fomento de la comodidad psicológica'],
      ['Campo', '3 · Conductual'],
      ['Intervención', 'Disminución de la ansiedad'],
    ],
    sections: [
      { h: 'Definición', p: 'Minimizar la aprensión, temor o presagios relacionados con una fuente no identificada de peligro previsto.' },
      { h: 'Actividades', p: 'Crear un ambiente tranquilo, escuchar activamente, explicar los procedimientos antes de realizarlos, ofrecer compañía, enseñar técnicas de relajación y respiración, reducir estímulos estresantes.' },
    ],
  },
  {
    id: 'nic-3140',
    type: 'nic',
    code: '3140',
    title: 'Manejo de vías aéreas',
    tags: ['via aerea', 'secreciones', 'aspiración', 'ventilacion'],
    meta: [
      ['Clase', 'G · Control cardiorrespiratorio'],
      ['Campo', '2 · Fisiológico: complejo'],
      ['Intervención', 'Manejo de vías aéreas'],
    ],
    sections: [
      { h: 'Definición', p: 'Garantizar una vía aérea permeable.' },
      { h: 'Actividades', p: 'Colocar al paciente en posición que alivie la obstrucción; retirar secreciones mediante aspiración según requiera; fomentar tos eficaz y movimientos; vigilar estado respiratorio y saturación; hidratar secreciones si está indicado.' },
      { h: 'Precauciones', p: 'Aspirar con técnica estéril y de forma breve (máx. 10-15 segundos por pase), monitorizando frecuencia y ritmo cardíaco.' },
    ],
  },
  {
    id: 'nic-1804',
    type: 'nic',
    code: '1804',
    title: 'Ayuda con el autocuidado: baño/higiene',
    tags: ['higiene', 'bano', 'autocuidado', 'piel'],
    meta: [
      ['Clase', 'F · Fomento de la adaptación'],
      ['Campo', '3 · Conductual'],
      ['Intervención', 'Ayuda con el autocuidado: baño/higiene'],
    ],
    sections: [
      { h: 'Definición', p: 'Ayudar al paciente a realizar la higiene personal.' },
      { h: 'Actividades', p: 'Proveer los elementos necesarios (toalla, ropa, insumos); ayudarlo según su nivel de autonomía; fomentar la higiene bucal, cuidado de la piel y cabello; valorar la piel durante el baño; ajustar la frecuencia según la condición del paciente.' },
    ],
  },

  /* ------------------- NOC ------------------- */
  {
    id: 'noc-0703',
    type: 'noc',
    code: '0703',
    title: 'Severidad de la infección',
    tags: ['infeccion', 'enfermedad', 'gravedad'],
    meta: [
      ['Dominio', 'Salud fisiológica'],
      ['Clase', 'E · Cardiopulmonar / Respuesta inflamatoria'],
      ['Resultado', 'Severidad de la infección'],
    ],
    sections: [
      { h: 'Definición', p: 'Gravedad de la infección y de sus síntomas asociados.' },
      { h: 'Indicadores', p: 'Fiebre, escalofríos, aumento de la frecuencia respiratoria y cardíaca, secreción purulenta, enrojecimiento y calor local, pérdida de apetito, leucocitosis.' },
      { h: 'Escala de medición', p: '1 = grave, 2 = sustancial, 3 = moderado, 4 = leve, 5 = ninguno.' },
    ],
  },
  {
    id: 'noc-1004',
    type: 'noc',
    code: '1004',
    title: 'Estado nutricional',
    tags: ['nutricion', 'alimentacion', 'peso', 'ingesta'],
    meta: [
      ['Dominio', 'Salud fisiológica'],
      ['Clase', 'K · Digestión y nutrición'],
      ['Resultado', 'Estado nutricional'],
    ],
    sections: [
      { h: 'Definición', p: 'Habilidad para ingerir y utilizar los nutrientes y capacidad de satisfacer las necesidades nutricionales.' },
      { h: 'Indicadores', p: 'Ingesta de alimentos y líquidos, peso y masa corporal, apetito, energía, calidad de los nutrientes, hidratación de los tejidos.' },
      { h: 'Escala de medición', p: '1 = gravemente comprometido, 5 = no comprometido.' },
    ],
  },
  {
    id: 'noc-1402',
    type: 'noc',
    code: '1402',
    title: 'Autocontrol de la ansiedad',
    tags: ['ansiedad', 'autocontrol', 'relajacion', 'emocional'],
    meta: [
      ['Dominio', 'Salud psicosocial'],
      ['Clase', 'O · Autocontrol'],
      ['Resultado', 'Autocontrol de la ansiedad'],
    ],
    sections: [
      { h: 'Definición', p: 'Acciones personales para eliminar o reducir los sentimientos de aprensión, tensión o inquietud por una fuente no identificada.' },
      { h: 'Indicadores', p: 'Controla la ansiedad, refiere disminución del estrés, utiliza técnicas de relajación, mantiene el desempeño de roles, realiza actividades de ocio.' },
      { h: 'Escala de medición', p: '1 = nunca demostrado, 5 = siempre demostrado.' },
    ],
  },
  {
    id: 'noc-0403',
    type: 'noc',
    code: '0403',
    title: 'Estado respiratorio: ventilación',
    tags: ['respiratorio', 'ventilacion', 'disnea', 'oxigenacion'],
    meta: [
      ['Dominio', 'Salud fisiológica'],
      ['Clase', 'E · Cardiopulmonar / Respuesta inflamatoria'],
      ['Resultado', 'Estado respiratorio: ventilación'],
    ],
    sections: [
      { h: 'Definición', p: 'Movimiento de entrada y salida del aire en los pulmones.' },
      { h: 'Indicadores', p: 'Frecuencia respiratoria dentro de rango, ritmo regular, ausencia de disnea o tiraje, uso de musculatura accesoria, movimientos torácicos simétricos.' },
      { h: 'Escala de medición', p: '1 = desviación grave del rango, 5 = sin desviación del rango.' },
    ],
  },
  {
    id: 'noc-0300',
    type: 'noc',
    code: '0300',
    title: 'Autocuidado: baño',
    tags: ['autocuidado', 'bano', 'higiene', 'independencia'],
    meta: [
      ['Dominio', 'Salud fisiológica'],
      ['Clase', 'L · Cuidado personal'],
      ['Resultado', 'Autocuidado: baño'],
    ],
    sections: [
      { h: 'Definición', p: 'Acciones personales para limpiar el propio cuerpo sin ayuda.' },
      { h: 'Indicadores', p: 'Ingresa y sale del baño, utiliza los elementos de higiene, se lava y seca el cuerpo, ajusta el agua de la ducha.' },
      { h: 'Escala de medición', p: '1 = totalmente dependiente, 5 = totalmente independiente.' },
    ],
  },

  /* ------------------- VADEMÉCUM ------------------- */
  {
    id: 'vade-paracetamol',
    type: 'vademecum',
    code: 'Analgésico · Antipirético',
    title: 'Paracetamol',
    tags: ['paracetamol', 'fiebre', 'dolor', 'analgesico', 'antipiretico'],
    meta: [
      ['Vía', 'Oral, IV'],
      ['Presentación', 'Tabletas 500 mg, jarabe 120 mg/5 ml, solución IV 1 g/100 ml'],
      ['Dosis habitual adulto', '500-1000 mg cada 6-8 h, máx. 4 g/día'],
      ['Dosis pediátrica', '10-15 mg/kg/dosis cada 6-8 h'],
      ['Máx. diario', '4 g (adulto sano); 3 g en pacientes con hepatopatía'],
    ],
    sections: [
      { h: 'Indicaciones', p: 'Dolor leve a moderado y fiebre de cualquier origen.' },
      { h: 'Cuidados de enfermería', p: 'Verificar dosis según peso en pediatría; no administrar junto a otros productos con paracetamol; vigilar función hepática en uso prolongado; administrar con agua o alimento si hay náusea.' },
      { h: 'Contraindicaciones / precauciones', p: 'Hipersensibilidad, insuficiencia hepática grave, ingesta de alcohol; precaución en desnutrición.' },
    ],
  },
  {
    id: 'vade-amoxicilina',
    type: 'vademecum',
    code: 'Antibiótico · Penicilina',
    title: 'Amoxicilina',
    tags: ['amoxicilina', 'antibiotico', 'penicilina', 'infeccion'],
    meta: [
      ['Vía', 'Oral'],
      ['Presentación', 'Cápsulas 500 mg, suspensión 250 mg/5 ml'],
      ['Dosis habitual adulto', '500 mg cada 8 h o 875 mg cada 12 h'],
      ['Dosis pediátrica', '20-40 mg/kg/día repartidos en 3 tomas'],
      ['Duración', 'Según indicación (habitual 7-10 días)'],
    ],
    sections: [
      { h: 'Indicaciones', p: 'Infecciones de vías respiratorias, otitis media, sinusitis, infecciones urinarias y de piel por gérmenes sensibles.' },
      { h: 'Cuidados de enfermería', p: 'Completar todo el esquema; valorar alergia a penicilinas antes de la primera dosis; tomarla con o sin alimentos; vigilar reacciones de hipersensibilidad.' },
      { h: 'Contraindicaciones / precauciones', p: 'Alergia a penicilinas o cefalosporinas, mononucleosis infecciosa; precaución en insuficiencia renal.' },
    ],
  },
  {
    id: 'vade-omeprazol',
    type: 'vademecum',
    code: 'Inhibidor de bomba de protones',
    title: 'Omeprazol',
    tags: ['omeprazol', 'gastritis', 'reflujo', 'proteccion gastrica'],
    meta: [
      ['Vía', 'Oral, IV'],
      ['Presentación', 'Cápsulas 20 mg, solución IV 40 mg'],
      ['Dosis habitual', '20-40 mg/día (habitualmente en ayunas)'],
      ['Inicio de acción', 'Efecto completo a los 3-4 días'],
    ],
    sections: [
      { h: 'Indicaciones', p: 'Reflujo gastroesofágico, úlcera péptica, gastritis, protección gástrica en pacientes con AINE o anticoagulantes.' },
      { h: 'Cuidados de enfermería', p: 'Administrar en ayunas (30-60 min antes de desayuno); no triturar cápsulas; informar que la mejoría puede tardar días.' },
      { h: 'Contraindicaciones / precauciones', p: 'Uso prolongado asociado a déficit de B12, riesgo de fracturas e infecciones intestinales.' },
    ],
  },
  {
    id: 'vade-salbutamol',
    type: 'vademecum',
    code: 'Broncodilatador · β2 agonista',
    title: 'Salbutamol',
    tags: ['salbutamol', 'asma', 'broncodilatador', 'sibilancia'],
    meta: [
      ['Vía', 'Inhalatoria, nebulización'],
      ['Presentación', 'MDI 100 mcg/inhalación, solución para nebulizar 5 mg/ml'],
      ['Dosis aguda (nebulización)', '2.5-5 mg cada 20 min hasta 3 dosis, luego según respuesta'],
      ['Dosis MDI', '1-2 inhalaciones cada 4-6 h'],
    ],
    sections: [
      { h: 'Indicaciones', p: 'Crisis asmática, broncoespasmo, EPOC. Alivio rápido de sibilancias y disnea.' },
      { h: 'Cuidados de enfermería', p: 'Verificar técnica inhalatoria; tras la nebulización indicar enjuague bucal; vigilar frecuencia cardíaca (puede causar taquicardia y temblor); usar cámara espaciadora en niños si está disponible.' },
      { h: 'Contraindicaciones / precauciones', p: 'Precaución en cardiopatía isquémica y arritmias; no superar la dosis prescrita.' },
    ],
  },
  {
    id: 'vade-losartan',
    type: 'vademecum',
    code: 'Antihipertensivo · ARA II',
    title: 'Losartán',
    tags: ['losartan', 'hipertension', 'presion arterial', 'ara ii'],
    meta: [
      ['Vía', 'Oral'],
      ['Presentación', 'Tabletas 50 mg, 100 mg'],
      ['Dosis habitual', '50-100 mg/día en 1-2 tomas'],
      ['Inicio de acción', 'Hipotensor a las 3-6 semanas de uso continuo'],
    ],
    sections: [
      { h: 'Indicaciones', p: 'Hipertensión arterial, insuficiencia cardíaca y neuroprotección en hipertensos.' },
      { h: 'Cuidados de enfermería', p: 'Tomar a horas fijas; vigilar presión arterial y frecuencia; advertir de mareos o hipotensión al incorporarse; valorar potasio en uso con diuréticos ahorradores.' },
      { h: 'Contraindicaciones / precauciones', p: 'Embarazo (contraindicado en 2.º y 3.er trimestre), insuficiencia renal con estenosis bilateral de arteria renal.' },
    ],
  },
  {
    id: 'vade-metformina',
    type: 'vademecum',
    code: 'Antidiabético · Biguanida',
    title: 'Metformina',
    tags: ['metformina', 'diabetes', 'glucosa', 'antidiabetico'],
    meta: [
      ['Vía', 'Oral'],
      ['Presentación', 'Tabletas 500 mg, 850 mg, 1000 mg'],
      ['Dosis inicial', '500 mg 1-2 veces/día con las comidas; ajustar gradualmente'],
      ['Dosis máxima', '2550 mg/día en dosis divididas'],
    ],
    sections: [
      { h: 'Indicaciones', p: 'Diabetes mellitus tipo 2, resistencia a la insulina, síndrome de ovario poliquístico.' },
      { h: 'Cuidados de enfermería', p: 'Tomar con alimentos para reducir molestias gastrointestinales; educar sobre signos de hipoglucemia; suspender temporalmente ante pruebas con contraste o cirugía mayor.' },
      { h: 'Contraindicaciones / precauciones', p: 'Insuficiencia renal (eGFR < 30), acidosis metabólica, alcoholismo; riesgo de acidosis láctica (rara pero grave).' },
    ],
  },

  /* ------------------- MANUAL DE PROCEDIMIENTOS ------------------- */
  {
    id: 'manual-lavado-manos',
    type: 'manual',
    code: 'Higiene y bioseguridad',
    title: 'Lavado de manos: 5 momentos (OMS)',
    tags: ['lavado', 'manos', 'higiene', 'oms', 'bioseguridad'],
    meta: [
      ['Tipo', 'Procedimiento básico de bioseguridad'],
      ['Nivel de evidencia', 'Técnica referencial OMS'],
    ],
    sections: [
      { h: 'Los 5 momentos', p: '1) Antes de tocar al paciente. 2) Antes de realizar una tarea limpia/aséptica. 3) Después del riesgo de exposición a líquidos corporales. 4) Después de tocar al paciente. 5) Después del contacto con el entorno del paciente.' },
      { h: 'Técnica (agua y jabón)', p: 'Retirar anillos y pulseras; mojar las manos y aplicar jabón; frotar palmas, dorso, entre dedos, nudillos, pulgares y puntas de los dedos durante 40-60 segundos; enjuagar y secar con toalla desechable; cerrar el caño con la toalla.' },
      { h: 'Solución alcohólica', p: 'Aplicar 3-5 ml y frotar palma con palma, dorso, entre dedos, pulgares y puntas durante 20-30 segundos hasta que seque.' },
    ],
  },
  {
    id: 'manual-signos-vitales',
    type: 'manual',
    code: 'Valoración clínica',
    title: 'Registro y control de signos vitales',
    tags: ['signos vitales', 'temperatura', 'presion arterial', 'frecuencia'],
    meta: [
      ['Tipo', 'Procedimiento básico de valoración'],
      ['Momentos clave', 'Ingreso, postoperatorio inmediato, cambio de turno, deterioro clínico'],
    ],
    sections: [
      { h: 'Preparación', p: 'Explicar el procedimiento, garantizar privacidad, verificar el estado del equipo (termómetro, tensiómetro calibrado).' },
      { h: 'Ejecución', p: 'Medir temperatura, presión arterial, frecuencia cardíaca y respiratoria y saturación de O₂. La presión arterial se toma con el manguito al nivel del corazón; esperar 5 min de reposo previo.' },
      { h: 'Registro', p: 'Anotar fecha, hora y valores en la gráfica o sistema de registro; reportar de inmediato valores fuera de rango o cambios bruscos.' },
    ],
  },
  {
    id: 'manual-inyeccion-im',
    type: 'manual',
    code: 'Administración de medicamentos',
    title: 'Inyección intramuscular (IM)',
    tags: ['inyeccion', 'intramuscular', 'medicamento', 'parenteral'],
    meta: [
      ['Tipo', 'Procedimiento invasivo'],
      ['Sitios', 'Deltoides, vasto lateral, glúteo mayor (cuadrante superoexterno)'],
    ],
    sections: [
      { h: 'Preparación', p: 'Verificar los "5 correctos" (paciente, fármaco, dosis, vía y hora); lavado de manos; preparar el medicamento con técnica aséptica; elegir el sitio según edad, músculo y volumen a inyectar.' },
      { h: 'Ejecución', p: 'Identificar el sitio y limpiar con alcohol; introducir la aguja con el bisel hacia arriba en un ángulo de 90°; aspirar antes de inyectar; inyectar de forma lenta y constante; retirar y presionar con gasa sin masajear.' },
      { h: 'Registro y seguimiento', p: 'Anotar fármaco, dosis, sitio, hora y lote si corresponde; observar reacciones locales o sistémicas.' },
    ],
  },
  {
    id: 'manual-sonda-nasogastrica',
    type: 'manual',
    code: 'Procedimientos de soporte',
    title: 'Colocación de sonda nasogástrica',
    tags: ['sonda', 'nasogastrica', 'sondeo', 'alimentacion'],
    meta: [
      ['Tipo', 'Procedimiento invasivo'],
      ['Indicaciones', 'Alimentación enteral, lavado gástrico, descompresión, administración de fármacos'],
    ],
    sections: [
      { h: 'Preparación', p: 'Explicar el procedimiento; medir la longitud aproximada (de la nariz al lóbulo de la oreja y al apéndice xifoides); lubricar el extremo proximal.' },
      { h: 'Ejecución', p: 'Introducir la sonda por la fosa nasal cuando el paciente traga; verificar la posición (aspirar contenido gástrico, auscultar burbuja de aire con jeringa al inyectar aire, o pH del aspirado); fijar con esparadrapo a la mejilla.' },
      { h: 'Cuidados posteriores', p: 'Elevar la cabecera 30-45° durante la alimentación; comprobar la salida del extremo distal antes de cada administración; vigilar aspiración y permeabilidad; registrar balances.' },
    ],
  },
  {
    id: 'manual-curacion-heridas',
    type: 'manual',
    code: 'Cuidados de la piel',
    title: 'Curación de heridas',
    tags: ['curacion', 'herida', 'asepsia', 'povidona', 'vendaje'],
    meta: [
      ['Tipo', 'Procedimiento de bioseguridad'],
      ['Principio', 'Siempre limpiar de la zona más limpia a la más sucia'],
    ],
    sections: [
      { h: 'Preparación', p: 'Lavado de manos y uso de guantes estériles; explicar al paciente; preparar campos y material según el tipo de herida (limpia, contaminada o infectada).' },
      { h: 'Ejecución', p: 'Retirar el apósito anterior con guantes; lavar con solución fisiológica abundante; limpiar desde el centro hacia la periferia; aplicar antiséptico solo en heridas contaminadas; cubrir con apósito estéril; retirar guantes e higienizar manos.' },
      { h: 'Registro y seguimiento', p: 'Describir las características de la herida (color, secreción, olor, dimensión); frecuencia de curación según indicación; vigilar signos de infección.' },
    ],
  },
];

export const LIBRARY_TYPES = [
  { id: 'all', label: 'Todo' },
  { id: 'nanda', label: 'NANDA' },
  { id: 'nic', label: 'NIC' },
  { id: 'noc', label: 'NOC' },
  { id: 'vademecum', label: 'Vademécum' },
  { id: 'manual', label: 'Manual' },
  { id: 'terminologia', label: 'Terminología y abreviatura' },
  { id: 'deontologia', label: 'Código Ético y Deontología' },
];

export const TYPE_LABELS = {
  nanda: 'NANDA · Diagnóstico',
  nic: 'NIC · Intervención',
  noc: 'NOC · Resultado',
  vademecum: 'Fármaco',
  manual: 'Procedimiento',
  terminologia: 'Terminología y abreviatura',
  deontologia: 'Código Ético y Deontología',
};

export function typeLabel(type) {
  return TYPE_LABELS[type] || type;
}