// Mock data for Maritime Ops - Crew Control
// This is dummy data used for the frontend-only phase.

export const WORKSPACE = {
  name: 'Maritime Ops',
  tagline: 'Crew Control',
  workspaceLabel: 'Demo workspace',
};

export const STATUS_META = {
  Pending: { label: 'Pending', dot: '#f59e0b', text: '#b45309', bg: '#fef3c7' },
  Process: { label: 'Process', dot: '#2563eb', text: '#1d4ed8', bg: '#dbeafe' },
  Completed: { label: 'Completed', dot: '#16a34a', text: '#15803d', bg: '#dcfce7' },
};

function initials(name) {
  return name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase();
}

export const MODULES = [
  {
    id: 'bpjs-tk',
    code: 'TK',
    name: 'BPJS TK',
    subtitle: 'Employment social security',
    description: 'Employment social security. Keep every crew task visible and follow-up ready.',
    accent: '#2563eb',
    waTemplate: (r) => `Halo ${r.crew}, kami ingin menginformasikan update BPJS Ketenagakerjaan Anda (Kartu: ${r.card}). Mohon konfirmasinya. Terima kasih - Maritime Ops.`,
    columns: [
      { key: 'crew', label: 'CREW', type: 'crew' },
      { key: 'ship', label: 'VESSEL', type: 'ship' },
      { key: 'nik', label: 'NIK', type: 'text' },
      { key: 'card', label: 'BPJS TK CARD', type: 'text' },
      { key: 'wa', label: 'WA NUMBER', type: 'wa' },
      { key: 'status', label: 'STATUS', type: 'status' },
      { key: 'notes', label: 'NOTES', type: 'text' },
      { key: 'actions', label: 'ACTIONS', type: 'actions' },
    ],
    records: [
      { id: 'tk1', crew: 'Andi Saputra', ship: 'MV Ocean Crest', nik: '3174••••••21', card: 'TK-0448-1290', wa: '6281212345678', status: 'Process', notes: 'Waiting employer verification' },
      { id: 'tk2', crew: 'Budi Santoso', ship: 'MV Nusantara', nik: '3273••••••06', card: 'TK-0448-1172', wa: '6281398765432', status: 'Completed', notes: 'Card issued 12 Jun 2024' },
      { id: 'tk3', crew: 'Dewi Lestari', ship: 'MV Sea Pearl', nik: '3671••••••88', card: 'TK-0448-1405', wa: '6285211002233', status: 'Pending', notes: 'Documents received' },
    ],
  },
  {
    id: 'bpjs-kes',
    code: 'KES',
    name: 'BPJS KES',
    subtitle: 'Health coverage',
    description: 'Health coverage. Keep every crew task visible and follow-up ready.',
    accent: '#16a34a',
    waTemplate: (r) => `Halo ${r.crew}, update BPJS Kesehatan Anda (Kartu: ${r.card}). Mohon konfirmasinya. Terima kasih - Maritime Ops.`,
    columns: [
      { key: 'crew', label: 'CREW', type: 'crew' },
      { key: 'ship', label: 'VESSEL', type: 'ship' },
      { key: 'nik', label: 'NIK', type: 'text' },
      { key: 'card', label: 'BPJS KES CARD', type: 'text' },
      { key: 'wa', label: 'WA NUMBER', type: 'wa' },
      { key: 'status', label: 'STATUS', type: 'status' },
      { key: 'notes', label: 'NOTES', type: 'text' },
      { key: 'actions', label: 'ACTIONS', type: 'actions' },
    ],
    records: [
      { id: 'kes1', crew: 'Rizky Pratama', ship: 'MV Ocean Crest', nik: '3175••••••14', card: 'KES-0091-3321', wa: '6281255500011', status: 'Completed', notes: 'Family class 1 active' },
      { id: 'kes2', crew: 'Siti Aminah', ship: 'MV Bahari Jaya', nik: '3372••••••55', card: 'KES-0091-3410', wa: '6281377788822', status: 'Process', notes: 'Class upgrade requested' },
      { id: 'kes3', crew: 'Joko Widarto', ship: 'MV Nusantara', nik: '3578••••••90', card: 'KES-0091-3502', wa: '6285298765123', status: 'Pending', notes: 'Awaiting payment slip' },
    ],
  },
  {
    id: 'follow-up-crew',
    code: 'FU',
    name: 'Follow Up Crew',
    subtitle: 'Recruitment & promotion',
    description: 'Recruitment & promotion. Keep every crew task visible and follow-up ready.',
    accent: '#d97706',
    waTemplate: (r) => `Halo ${r.crew}, ini follow-up proses rekrutmen/promosi Anda. Dokumen: ${r.documents}. Mohon konfirmasinya. Terima kasih - Maritime Ops.`,
    columns: [
      { key: 'crew', label: 'CREW', type: 'crew' },
      { key: 'ship', label: 'VESSEL', type: 'ship' },
      { key: 'interview', label: 'INTERVIEW', type: 'text' },
      { key: 'documents', label: 'DOCUMENTS', type: 'text' },
      { key: 'wa', label: 'WA NUMBER', type: 'wa' },
      { key: 'status', label: 'STATUS', type: 'status' },
      { key: 'notes', label: 'NOTES', type: 'text' },
      { key: 'actions', label: 'ACTIONS', type: 'actions' },
    ],
    records: [
      { id: 'fu1', crew: 'Fajar Nugroho', ship: 'MV Sea Pearl', interview: '26 Jun 2024', documents: '6 / 8 complete', wa: '6281255511223', status: 'Process', notes: 'Awaiting medical check' },
      { id: 'fu2', crew: 'Maya Putri', ship: 'MV Bahari Jaya', interview: '28 Jun 2024', documents: 'Complete', wa: '6281399912888', status: 'Pending', notes: 'Promotion candidate' },
    ],
  },
  {
    id: 'crew-leave',
    code: 'LV',
    name: 'Crew Leave',
    subtitle: 'Leave & sign-on tracking',
    description: 'Leave & sign-on tracking. Keep every crew task visible and follow-up ready.',
    accent: '#ea580c',
    waTemplate: (r) => `Halo ${r.crew}, update jadwal cuti/sign-on Anda (${r.leave}) di ${r.vessel}. Mohon konfirmasinya. Terima kasih - Maritime Ops.`,
    columns: [
      { key: 'crew', label: 'CREW', type: 'crew' },
      { key: 'leave', label: 'LEAVE DATES', type: 'daterange' },
      { key: 'vessel', label: 'VESSEL / RANK', type: 'vessel' },
      { key: 'wa', label: 'WA NUMBER', type: 'wa' },
      { key: 'status', label: 'STATUS', type: 'status' },
      { key: 'notes', label: 'NOTES', type: 'text' },
      { key: 'actions', label: 'ACTIONS', type: 'actions' },
    ],
    records: [
      { id: 'lv1', crew: 'Hendra Wijaya', leave: '20 Jun 2024', leaveTo: 'to 04 Jul 2024', vessel: 'MV Ocean Crest', rank: '2nd Engineer', wa: '6281277700112', status: 'Process', notes: 'Flight booked' },
      { id: 'lv2', crew: 'Lina Kartika', leave: '15 Jun 2024', leaveTo: 'to 30 Jun 2024', vessel: 'MV Nusantara', rank: 'AB', wa: '6285212348899', status: 'Pending', notes: 'Confirm return ticket' },
    ],
  },
  {
    id: 'crew-ppe',
    code: 'PPE',
    name: 'Crew PPE',
    subtitle: 'APD distribution',
    description: 'APD distribution. Keep every crew task visible and follow-up ready.',
    accent: '#7c3aed',
    waTemplate: (r) => `Halo ${r.crew}, distribusi APD Anda (${r.items}) status: ${r.status}. Mohon konfirmasinya. Terima kasih - Maritime Ops.`,
    columns: [
      { key: 'crew', label: 'CREW', type: 'crew' },
      { key: 'ship', label: 'VESSEL', type: 'ship' },
      { key: 'items', label: 'PPE ITEMS', type: 'text' },
      { key: 'issued', label: 'ISSUED DATE', type: 'text' },
      { key: 'wa', label: 'WA NUMBER', type: 'wa' },
      { key: 'status', label: 'STATUS', type: 'status' },
      { key: 'notes', label: 'NOTES', type: 'text' },
      { key: 'actions', label: 'ACTIONS', type: 'actions' },
    ],
    records: [
      { id: 'ppe1', crew: 'Agus Salim', ship: 'MV Ocean Crest', items: 'Helmet, Coverall, Boots', issued: '10 Jun 2024', wa: '6281244455566', status: 'Completed', notes: 'Full set issued' },
      { id: 'ppe2', crew: 'Bayu Firman', ship: 'MV Nusantara', items: 'Gloves, Goggles', issued: '—', wa: '6281255566677', status: 'Pending', notes: 'Stock incoming' },
    ],
  },
];

export function getModule(id) {
  return MODULES.find((m) => m.id === id) || MODULES[0];
}

export function crewInitials(name) {
  return initials(name);
}

// Aggregate stats across all modules
export function computeStats(modules) {
  const all = modules.flatMap((m) => m.records);
  return {
    total: all.length,
    pending: all.filter((r) => r.status === 'Pending').length,
    process: all.filter((r) => r.status === 'Process').length,
    completed: all.filter((r) => r.status === 'Completed').length,
  };
}
