import { z } from 'zod';
import { CLASS_LEVELS, MODES, SUBJECTS } from '@/lib/constants';

// Tuition create ও edit, দুই জায়গায় একই নিয়ম
export const tuitionSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, 'Title must be at least 5 characters')
    .max(120, 'Title is too long'),
  subject: z.enum(SUBJECTS, { message: 'Choose a subject' }),
  classLevel: z.enum(CLASS_LEVELS, { message: 'Choose a class level' }),
  mode: z.enum(MODES, { message: 'Choose Online or Offline' }),
  location: z.string().trim().min(3, 'Enter a location, e.g. Dhanmondi, Dhaka'),
  monthlyFee: z.coerce
    .number()
    .min(100, 'Fee must be at least ৳100')
    .max(100000, 'Fee looks too high'),
  daysPerWeek: z.coerce
    .number()
    .int('Days per week must be a whole number')
    .min(1, 'At least 1 day per week')
    .max(7, 'At most 7 days per week'),
  description: z
    .string()
    .trim()
    .min(20, 'Describe the batch in at least 20 characters')
    .max(1000, 'Keep the description under 1000 characters'),
});
