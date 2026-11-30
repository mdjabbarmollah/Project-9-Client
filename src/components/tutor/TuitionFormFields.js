'use client';

import { ImagePlus } from 'lucide-react';
import { CLASS_LEVELS, MODES, SUBJECTS } from '@/lib/constants';
import FormField from '@/components/common/FormField';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

const selectClass =
  'h-11 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

// Create ও Edit form-এর সব field এক জায়গায়
export default function TuitionFormFields({ register, errors, bannerPreview, bannerError, onBannerChange }) {
  return (
    <div className="space-y-6">
      <FormField id="title" label="Batch title" error={errors.title}>
        <Input id="title" placeholder="e.g. SSC Math Crash Course" className="h-11" {...register('title')} />
      </FormField>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="subject" label="Subject" error={errors.subject}>
          <select id="subject" className={selectClass} {...register('subject')}>
            <option value="">Select subject</option>
            {SUBJECTS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </FormField>

        <FormField id="classLevel" label="Class level" error={errors.classLevel}>
          <select id="classLevel" className={selectClass} {...register('classLevel')}>
            <option value="">Select class level</option>
            {CLASS_LEVELS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </FormField>

        <FormField id="mode" label="Mode" error={errors.mode}>
          <select id="mode" className={selectClass} {...register('mode')}>
            <option value="">Select mode</option>
            {MODES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </FormField>

        <FormField id="monthlyFee" label="Monthly fee (৳)" error={errors.monthlyFee}>
          <Input
            id="monthlyFee"
            type="number"
            inputMode="numeric"
            placeholder="3500"
            className="h-11"
            {...register('monthlyFee')}
          />
        </FormField>

        <FormField id="daysPerWeek" label="Days per week" error={errors.daysPerWeek}>
          <Input
            id="daysPerWeek"
            type="number"
            inputMode="numeric"
            placeholder="3"
            className="h-11"
            {...register('daysPerWeek')}
          />
        </FormField>

        <FormField id="location" label="Location" error={errors.location} hint="Area, or Online (Zoom)">
          <Input id="location" placeholder="e.g. Dhanmondi, Dhaka" className="h-11" {...register('location')} />
        </FormField>
      </div>

      <FormField id="description" label="Description" error={errors.description}>
        <Textarea
          id="description"
          rows={5}
          placeholder="Describe the syllabus, teaching style and schedule"
          {...register('description')}
        />
      </FormField>

      <div className="space-y-2">
        <p className="text-sm font-semibold text-foreground">Banner image</p>
        <label
          htmlFor="banner"
          className="flex cursor-pointer flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl border-2 border-dashed border-border bg-background p-4 text-center transition-colors hover:border-primary"
        >
          {bannerPreview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={bannerPreview} alt="Banner preview" className="h-48 w-full rounded-xl object-cover" />
          ) : (
            <>
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/30">
                <ImagePlus className="h-6 w-6 text-primary" />
              </span>
              <span className="text-sm font-semibold text-foreground">Click to choose a banner</span>
              <span className="text-xs text-muted-foreground">JPG, PNG or WEBP, up to 5MB</span>
            </>
          )}
        </label>
        <input id="banner" type="file" accept="image/*" className="sr-only" onChange={onBannerChange} />
        {bannerError && <p className="text-sm text-destructive">{bannerError}</p>}
      </div>
    </div>
  );
}
