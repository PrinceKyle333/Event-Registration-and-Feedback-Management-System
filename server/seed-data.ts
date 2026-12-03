import bcrypt from 'bcryptjs';

export interface User {
  user_id: number;
  username: string;
  password: string; // bcrypt hash
  full_name: string;
  email: string;
  role: 'admin' | 'organizer' | 'student';
  student_id?: string | null;
  college_department?: string | null;
  status?: 'active' | 'inactive';
  last_login?: string | null;
  notifications_seen_at?: string | null;
  created_at: string;
}

export interface Admin {
  admin_id: number;
  username: string;
  password: string;
  full_name: string;
  email: string;
  last_login?: string | null;
  created_at: string;
}

export interface EventItem {
  event_id: number;
  event_name: string;
  event_date: string; // YYYY-MM-DD
  department: string;
  description: string;
  venue: string;
  start_time: string; // HH:mm:ss or HH:mm
  end_time: string;
  registration_deadline: string | null; // ISO string
  capacity: number;
  organizer_id: number | null;
  organizer_name?: string;
  approval_status: 'pending' | 'approved' | 'rejected';
  rejection_reason?: string | null;
  is_active: number; // 0 or 1 for evaluation
  admin_id: number | null;
  image_url?: string;
  created_at: string;
  updated_at: string;
}

export interface Registration {
  registration_id: number;
  event_id: number;
  user_id: number;
  registered_at: string;
  attendance_status: 'registered' | 'attended' | 'absent';
  attended_at: string | null;
  student_name?: string;
  student_id_number?: string;
  student_email?: string;
  college_department?: string;
  has_evaluated?: boolean;
}

export interface SurveySection {
  section_id: number;
  section_name: string;
  section_description: string;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface SurveyQuestion {
  question_id: number;
  section_id: number;
  question_text: string;
  is_required: boolean;
  created_at: string;
  updated_at: string;
}

export interface Evaluation {
  evaluation_id: number;
  event_id: number;
  participant_id: number | null; // stored internally to prevent duplicates; omitted in public anonymous reports
  registration_id: number | null;
  submit_date: string;
  comments: string | null;
}

export interface EvaluationResponse {
  response_id: number;
  evaluation_id: number;
  question_id: number;
  rating: number; // 1 to 5
}

export interface ActivityLog {
  log_id: number;
  user_id: number | null; // actor; null for anonymous actions such as evaluations
  actor_name: string;
  action: string; // e.g. event_approved, attendance_marked
  description: string;
  event_id: number | null;
  target_user_id: number | null; // user affected by the action, if any
  created_at: string;
}

export interface DatabaseState {
  users: User[];
  admins: Admin[];
  events: EventItem[];
  registrations: Registration[];
  survey_sections: SurveySection[];
  survey_questions: SurveyQuestion[];
  evaluations: Evaluation[];
  evaluation_responses: EvaluationResponse[];
  activity_logs: ActivityLog[];
}

/**
 * Starter accounts created on a fresh database (one per role).
 * Change these passwords after the first sign-in (Profile / User Management).
 */
export const STARTER_ACCOUNTS = [
  { username: 'admin', password: 'Admin@2026', full_name: 'System Administrator', email: 'admin@example.com', role: 'admin' as const, department: 'Administration' },
  { username: 'organizer', password: 'Organizer@2026', full_name: 'Event Organizer', email: 'organizer@example.com', role: 'organizer' as const, department: 'Events Office' },
  { username: 'student', password: 'Student@2026', full_name: 'Sample Participant', email: 'student@example.com', role: 'student' as const, department: 'General' },
];

/** Default evaluation template (editable later in Survey Management). */
const SURVEY_TEMPLATE: { name: string; description: string; questions: string[] }[] = [
  {
    name: 'Accommodation and Venue',
    description: 'Evaluation of the venue facilities and accessibility',
    questions: [
      'Was the venue easily accessible and clearly signposted?',
      'Was the accommodation (if provided) comfortable and clean?',
      'Were restroom facilities clean and well-maintained?',
      'Was the venue appropriate for the number of participants?',
      'Did you feel safe and secure throughout the event?',
    ],
  },
  {
    name: 'Spokesperson / Speaker Evaluation',
    description: 'Assessment of speaker performance and content delivery',
    questions: [
      'How would you rate the speaker/s knowledge and expertise?',
      'Was the speaker engaging and effective in delivering their message?',
      'Did the speaker encourage questions and interaction?',
      'Were the topics covered relevant and well-organized?',
      'Did the speaker stay on topic and manage time well?',
    ],
  },
  {
    name: 'Food and Refreshments',
    description: 'Feedback on catering and refreshments provided',
    questions: [
      'Were food and refreshments served on time?',
      'Was there a variety of food options available (e.g., vegetarian, halal)?',
      'How would you rate the quality and taste of the food?',
      'Were dietary needs or restrictions considered?',
      'Was the serving area clean and organized?',
    ],
  },
  {
    name: 'Event Coordination and Overall Experience',
    description: 'General satisfaction with event organization and experience',
    questions: [
      'Was the event schedule followed properly?',
      'Were event staff and volunteers helpful and courteous?',
      'How would you rate the overall flow and organization of the event?',
      'Did the event meet your expectations?',
      'Would you recommend this event to others or attend again?',
    ],
  },
];

/**
 * Builds the clean starting state: one account per role and the default survey
 * template. No events, registrations, evaluations or activity are created.
 */
export function buildSeedState(): DatabaseState {
  const now = new Date().toISOString();
  const hash = (pwd: string) => bcrypt.hashSync(pwd, 10);

  const users: User[] = STARTER_ACCOUNTS.map((a, idx) => ({
    user_id: idx + 1,
    username: a.username,
    password: hash(a.password),
    full_name: a.full_name,
    email: a.email,
    role: a.role,
    student_id: null,
    college_department: a.department,
    status: 'active',
    created_at: now,
  }));

  const admins: Admin[] = users
    .filter((u) => u.role === 'admin')
    .map((u, idx) => ({ admin_id: idx + 1, username: u.username, password: u.password, full_name: u.full_name, email: u.email, created_at: now }));

  const survey_sections: SurveySection[] = [];
  const survey_questions: SurveyQuestion[] = [];
  SURVEY_TEMPLATE.forEach((sec, sIdx) => {
    const section_id = sIdx + 1;
    survey_sections.push({ section_id, section_name: sec.name, section_description: sec.description, display_order: section_id, created_at: now, updated_at: now });
    for (const text of sec.questions) {
      survey_questions.push({ question_id: survey_questions.length + 1, section_id, question_text: text, is_required: true, created_at: now, updated_at: now });
    }
  });

  return {
    users,
    admins,
    events: [],
    registrations: [],
    survey_sections,
    survey_questions,
    evaluations: [],
    evaluation_responses: [],
    activity_logs: [],
  };
}
