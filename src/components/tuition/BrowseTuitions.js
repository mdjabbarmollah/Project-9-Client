'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { RotateCcw, Search } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { CLASS_LEVELS, MODES, PAGE_SIZE, SUBJECTS } from '@/lib/constants';
import TuitionCard, { TuitionCardSkeleton } from '@/components/tuition/TuitionCard';
import EmptyState from '@/components/common/EmptyState';
import Pagination from '@/components/common/Pagination';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const ALL = 'all';

const withAll = (label, list) => [
  { label, value: ALL },
  ...list.map((item) => ({ label: item, value: item })),
];

const subjectItems = withAll('All subjects', SUBJECTS);
const classItems = withAll('All class levels', CLASS_LEVELS);
const modeItems = withAll('Online & Offline', MODES);

// একটা dropdown filter
function FilterSelect({ label, items, value, onChange }) {
  return (
    <Select items={items} value={value || ALL} onValueChange={onChange}>
      <SelectTrigger className="h-11 w-full" aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export default function BrowseTuitions() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // সব filter URL থেকে আসে, তাই link share বা refresh করলেও অবস্থা থাকে
  const search = searchParams.get('search') || '';
  const subject = searchParams.get('subject') || '';
  const classLevel = searchParams.get('classLevel') || '';
  const mode = searchParams.get('mode') || '';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  const [searchInput, setSearchInput] = useState(search);
  const [result, setResult] = useState(null);
  const [status, setStatus] = useState('loading');
  const [reloadKey, setReloadKey] = useState(0);

  // Timer-এর ভেতরে সবচেয়ে নতুন URL পড়ার জন্য
  const latestParams = useRef(searchParams);
  useEffect(() => {
    latestParams.current = searchParams;
  }, [searchParams]);

  // URL থেকে search বদলালে search box-এর লেখাও মিলিয়ে নেওয়া হয়
  useEffect(() => {
    // Keep the input in sync when the URL changes (back/forward or reset).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSearchInput((prev) => (prev.trim() === search ? prev : search));
  }, [search]);

  // URL-এর একটা বা একাধিক অংশ বদলানো। ভ্যালি "all" বা খালি হলে সেই অংশ মুছে যাবে
  function updateParams(changes) {
    const params = new URLSearchParams(latestParams.current.toString());
    Object.entries(changes).forEach(([key, value]) => {
      if (value && value !== ALL) params.set(key, value);
      else params.delete(key);
    });
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  // Typing বন্ধ হওয়ার ০.৪৫ সেকেন্ড পরে live search চালু হবে
  useEffect(() => {
    const timer = setTimeout(() => {
      const trimmed = searchInput.trim();
      const currentSearch = new URLSearchParams(window.location.search).get('search') || '';
      if (trimmed !== currentSearch) {
        updateParams({ search: trimmed, page: '' });
      }
    }, 450);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  // Backend থেকে filter ও page অনুযায়ী টিউশন আনা
  useEffect(() => {
    let active = true;

    const query = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
    if (search) query.set('search', search);
    if (subject) query.set('subject', subject);
    if (classLevel) query.set('classLevel', classLevel);
    if (mode) query.set('mode', mode);

    // Show the skeleton while the new filter/page request is in flight.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStatus('loading');
    apiFetch(`/api/tuitions?${query.toString()}`)
      .then((data) => {
        if (active) {
          setResult(data);
          setStatus('ready');
        }
      })
      .catch(() => {
        if (active) setStatus('error');
      });

    return () => {
      active = false;
    };
  }, [search, subject, classLevel, mode, page, reloadKey]);

  function handleSearchSubmit(event) {
    event.preventDefault();
    updateParams({ search: searchInput.trim(), page: '' });
  }

  function handleReset() {
    setSearchInput('');
    router.replace(pathname, { scroll: false });
  }

  function handlePageChange(nextPage) {
    updateParams({ page: String(nextPage) });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div>
      <div className="mb-8 space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">Browse Tuitions</h1>
        <p className="text-muted-foreground">
          Find approved batches and mentorship sessions by subject, class level and mode.
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
        <form
          onSubmit={handleSearchSubmit}
          className="grid gap-3 md:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_1fr_auto]"
        >
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search by title or subject"
              className="h-11 pl-9"
              aria-label="Search tuitions"
            />
          </div>

          <FilterSelect
            label="Subject"
            items={subjectItems}
            value={subject}
            onChange={(value) => updateParams({ subject: value, page: '' })}
          />

          <FilterSelect
            label="Class level"
            items={classItems}
            value={classLevel}
            onChange={(value) => updateParams({ classLevel: value, page: '' })}
          />

          <FilterSelect
            label="Mode"
            items={modeItems}
            value={mode}
            onChange={(value) => updateParams({ mode: value, page: '' })}
          />

          <div className="flex gap-2">
            <Button type="submit" className="h-11 flex-1 xl:flex-none">
              Search
            </Button>
            <Button type="button" variant="outline" className="h-11" onClick={handleReset}>
              <RotateCcw className="h-4 w-4" />
              Reset
            </Button>
          </div>
        </form>
      </div>

      {status === 'ready' && result && (
        <p className="mt-6 text-sm text-muted-foreground">
          Showing <span className="font-semibold text-foreground">{result.tuitions.length}</span> of{' '}
          <span className="font-semibold text-foreground">{result.total}</span> tuitions
        </p>
      )}

      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {status === 'loading' &&
          Array.from({ length: PAGE_SIZE }).map((_, index) => <TuitionCardSkeleton key={index} />)}

        {status === 'ready' &&
          result.tuitions.map((tuition) => <TuitionCard key={tuition._id} tuition={tuition} />)}
      </div>

      {status === 'ready' && result.tuitions.length === 0 && (
        <EmptyState
          title="No tuitions match your filters"
          description="Try a different subject, class level or mode, or reset the filters."
          action={
            <Button variant="outline" onClick={handleReset}>
              Reset filters
            </Button>
          }
        />
      )}

      {status === 'error' && (
        <EmptyState
          title="Could not load tuitions"
          description="Make sure the backend server is running on port 5000, then try again."
          action={
            <Button variant="outline" onClick={() => setReloadKey((key) => key + 1)}>
              Try again
            </Button>
          }
        />
      )}

      {status === 'ready' && result.totalPages > 1 && (
        <Pagination page={page} totalPages={result.totalPages} onChange={handlePageChange} />
      )}
    </div>
  );
}
