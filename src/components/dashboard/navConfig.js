import {
  BookmarkCheck,
  ClipboardList,
  CreditCard,
  GraduationCap,
  LayoutDashboard,
  Library,
  PlusCircle,
  Receipt,
  Search,
  UserCog,
  Users,
} from 'lucide-react';

// প্রতি role-এর sidebar menu। Route-গুলো পরের batch-এ বানানো হবে
export const navByRole = {
  student: [
    { href: '/dashboard/student', label: 'Overview', icon: LayoutDashboard },
    { href: '/dashboard/student/my-applications', label: 'My Applications', icon: ClipboardList },
    { href: '/dashboard/student/saved', label: 'Saved Tuitions', icon: BookmarkCheck },
    { href: '/tuitions', label: 'Browse Tuitions', icon: Search },
    { href: '/pricing', label: 'Upgrade to Pro', icon: CreditCard },
  ],
  tutor: [
    { href: '/dashboard/tutor', label: 'Overview', icon: LayoutDashboard },
    { href: '/dashboard/tutor/post-tuition', label: 'Post Tuition', icon: PlusCircle },
    { href: '/dashboard/tutor/my-tuitions', label: 'My Tuitions', icon: Library },
    { href: '/dashboard/tutor/applicants', label: 'Applicants', icon: Users },
    { href: '/pricing', label: 'Upgrade to Pro', icon: CreditCard },
  ],
  admin: [
    { href: '/dashboard/admin', label: 'Overview', icon: LayoutDashboard },
    { href: '/dashboard/admin/users', label: 'Users', icon: Users },
    { href: '/dashboard/admin/tuitions', label: 'Tuition Approval', icon: GraduationCap },
    { href: '/dashboard/admin/transactions', label: 'Transactions', icon: Receipt },
  ],
};

// সব role-এর জন্য একই account menu
export const accountNav = [{ href: '/dashboard/profile', label: 'Update Profile', icon: UserCog }];

export const roleHome = (role) => `/dashboard/${role}`;
