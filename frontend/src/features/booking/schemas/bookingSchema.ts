import { z } from 'zod';

// Route params are strings; screening ids must be positive integers.
export const screeningIdParamSchema = z.coerce.number().int().positive();
