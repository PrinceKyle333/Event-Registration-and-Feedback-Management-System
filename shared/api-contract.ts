/** Shared request contracts for the REST reference, explorer, and server validation. */
export type ApiRole = 'admin' | 'organizer' | 'student';
export type ApiMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
export interface Schema {
  type: 'object' | 'array' | 'string' | 'integer' | 'boolean';
  properties?: Record<string, Schema>;
  required?: string[];
  items?: Schema;
  enum?: (string | number)[];
  minimum?: number;
  maximum?: number;
  minLength?: number;
  maxLength?: number;
  minItems?: number;
  nullable?: boolean;
  pattern?: string;
  format?: string;
  description?: string;
  example?: unknown;
}
export interface ApiEndpoint {
  method: ApiMethod;
  path: string;
  group: string;
  summary: string;
  description: string;
  roles: ApiRole[]; // Empty means public; supplied tokens are still verified.
  body?: Schema;
  example?: Record<string, unknown>;
  query?: Record<string, Schema>;
  responseKey?: string;
  responseArray?: boolean;
  status: number;
  contentType?: string;
  destructive?: boolean;
}

const text = (maxLength = 255): Schema => ({ type: 'string', minLength: 1, maxLength });
const optionalText = (maxLength = 10000): Schema => ({ type: 'string', maxLength });
const id: Schema = { type: 'integer', minimum: 1, maximum: 2147483647 };
const object = (properties: Record<string, Schema>, required: string[] = []): Schema => ({ type: 'object', properties, ...(required.length ? { required } : {}) });
const roles: ApiRole[] = ['admin', 'organizer', 'student'];
const managers: ApiRole[] = ['admin', 'organizer'];
const accountFields = {
  username: text(50), password: text(72), full_name: text(100), email: text(100),
  role: { type: 'string', enum: roles } as Schema,
  student_id: { ...optionalText(50), nullable: true },
  college_department: { ...optionalText(100), nullable: true },
};
const profileFields = {
  full_name: accountFields.full_name, email: accountFields.email,
  student_id: accountFields.student_id, college_department: accountFields.college_department,
  passwordPlain: optionalText(72),
};
const eventFields: Record<string, Schema> = {
  event_name: text(), event_date: { ...text(10), format: 'date', pattern: '^\\d{4}-\\d{2}-\\d{2}$' },
  department: text(100), description: text(10000), venue: text(),
  start_time: { ...text(8), pattern: '^([01]\\d|2[0-3]):[0-5]\\d(:[0-5]\\d)?$' },
  end_time: { ...text(8), pattern: '^([01]\\d|2[0-3]):[0-5]\\d(:[0-5]\\d)?$' },
  registration_deadline: { type: 'string', nullable: true, pattern: '^\\d{4}-\\d{2}-\\d{2}[T ]([01]\\d|2[0-3]):[0-5]\\d(:[0-5]\\d)?$', description: 'Local event time, YYYY-MM-DDTHH:mm or YYYY-MM-DDTHH:mm:ss. Null means no deadline.' },
  capacity: id, image_url: optionalText(500),
};
const sectionFields = { section_name: text(), section_description: optionalText(), display_order: { type: 'integer', minimum: 0 } as Schema };
const questionFields = { section_id: id, question_text: text(10000), is_required: { type: 'boolean' } as Schema };
const eventExample = { event_name: 'CMU REST API Demonstration', event_date: '2026-12-15', department: 'CISC', description: 'Registration, attendance, and evaluation demonstration.', venue: 'CMU Convention Center', start_time: '08:00', end_time: '17:00', registration_deadline: null, capacity: 50 };

function endpoint(method: ApiMethod, path: string, group: string, summary: string, allowed: ApiRole[], options: Partial<ApiEndpoint> = {}): ApiEndpoint {
  return { method, path, group, summary, description: summary, roles: allowed, status: method === 'POST' ? 201 : 200, ...options };
}

export const apiEndpoints: ApiEndpoint[] = [
  endpoint('GET', '/api/health', 'System', 'Check API and database connectivity', [], { responseKey: 'status' }),
  endpoint('GET', '/api/openapi.json', 'System', 'Download the OpenAPI reference', []),
  endpoint('POST', '/api/auth/login', 'Authentication', 'Log in and receive a JWT', [], {
    status: 200, body: object({ username: text(50), password: text(72) }, ['username', 'password']),
    example: { username: 'student1', password: 'student123' }, responseKey: 'user',
    description: 'Returns message, token, and user. Send the token as Authorization: Bearer <token>. Tokens expire after eight hours by default.',
  }),
  endpoint('POST', '/api/auth/register', 'Authentication', 'Create a student or organizer account', [], {
    body: object({ ...accountFields, role: { type: 'string', enum: ['student', 'organizer'] } }, ['username', 'password', 'full_name', 'email']),
    example: { username: 'newstudent', password: 'ChangeThisPassword', full_name: 'Demo Student', email: 'student@example.test', role: 'student' }, responseKey: 'user',
    description: 'Self-registration cannot create administrators. Returns message, token, and user.',
  }),
  endpoint('GET', '/api/auth/me', 'Authentication', 'Read the signed-in account', roles, { responseKey: 'user' }),
  endpoint('PUT', '/api/users/profile', 'Authentication', 'Update your profile or password', roles, { body: object(profileFields), example: { full_name: 'Updated Name' }, responseKey: 'user', description: 'Only your profile fields are editable; role changes are ignored. Use passwordPlain to change your password.' }),
  endpoint('GET', '/api/users', 'Users', 'List accounts without password hashes', ['admin'], { responseKey: 'users', responseArray: true }),
  endpoint('POST', '/api/users', 'Users', 'Create an account and assign its role', ['admin'], { body: object(accountFields, ['username', 'password', 'full_name', 'email']), example: { username: 'neworganizer', password: 'ChangeThisPassword', full_name: 'Demo Organizer', email: 'organizer@example.test', role: 'organizer' }, responseKey: 'user' }),
  endpoint('PUT', '/api/users/{id}', 'Users', 'Update an account or role', ['admin'], { body: object({ ...profileFields, role: accountFields.role }), example: { role: 'organizer' }, responseKey: 'user' }),
  endpoint('PATCH', '/api/users/{id}/status', 'Users', 'Activate or deactivate an account', ['admin'], { responseKey: 'user', description: 'Toggles account status. Administrators cannot deactivate their own account.' }),
  endpoint('GET', '/api/events', 'Events', 'Browse and search events', [], {
    responseKey: 'events', responseArray: true,
    query: { all: { type: 'string', enum: ['true', 'false'] }, search: optionalText(), department: optionalText(100), organizer_id: id },
    description: 'Guests and students see approved events only. With all=true administrators see all events; organizers see approved events plus their own proposals.',
  }),
  endpoint('GET', '/api/events/{id}', 'Events', 'Read event details and live counts', [], { responseKey: 'event', description: 'Unapproved events are visible only to administrators and the owning organizer.' }),
  endpoint('POST', '/api/events', 'Events', 'Submit an event proposal', managers, { body: object(eventFields, ['event_name', 'event_date', 'department', 'description']), example: eventExample, responseKey: 'event', description: 'Organizer proposals start pending. Administrator-created events are approved. The owner comes from the JWT, never the request body.' }),
  endpoint('PUT', '/api/events/{id}', 'Events', 'Edit an event you manage', managers, { body: object(eventFields), example: { venue: 'CMU Auditorium' }, responseKey: 'event', description: 'Administrators or the owning organizer may edit descriptive fields. Approval and evaluation status use separate endpoints.' }),
  endpoint('PATCH', '/api/events/{id}/approval', 'Events', 'Approve or reject a proposal', ['admin'], { body: object({ status: { type: 'string', enum: ['approved', 'rejected'] }, rejection_reason: optionalText() }, ['status']), example: { status: 'approved' }, responseKey: 'event' }),
  endpoint('PATCH', '/api/events/{id}/status', 'Events', 'Open or close event evaluation', managers, { body: object({ is_active: { type: 'integer', enum: [0, 1] } }, ['is_active']), example: { is_active: 1 }, responseKey: 'event', description: 'Only administrators or the owning organizer can change evaluation status. Opening requires an approved event.' }),
  endpoint('DELETE', '/api/events/{id}', 'Events', 'Delete an event you manage', managers, { destructive: true, description: 'Administrators or the owning organizer only. Related registrations and evaluations are also deleted.' }),
  endpoint('POST', '/api/events/{id}/register', 'Registration and attendance', 'Register for an approved event', ['student'], { responseKey: 'registration', description: 'Uses the student ID from the JWT. Checks approval, deadline, capacity, and duplicates in a transaction. Rule failures return 400.' }),
  endpoint('GET', '/api/events/{id}/registrations', 'Registration and attendance', 'Read the participant roster', managers, { responseKey: 'registrations', responseArray: true, description: 'Administrators and the owning organizer only.' }),
  endpoint('GET', '/api/my-registrations', 'Registration and attendance', 'Read your registrations and attendance', roles, { responseKey: 'registrations', responseArray: true, description: 'Always uses the signed-in user; a supplied user_id does not select another account.' }),
  endpoint('PATCH', '/api/registrations/{id}/attendance', 'Registration and attendance', 'Mark attendance', managers, { body: object({ attendance_status: { type: 'string', enum: ['registered', 'attended', 'absent'] } }, ['attendance_status']), example: { attendance_status: 'attended' }, responseKey: 'registration', description: 'Administrators and the owning event organizer only.' }),
  endpoint('DELETE', '/api/registrations/{id}', 'Registration and attendance', 'Cancel a registration', roles, { destructive: true, description: 'The student who registered, the owning organizer, or an administrator. Also removes any evaluation linked to this registration.' }),
  endpoint('GET', '/api/survey/sections', 'Survey and evaluation', 'Read sections and their questions', roles, { responseKey: 'sections', responseArray: true }),
  endpoint('POST', '/api/survey/sections', 'Survey and evaluation', 'Create a survey section', ['admin'], { body: object(sectionFields, ['section_name']), example: { section_name: 'Additional Feedback', section_description: 'Additional event questions' }, responseKey: 'section' }),
  endpoint('PUT', '/api/survey/sections/{id}', 'Survey and evaluation', 'Update a survey section', ['admin'], { body: object(sectionFields), example: { section_description: 'Updated description' }, responseKey: 'section' }),
  endpoint('POST', '/api/survey/questions', 'Survey and evaluation', 'Create a survey question', ['admin'], { body: object(questionFields, ['section_id', 'question_text']), example: { section_id: 1, question_text: 'The venue was accessible.', is_required: true }, responseKey: 'question' }),
  endpoint('PUT', '/api/survey/questions/{id}', 'Survey and evaluation', 'Update a survey question', ['admin'], { body: object(questionFields), example: { question_text: 'The venue was comfortable.' }, responseKey: 'question' }),
  endpoint('DELETE', '/api/survey/questions/{id}', 'Survey and evaluation', 'Delete a survey question', ['admin'], { destructive: true, description: 'Deleting a question also deletes its stored ratings through the database foreign key.' }),
  endpoint('POST', '/api/events/{id}/evaluations', 'Survey and evaluation', 'Submit an attendee evaluation', ['student'], {
    body: object({ comments: { ...optionalText(), nullable: true }, responses: { type: 'array', minItems: 1, items: object({ question_id: id, rating: { type: 'integer', minimum: 1, maximum: 5 } }, ['question_id', 'rating']) } }, ['responses']),
    example: { comments: 'Well organized.', responses: Array.from({ length: 20 }, (_, index) => ({ question_id: index + 1, rating: 5 })) },
    responseKey: 'evaluation_id', description: 'Requires an approved event with evaluation open and confirmed attendance. Answer every currently required question exactly once, using integer ratings 1–5. Fetch current question IDs from GET /api/survey/sections. A second evaluation returns 400. All ratings save in one transaction.',
  }),
  endpoint('GET', '/api/my-evaluations', 'Survey and evaluation', 'Read your feedback history', roles, { responseKey: 'evaluations', responseArray: true }),
  endpoint('GET', '/api/events/{id}/evaluation-report', 'Reports', 'Read an anonymous evaluation report', managers, { responseKey: 'report', description: 'Administrators and the owning organizer only. Includes section means, response rate, and anonymous comments without participant identity.' }),
  endpoint('GET', '/api/admin/dashboard', 'Reports', 'Read public campus-wide totals', [], { responseKey: 'stats' }),
  endpoint('GET', '/api/reports/events', 'Reports', 'Read event attendance and evaluation statistics', managers, { responseKey: 'events', responseArray: true, description: 'Organizers see only their own events; administrators see all events.' }),
  endpoint('GET', '/api/reports/registrations', 'Reports', 'Read registration statistics by department', ['admin'], { responseKey: 'departmentStats', responseArray: true }),
  endpoint('GET', '/api/reports/evaluations', 'Reports', 'Read evaluation counts and average ratings', ['admin'], { responseKey: 'evaluation_summary', responseArray: true }),
  endpoint('GET', '/api/reports/rankings', 'Reports', 'Read event satisfaction rankings', ['admin'], { responseKey: 'rankings', responseArray: true }),
  endpoint('GET', '/api/activity', 'Activity', 'Read activity and notifications for your account', roles, { responseKey: 'logs', responseArray: true, query: { limit: { type: 'integer', minimum: 1, maximum: 500 } }, description: 'Administrators see all logs; organizers see their own actions and event activity; students see their own records. Default limit: 20.' }),
  endpoint('PATCH', '/api/activity/seen', 'Activity', 'Mark your notifications as read', roles, { responseKey: 'notifications_seen_at' }),
  endpoint('GET', '/api/system/export-sql', 'System', 'Download a database backup', ['admin'], { contentType: 'application/sql', description: 'Downloads the schema and live database records as SQL. Requires an administrator Bearer token.' }),
  endpoint('POST', '/api/system/reset-demo', 'System', 'Reset all data to the demo dataset', ['admin'], { status: 200, destructive: true, description: 'Deletes all current records and restores demo data. Use only on a disposable demonstration database.' }),
];

export function createOpenApiDocument() {
  const paths: Record<string, Record<string, unknown>> = {};
  for (const ep of apiEndpoints) {
    const parameters: unknown[] = ep.path.includes('{id}') ? [{ name: 'id', in: 'path', required: true, schema: id, description: 'ID of the resource in the URL.' }] : [];
    for (const [name, schema] of Object.entries(ep.query || {})) parameters.push({ name, in: 'query', required: false, schema });
    const valueSchema = ep.responseArray ? { type: 'array', items: { type: 'object' } } :
      ep.responseKey === 'evaluation_id' ? id :
      ['status', 'notifications_seen_at'].includes(ep.responseKey || '') ? { type: 'string' } : { type: 'object' };
    const properties: Record<string, unknown> = ep.responseKey ? { [ep.responseKey]: valueSchema } : {};
    if (ep.path === '/api/auth/login' || ep.path === '/api/auth/register') properties.token = { type: 'string', description: 'Signed JWT for subsequent Authorization: Bearer requests.' };
    if (ep.path === '/api/activity') properties.notifications_seen_at = { type: 'string', nullable: true };
    if (ep.path === '/api/health') properties.database = { type: 'string', enum: ['connected'] };
    const responseSchema = ep.contentType ? { type: 'string' } : { type: 'object', properties, ...(ep.responseKey ? { required: [ep.responseKey] } : {}) };
    const responses: Record<string, unknown> = {
      [ep.status]: { description: ep.status === 201 ? 'Created' : 'Success', content: { [ep.contentType || 'application/json']: { schema: responseSchema } } },
    };
    for (const [code, description] of Object.entries({ 400: 'Invalid input or business rule failure (including duplicates)', 401: 'Missing, malformed, invalid, or expired token', 403: 'Wrong role, wrong owner, or deactivated account', 404: 'Resource or endpoint not found', 500: 'Unexpected server or database error' })) {
      responses[code] = { description, content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } };
    }
    if (ep.path === '/api/health') responses['503'] = { description: 'Database unavailable', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } };
    paths[ep.path] ||= {};
    paths[ep.path][ep.method.toLowerCase()] = {
      tags: [ep.group], summary: ep.summary, description: ep.description,
      operationId: ep.method.toLowerCase() + ep.path.replace(/[^a-zA-Z0-9]/g, '_'),
      security: ep.roles.length ? [{ bearerAuth: [] }] : [], 'x-roles': ep.roles,
      parameters, ...(ep.body ? { requestBody: { required: true, content: { 'application/json': { schema: ep.body, example: ep.example } } } } : {}), responses,
    };
  }
  return {
    openapi: '3.0.3', info: { title: 'CMU Event Registration and Feedback REST API', version: '1.0.0', description: 'Internal REST integration described in the SIA paper. All paths use the same origin as the React application. Logout removes the JWT on the client. CSV exports and printing are performed by the frontend using API report data.' },
    servers: [{ url: '/' }], paths,
    components: { securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } }, schemas: { Error: object({ error: text() }, ['error']) } },
  };
}
