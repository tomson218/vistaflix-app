import { z } from 'zod';

// The "?order=12" filter on the tickets page: a positive order id.
export const orderIdParamSchema = z.coerce.number().int().positive();
