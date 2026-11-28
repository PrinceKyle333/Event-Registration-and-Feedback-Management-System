import type { RequestHandler } from 'express';
import { apiEndpoints, type Schema } from '../shared/api-contract.ts';

function validate(value: unknown, schema: Schema, field: string): string | null {
  if (value === null && schema.nullable) return null;
  if (schema.type === 'object') {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return `${field} must be a JSON object`;
    const record = value as Record<string, unknown>;
    for (const key of schema.required || []) if (record[key] === undefined) return `${field}.${key} is required`;
    for (const [key, child] of Object.entries(schema.properties || {})) {
      if (record[key] !== undefined) {
        const error = validate(record[key], child, `${field}.${key}`);
        if (error) return error;
      }
    }
  } else if (schema.type === 'array') {
    if (!Array.isArray(value) || value.length < (schema.minItems || 0)) return `${field} must be an array with at least ${schema.minItems || 0} item(s)`;
    for (let index = 0; index < value.length; index++) {
      const error = validate(value[index], schema.items!, `${field}[${index}]`);
      if (error) return error;
    }
  } else if (schema.type === 'integer') {
    if (!Number.isSafeInteger(value)) return `${field} must be an integer`;
    if (schema.minimum !== undefined && (value as number) < schema.minimum) return `${field} must be at least ${schema.minimum}`;
    if (schema.maximum !== undefined && (value as number) > schema.maximum) return `${field} must be at most ${schema.maximum}`;
  } else if (schema.type === 'string') {
    if (typeof value !== 'string') return `${field} must be a string`;
    if (value.trim().length < (schema.minLength || 0)) return `${field} must not be empty`;
    if (schema.maxLength !== undefined && value.length > schema.maxLength) return `${field} must be at most ${schema.maxLength} characters`;
    if (schema.pattern && !new RegExp(schema.pattern).test(value)) return `${field} has an invalid format`;
    if (schema.format === 'date' || field === 'body.registration_deadline') {
      const date = value.slice(0, 10);
      const parsed = new Date(`${date}T00:00:00Z`);
      if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) return `${field} must contain a valid calendar date`;
    }
  } else if (typeof value !== 'boolean') return `${field} must be a boolean`;
  if (schema.enum && !schema.enum.includes(value as string | number)) return `${field} must be one of: ${schema.enum.join(', ')}`;
  return null;
}

const routes = apiEndpoints.map(endpoint => ({ endpoint, pattern: new RegExp('^' + endpoint.path.replace('/api', '').replace('{id}', '[^/]+').replace('.', '\\.') + '/?$', 'i') }));

export const validateApiRequest: RequestHandler = (req, res, next) => {
  const endpoint = routes.find(route => route.endpoint.method === req.method && route.pattern.test(req.path))?.endpoint;
  if (!endpoint) return next();
  // Preserve authorization responses before inspecting protected request bodies.
  if (endpoint.roles.length && !req.user) return res.status(401).json({ error: 'Authentication required. Please log in.' });
  if (endpoint.roles.length && !endpoint.roles.includes(req.user!.role)) return res.status(403).json({ error: 'Access denied for your role.' });
  if (endpoint.body) {
    if (!req.is('application/json')) return res.status(400).json({ error: 'Send this request with Content-Type: application/json.' });
    const error = validate(req.body, endpoint.body, 'body');
    if (error) return res.status(400).json({ error });
  }
  for (const [key, schema] of Object.entries(endpoint.query || {})) {
    if (req.query[key] === undefined) continue;
    const raw = req.query[key];
    if (typeof raw !== 'string') return res.status(400).json({ error: `query.${key} must have a single value` });
    const value = schema.type === 'integer' && /^\d+$/.test(raw) ? Number(raw) : raw;
    const error = validate(value, schema, `query.${key}`);
    if (error) return res.status(400).json({ error });
  }
  next();
};
