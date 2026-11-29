export const CATEGORIES = [
  'Potholes',
  'Water Leakage',
  'Damaged Streetlights',
  'Garbage Accumulation',
  'Drainage Issues',
  'Other'
];

export const SEVERITIES = ['Low', 'Medium', 'High', 'Critical'];

export const SEVERITY_STYLES = {
  Low: 'bg-[#EEEEEE] text-[#545454] border-transparent',
  Medium: 'bg-[#FFF3D6] text-[#B76E00] border-transparent',
  High: 'bg-[#FDECEA] text-[#E11900] border-transparent',
  Critical: 'bg-[#FDECEA] text-[#E11900] border-transparent'
};

export const STATUSES = [
  'Submitted',
  'Under Review',
  'Verified',
  'In Progress',
  'Resolved',
  'Rejected'
];

export const DEMO_CREDENTIALS = {
  citizen: {
    email: 'citizen@civiclens.org',
    password: 'Citizen@123',
    role: 'citizen',
    label: 'Citizen'
  },
  admin: {
    email: 'admin@civiclens.org',
    password: 'Admin@123',
    role: 'admin',
    label: 'Admin'
  },
  field: {
    email: 'field@civiclens.org',
    password: 'Field@123',
    role: 'field',
    label: 'Field Officer'
  }
};

// Category colors ONLY for map markers and legend dots
export const CATEGORY_COLORS = {
  Potholes: {
    color: '#EF4444',
    bg: 'bg-red-50 text-red-700 border-red-200',
    dot: 'bg-red-500',
    label: 'Potholes'
  },
  'Water Leakage': {
    color: '#06B6D4',
    bg: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    dot: 'bg-cyan-500',
    label: 'Water Leakage'
  },
  'Damaged Streetlights': {
    color: '#F59E0B',
    bg: 'bg-amber-50 text-amber-700 border-amber-200',
    dot: 'bg-amber-500',
    label: 'Streetlights'
  },
  Streetlights: {
    color: '#F59E0B',
    bg: 'bg-amber-50 text-amber-700 border-amber-200',
    dot: 'bg-amber-500',
    label: 'Streetlights'
  },
  'Garbage Accumulation': {
    color: '#10B981',
    bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-500',
    label: 'Garbage'
  },
  Garbage: {
    color: '#10B981',
    bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-500',
    label: 'Garbage'
  },
  'Drainage Issues': {
    color: '#6366F1',
    bg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    dot: 'bg-indigo-500',
    label: 'Drainage'
  },
  Drainage: {
    color: '#6366F1',
    bg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    dot: 'bg-indigo-500',
    label: 'Drainage'
  },
  Other: {
    color: '#64748B',
    bg: 'bg-slate-50 text-slate-700 border-slate-200',
    dot: 'bg-slate-500',
    label: 'Other'
  }
};

// Status styles ONLY for small badges (Uber style)
export const STATUS_STYLES = {
  Submitted: {
    badge: 'bg-[#EEEEEE] text-[#545454] border-transparent',
    dot: 'bg-[#545454]'
  },
  'Under Review': {
    badge: 'bg-[#EEEEEE] text-[#545454] border-transparent',
    dot: 'bg-[#545454]'
  },
  Verified: {
    badge: 'bg-[#E8F0FE] text-[#276EF1] border-transparent',
    dot: 'bg-[#276EF1]'
  },
  'In Progress': {
    badge: 'bg-[#FFF3D6] text-[#B76E00] border-transparent',
    dot: 'bg-[#B76E00]'
  },
  Resolved: {
    badge: 'bg-[#DFF5E8] text-[#05944F] border-transparent',
    dot: 'bg-[#05944F]'
  },
  Rejected: {
    badge: 'bg-[#FDECEA] text-[#E11900] border-transparent',
    dot: 'bg-[#E11900]'
  }
};
