import Link from 'next/link';
import { GraduationCap } from 'lucide-react';

// Navbar ও Footer-এ একই logo, শুধু রঙ আলাদা হয়
export default function Logo({ inverse = false }) {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <span
        className={`flex h-9 w-9 items-center justify-center rounded-xl shadow-sm ${inverse ? 'bg-accent text-accent-foreground' : 'bg-primary text-primary-foreground'
          }`}
      >
        <GraduationCap className="h-5 w-5" />
      </span>
      <span
        className={`text-lg font-extrabold tracking-tight ${inverse ? 'text-white' : 'text-foreground'}`}
      >
        Mentor<span className={inverse ? 'text-accent' : 'text-primary'}>Lagbe</span>
      </span>
    </Link>
  );
}