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
  Low: 'bg-[#F1F5F9] text-[#64748B] border-[#E2E8F0]',
  Medium: 'bg-[#FEF3C7] text-[#D97706] border-[#FDE68A]',
  High: 'bg-[#FFEDD5] text-[#EA580C] border-[#FED7AA]',
  Critical: 'bg-[#FEE2E2] text-[#DC2626] border-[#FECACA]'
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

// Status styles ONLY for small badges
export const STATUS_STYLES = {
  Submitted: {
    badge: 'bg-[#F1F5F9] text-[#64748B] border-[#E2E8F0]',
    dot: 'bg-[#64748B]'
  },
  'Under Review': {
    badge: 'bg-[#F1F5F9] text-[#64748B] border-[#E2E8F0]',
    dot: 'bg-[#64748B]'
  },
  Verified: {
    badge: 'bg-[#DBEAFE] text-[#2563EB] border-[#BFDBFE]',
    dot: 'bg-[#2563EB]'
  },
  'In Progress': {
    badge: 'bg-[#FEF3C7] text-[#D97706] border-[#FDE68A]',
    dot: 'bg-[#D97706]'
  },
  Resolved: {
    badge: 'bg-[#DCFCE7] text-[#16A34A] border-[#BBF7D0]',
    dot: 'bg-[#16A34A]'
  },
  Rejected: {
    badge: 'bg-[#FEE2E2] text-[#DC2626] border-[#FECACA]',
    dot: 'bg-[#DC2626]'
  }
};
