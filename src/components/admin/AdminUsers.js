'use client';

import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Loader2, Search } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { formatDate } from '@/lib/format';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { ROLE_OPTIONS, RoleBadge } from '@/components/admin/shared';
import EmptyState from '@/components/common/EmptyState';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const selectClass =
  'h-9 rounded-md border border-input bg-background px-2 text-sm text-foreground shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50';

// Backend কখনো _id, কখনো id পাঠাতে পারে, তাই দুটোর একটা নেওয়া হবে
const getUserId = (user) => String(user._id ?? user.id);

// Admin সব user দেখবে, role বদলাবে এবং নাম বা email দিয়ে খুঁজবে
export default function AdminUsers() {
  const { user: me } = useCurrentUser();
  const [users, setUsers] = useState(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [savingId, setSavingId] = useState(null);

  useEffect(() => {
    apiFetch('/api/admin/users', { auth: true })
      .then(setUsers)
      .catch((err) => setError(err.message));
  }, []);

  const visible = useMemo(() => {
    if (!users) return [];
    const needle = query.trim().toLowerCase();
    if (!needle) return users;
    return users.filter(
      (item) =>
        item.name?.toLowerCase().includes(needle) || item.email?.toLowerCase().includes(needle)
    );
  }, [users, query]);

  async function changeRole(target, role) {
    const id = getUserId(target);
    if (role === target.role) return;

    setSavingId(id);
    try {
      await apiFetch(`/api/admin/users/${id}/role`, {
        method: 'PATCH',
        auth: true,
        body: { role },
      });
      setUsers((list) =>
        list.map((item) => (getUserId(item) === id ? { ...item, role } : item))
      );
      toast.success(`${target.name} is now ${role}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingId(null);
    }
  }

  if (error) {
    return <EmptyState title="Could not load users" description={error} />;
  }

  if (!users) {
    return (
      <div className="flex items-center gap-3 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        Loading users...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-extrabold text-foreground">Users</h2>
          <p className="text-muted-foreground">
            {users.length} registered accounts. Change a role from the dropdown.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name or email"
            className="h-10 pl-9"
            aria-label="Search users"
          />
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState title="No users match your search" description="Try a different name or email." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead>Role</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((item) => {
                const id = getUserId(item);
                const isSelf = item.email === me?.email;

                return (
                  <TableRow key={id}>
                    <TableCell className="font-medium">
                      {item.name}
                      {isSelf && <span className="ml-2 text-xs text-muted-foreground">(you)</span>}
                    </TableCell>
                    <TableCell className="text-muted-foreground">{item.email}</TableCell>
                    <TableCell>{item.plan === 'pro' ? 'Pro' : 'Free'}</TableCell>
                    <TableCell>{formatDate(item.createdAt)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <RoleBadge role={item.role} />
                        <select
                          value={item.role}
                          disabled={isSelf || savingId === id}
                          onChange={(event) => changeRole(item, event.target.value)}
                          className={selectClass}
                          aria-label={`Change role for ${item.name}`}
                        >
                          {ROLE_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      {isSelf && (
                        <p className="mt-1 text-xs text-muted-foreground">You cannot change your own role.</p>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
