import { format } from 'date-fns';

export const formatDate = (value) => (value ? format(new Date(value), 'dd MMM yyyy') : '—');

export const formatTaka = (value) => `৳${Number(value || 0).toLocaleString('en-US')}`;
