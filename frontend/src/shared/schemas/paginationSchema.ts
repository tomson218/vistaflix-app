import { z } from 'zod';
import { FIRST_PAGE } from '@/shared/constants/pagination';

// A page number read from the URL; anything that isn't a positive integer means the first page.
export const pageParamSchema = z.coerce.number().int().positive().catch(FIRST_PAGE);
