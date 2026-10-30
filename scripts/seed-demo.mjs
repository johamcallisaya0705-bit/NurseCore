/* ============================================
   scripts/seed-demo.mjs
   Siembra cuentas de demostración y contenido de
   ejemplo reutilizando la capa de sincronización.
   Idempotente: si la cuenta ya tiene prácticas, no
   se duplican.
     npm run db:seed
   ============================================ */

import { initPool, uno, ejecutar, dialecto, cerrar } from '../server/db.mjs';
import { sincronizar } from '../server/sincronizar.mjs';
import { crearHash, normalizarEmail } from '../server/auth.mjs';

const CONTRASENA_DEMO = '1234';

const CUENTAS = [
  {
    nombre: 'Estudiante Demo',
    email: 'estudiante@nursecore.pe',
    rol: 'estudiante',
    perfil: { universidad: 'Universidad Nacional', semestre: '5.º', docente: 'Lic. Ríos', codigo: '2026-12345', foto: '' },
    practicas: [
      {
        id: 'pra-demo-1',
        lugar: 'Hospital Arzobispo Loayza',
        area: 'Emergencia',
        fecha: '2026-10-05',
        horas: 8,
        docente: 'Lic. Ramos',
        notas: 'Triaje, curaciones y administración de medicación IV.',
      },
      {
        id: 'pra-demo-2',
        lugar: 'CPS Santa Anita',
        area: 'Atención primaria',
        fecha: '2026-10-12',
        horas: 4.5,
        docente: 'Lic. Veania',
        notas: 'Control de niño sano y vacunación.',
      },
    ],
    estudio: [
      { id: 'est-demo-1', ms: 3600000, nota: 'Farmacología: antibióticos y dosis', fecha: '2026-10-14' },
      { id: 'est-demo-2', ms: 1500000, nota: 'NANDA priorizados', fecha: '2026-10-16' },
    ],
    events: [
      {
        id: 'ev-demo-1',
        titulo: 'Rotación de pediatría',
        fecha: '2026-10-22',
        hora: '08:00',
        tipo: 'Práctica clínica',
        lugar: 'Hospital Nacional del Niño',
      },
    ],
    flashcards: [
      { id: 'fc-demo-1', pregunta: 'Rango normal de saturación de O₂ en adulto', respuesta: '95–100 %', tema: 'Signos vitales', estudiada: false, repasos: 0 },
      { id: 'fc-demo-2', pregunta: '¿Qué evalúa la escala de Glasgow?', respuesta: 'Nivel de conciencia: apertura ocular, respuesta verbal y motora', tema: 'Neuro', estudiada: true, repasos: 2 },
    ],
    lib: {
      favs: ['NANDA-001', 'NIC-002'],
      recents: ['NOC-005'],
      downloads: ['manual-esquema-2026'],
      downloadedTs: { 'manual-esquema-2026': Date.now() - 86400000 },
    },
  },
  {
    nombre: 'Profesional Demo',
    email: 'profesional@nursecore.pe',
    rol: 'profesional',
    perfil: { universidad: '', semestre: '', docente: '', codigo: 'ENF-0421', foto: '' },
    practicas: [],
    estudio: [],
    events: [],
    flashcards: [],
    pacientes: [
      { id: 'pac-demo-1', hc: 'HC-1024', cama: '12', nombres: 'María', apellidoPaterno: 'Quispe', apellidoMaterno: 'Ticona' },
    ],
    vitals: [
      {
        id: 'sv-demo-1',
        patientId: 'pac-demo-1',
        fecha: '2026-10-19',
        hora: '09:30',
        temperatura: 37.2,
        paSistolica: 120,
        paDiastolica: 78,
        fc: 74,
        fr: 16,
        spo2: 97,
        peso: 62.5,
        observaciones: 'Paciente estable.',
      },
      {
        id: 'sv-demo-2',
        patientId: 'pac-demo-1',
        fecha: '2026-10-19',
        hora: '15:00',
        temperatura: 38.4,
        paSistolica: 128,
        paDiastolica: 82,
        fc: 96,
        fr: 20,
        spo2: 94,
        peso: null,
        observaciones: 'Febrícula, se avisa al médico.',
      },
    ],
    lib: { favs: ['VAD-001'], recents: [], downloads: [], downloadedTs: {} },
  },
];

async function asegurarCuenta(datos) {
  const hash = await crearHash(CONTRASENA_DEMO);
  await ejecutar(
    dialecto().upsert({
      tabla: 'cuentas',
      columnas: ['nombre', 'email', 'password_hash', 'rol'],
      conflicto: ['email'],
      actualizar: ['nombre', 'password_hash', 'rol'],
    }),
    [datos.nombre, normalizarEmail(datos.email), hash, datos.rol]
  );
  const fila = await uno('SELECT id FROM cuentas WHERE email = ?', [normalizarEmail(datos.email)]);
  return fila.id;
}

async function main() {
  await initPool();

  for (const datos of CUENTAS) {
    const cuentaId = await asegurarCuenta(datos);
    const ya = await uno('SELECT COUNT(*) AS n FROM practicas WHERE cuenta_id = ?', [cuentaId]);

    if (ya.n > 0) {
      console.log(`  · ${datos.email}: ya tiene contenido de ejemplo, se deja intacto.`);
      continue;
    }

    await sincronizar(cuentaId, {
      perfil: datos.perfil,
      practicas: datos.practicas,
      estudio: datos.estudio,
      events: datos.events,
      flashcards: datos.flashcards,
      pacientes: datos.pacientes || [],
      vitals: datos.vitals || [],
      lib: datos.lib,
    });

    console.log(`  ✓ ${datos.email} (cuenta_id ${cuentaId})`);
  }

  await cerrar();
  console.log(`\nCuentas demo listas con contraseña «${CONTRASENA_DEMO}».`);
}

main().catch((e) => {
  console.error('\nNo se pudo sembrar la base de datos.');
  console.error(`  detalle: ${e.code || e.message}`);
  console.error('  ¿Corriste antes «npm run db:init»?');
  process.exit(1);
});
