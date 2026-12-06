import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

// Articles carry a byline: author, first publication and the last substantive update.
// Pages without `published` (the hub) show no byline.
export const collections = {
    docs: defineCollection({
        loader: docsLoader(),
        schema: docsSchema({
            extend: z.object({
                author: z.string().default('Bartosz Kuriata'),
                published: z.coerce.date().optional(),
                updated: z.coerce.date().optional(),
            }),
        }),
    }),
};
