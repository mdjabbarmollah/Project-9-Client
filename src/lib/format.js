import { format } from 'date-fns';

// তারিখ: 05 Dec 2026
export const formatDate = (value) => (value ? format(new Date(value), 'dd MMM yyyy') : '—');

// টাকা: ৳3,500
export const formatTaka = (value) => `৳${Number(value || 0).toLocaleString('en-US')}`;
