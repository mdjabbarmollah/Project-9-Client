import { Badge } from '@/components/ui/badge';

// Admin পাতাগুলোর জন্য একই format ও badge
export const formatUsd = (value) =>
  `$${Number(value || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const approvalStyle = {
  pending: 'bg-accent/30 text-foreground hover:bg-accent/30',
  approved: 'bg-secondary text-primary hover:bg-secondary',
  rejected: 'bg-destructive/15 text-destructive hover:bg-destructive/15',
};

const approvalLabel = { pending: 'Pending', approved: 'Approved', rejected: 'Rejected' };

export function ApprovalBadge({ status }) {
  return <Badge className={approvalStyle[status] || ''}>{approvalLabel[status] || status}</Badge>;
}

const roleStyle = {
  student: 'bg-secondary text-primary hover:bg-secondary',
  tutor: 'bg-accent text-accent-foreground hover:bg-accent',
  admin: 'bg-foreground text-background hover:bg-foreground',
};

const roleLabel = { student: 'Student', tutor: 'Tutor', admin: 'Admin' };

export function RoleBadge({ role }) {
  return <Badge className={roleStyle[role] || ''}>{roleLabel[role] || role}</Badge>;
}

export const ROLE_OPTIONS = [
  { value: 'student', label: 'Student' },
  { value: 'tutor', label: 'Tutor' },
  { value: 'admin', label: 'Admin' },
];
