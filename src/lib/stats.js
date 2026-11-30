import { apiFetch } from '@/lib/api';

// হোম পেজে দেখানো popular subject
export const POPULAR_SUBJECTS = ['Math', 'Physics', 'Chemistry', 'Programming', 'IELTS', 'English'];

// সব সংখ্যা একসাথে আনা হচ্ছে। total সংখ্যা backend থেকে আসে
async function loadStats() {
  const [approved, online, offline, ...subjectResults] = await Promise.all([
    apiFetch('/api/tuitions?limit=1'),
    apiFetch('/api/tuitions?mode=Online&limit=1'),
    apiFetch('/api/tuitions?mode=Offline&limit=1'),
    ...POPULAR_SUBJECTS.map((subject) =>
      apiFetch(`/api/tuitions?subject=${encodeURIComponent(subject)}&limit=1`)
    ),
  ]);

  const subjects = POPULAR_SUBJECTS.map((name, index) => ({
    name,
    count: subjectResults[index].total,
  }));

  return {
    approvedTuitions: approved.total,
    onlineBatches: online.total,
    offlineBatches: offline.total,
    subjectsCovered: subjects.filter((subject) => subject.count > 0).length,
    subjects,
  };
}

let statsRequest = null;

// একাধিক component একসাথে চাইলেও network request একবারই যাবে
export function getPlatformStats() {
  if (!statsRequest) {
    statsRequest = loadStats().catch((error) => {
      statsRequest = null;
      throw error;
    });
  }
  return statsRequest;
}
