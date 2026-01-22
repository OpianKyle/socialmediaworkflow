import { z } from 'zod';
import { insertUserSchema, insertBrokerProfileSchema, insertLeadSchema, insertLeadNoteSchema, insertSocialPostSchema, insertAppointmentSchema, brokerProfiles, leads, leadNotes, socialPosts, appointments } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  auth: {
    register: {
      method: 'POST' as const,
      path: '/api/register',
      input: insertUserSchema,
      responses: {
        201: z.object({ id: z.number(), username: z.string(), role: z.string() }),
        400: errorSchemas.validation,
      },
    },
    login: {
      method: 'POST' as const,
      path: '/api/login',
      input: z.object({ username: z.string(), password: z.string() }),
      responses: {
        200: z.object({ id: z.number(), username: z.string(), role: z.string() }),
        401: z.object({ message: z.string() }),
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/logout',
      responses: {
        200: z.void(),
      },
    },
    me: {
      method: 'GET' as const,
      path: '/api/user',
      responses: {
        200: z.object({ id: z.number(), username: z.string(), role: z.string() }).nullable(),
      },
    },
  },
  brokers: {
    list: {
      method: 'GET' as const,
      path: '/api/brokers',
      responses: {
        200: z.array(z.custom<typeof brokerProfiles.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/brokers/:id',
      responses: {
        200: z.custom<typeof brokerProfiles.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    createProfile: {
      method: 'POST' as const,
      path: '/api/brokers/profile',
      input: insertBrokerProfileSchema,
      responses: {
        201: z.custom<typeof brokerProfiles.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    updateProfile: {
      method: 'PUT' as const,
      path: '/api/brokers/profile/:id',
      input: insertBrokerProfileSchema.partial().extend({ slug: z.string().optional() }),
      responses: {
        200: z.custom<typeof brokerProfiles.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
  leads: {
    create: {
      method: 'POST' as const,
      path: '/api/leads',
      input: insertLeadSchema,
      responses: {
        201: z.custom<typeof leads.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/leads',
      responses: {
        200: z.array(z.custom<typeof leads.$inferSelect>()),
      },
    },
    updateStatus: {
      method: 'PATCH' as const,
      path: '/api/leads/:id/status',
      input: z.object({ status: z.enum(["New", "Contacted", "In Progress", "Converted", "Lost"]) }),
      responses: {
        200: z.custom<typeof leads.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    addNote: {
      method: 'POST' as const,
      path: '/api/leads/:id/notes',
      input: z.object({ content: z.string() }),
      responses: {
        201: z.custom<typeof leadNotes.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    getNotes: {
      method: 'GET' as const,
      path: '/api/leads/:id/notes',
      responses: {
        200: z.array(z.custom<typeof leadNotes.$inferSelect>()),
      },
    },
    generateSocialPosts: {
      method: 'POST' as const,
      path: '/api/brokers/social-posts/generate',
      responses: {
        201: z.array(z.custom<typeof socialPosts.$inferSelect>()),
        400: errorSchemas.validation,
      },
    },
    getSocialPosts: {
      method: 'GET' as const,
      path: '/api/brokers/social-posts',
      responses: {
        200: z.array(z.custom<typeof socialPosts.$inferSelect>()),
      },
    },
  },
  appointments: {
    create: {
      method: 'POST' as const,
      path: '/api/appointments',
      input: insertAppointmentSchema,
      responses: {
        201: z.custom<typeof appointments.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/appointments',
      responses: {
        200: z.array(z.custom<typeof appointments.$inferSelect>()),
      },
    },
    updateStatus: {
      method: 'PATCH' as const,
      path: '/api/appointments/:id/status',
      input: z.object({ status: z.enum(["Pending", "Confirmed", "Cancelled", "Completed"]) }),
      responses: {
        200: z.custom<typeof appointments.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
