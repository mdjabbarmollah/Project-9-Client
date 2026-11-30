import { Badge } from '@/components/ui/badge';

const styles = {
  pending: 'bg-accent/30 text-foreground hover:bg-accent/30',
  accepted: 'bg-secondary text-primary hover:bg-secondary',
  rejected: 'bg-destructive/15 text-destructive hover:bg-destructive/15',
};

const labels = { pending: 'Pending', accepted: 'Accepted', rejected: 'Rejected' };

// Application-এর status দেখানোর একই badge, student ও tutor দুই পাতায় ব্যবহার হবে
export default function StatusBadge({ status }) {
  return <Badge className={styles[status] || ''}>{labels[status] || status}</Badge>;
}
