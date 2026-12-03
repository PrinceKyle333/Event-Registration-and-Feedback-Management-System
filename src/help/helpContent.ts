/**
 * Help content: the step-by-step "Getting started" guide for each role and the
 * FAQ shown at the bottom of every page. Edit the text here; no code changes needed.
 */
import { User } from '../types';

export interface GuideStep {
  title: string;
  /** Short explanation of why this step matters. */
  intro: string;
  /** "Click this to do this" instructions, in order. */
  actions: string[];
  /** Sidebar page to open for this step (highlighted while the step is shown). */
  module: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export const GETTING_STARTED: Record<User['role'], GuideStep[]> = {
  admin: [
    {
      title: 'Welcome, Administrator',
      intro: 'You run the whole system: accounts, event approvals, the evaluation survey and reports. This guide walks you through the first setup. You can reopen it any time from the Help button (?) at the top right.',
      actions: [
        'The left sidebar lists every page you can open.',
        'The Dashboard shows live totals and charts. It starts empty until events are created.',
        'Click "Next" to continue, or "Open this page" to jump to the page for each step.',
      ],
      module: 'admin-dashboard',
    },
    {
      title: 'Secure your account',
      intro: 'The system comes with starter accounts. Change the starter password before anyone else uses the system.',
      actions: [
        'Open MY PROFILE in the sidebar.',
        'Update your full name and email address.',
        'Type a new password in "Change Password" and click "Save Profile Information".',
      ],
      module: 'my-profile',
    },
    {
      title: 'Create accounts for your team',
      intro: 'Participants can sign up on their own from the sign-in page. Organizer and administrator accounts are usually created by you.',
      actions: [
        'Open USER MANAGEMENT.',
        'Click "+ Add User Account".',
        'Fill in the name, username, email and a temporary password, choose the role, then click "Create Account".',
        'Give the person their username and temporary password; they can change it in My Profile.',
        'Use "Deactivate" to block an account without deleting its history.',
      ],
      module: 'admin-users',
    },
    {
      title: 'Review the evaluation survey',
      intro: 'Attendees answer this survey after an event. It comes with four default sections that you can adjust to fit your events.',
      actions: [
        'Open EVENTS → SURVEY MANAGEMENT.',
        'To add a question, choose a section, type the question and click "+ Add Question".',
        'Click "Delete" next to a question you do not need.',
      ],
      module: 'admin-surveys',
    },
    {
      title: 'Create or approve events',
      intro: 'Events you create are published right away. Events proposed by organizers wait for your approval.',
      actions: [
        'To publish an event yourself, open EVENT MANAGEMENT and click "+ Create Event".',
        'To review proposals, open EVENT APPROVAL and look at the Pending tab.',
        'Click "Approve & Publish" to make an event visible to participants, or "Reject Proposal" and enter a reason.',
      ],
      module: 'admin-approval',
    },
    {
      title: 'Track attendance and open evaluations',
      intro: 'Only attendees marked present can evaluate an event, and only while its evaluation is open.',
      actions: [
        'In EVENT MANAGEMENT, click "Roster" on an event to mark participants present or absent.',
        'Click the Evaluation Active button to open or close the survey for that event.',
      ],
      module: 'admin-events',
    },
    {
      title: 'Read the reports',
      intro: 'Reports update live as people register, attend and submit evaluations.',
      actions: [
        'Open REPORTS → EVALUATION REPORTS to see rankings, rating charts and comments for each event.',
        'Use "Export CSV" to download the data or "Print Report" to print or save it as a PDF.',
        'Open REGISTRATION REPORTS for attendance charts by department.',
      ],
      module: 'admin-eval-reports',
    },
    {
      title: 'Keep an eye on activity',
      intro: 'Every important action (approvals, registrations, attendance, account changes) is recorded.',
      actions: [
        'Open ACTIVITY LOGS to search the full history.',
        'The bell icon at the top shows recent activity and new notifications.',
      ],
      module: 'admin-logs',
    },
  ],
  organizer: [
    {
      title: 'Welcome, Organizer',
      intro: 'You plan events, manage who registers, take attendance and read the feedback. You can reopen this guide any time from the Help button (?) at the top right.',
      actions: [
        'The Dashboard shows your events and totals. It starts empty until you create an event.',
        'Click "Next" to continue, or "Open this page" to jump to the page for each step.',
      ],
      module: 'org-dashboard',
    },
    {
      title: 'Propose your first event',
      intro: 'An administrator reviews each proposal before participants can see it.',
      actions: [
        'Click "Propose New Event" at the top of any organizer page.',
        'Enter the name, date, department, venue, times, registration deadline, capacity and description.',
        'Click submit. The event appears with the status PENDING.',
      ],
      module: 'org-events',
    },
    {
      title: 'Check the approval status',
      intro: 'You are notified (bell icon) when an administrator approves or rejects your event.',
      actions: [
        'Open EVENTS → EVENT STATUS.',
        'Use the filter buttons to see Pending, Approved or Rejected events.',
        'Rejected events show the reason given by the administrator.',
      ],
      module: 'org-status',
    },
    {
      title: 'See who registered',
      intro: 'Once approved, participants can register until the deadline or until the event is full.',
      actions: [
        'Open PARTICIPANTS → REGISTRATIONS.',
        'Pick your event from the dropdown and search by name, ID or email.',
        'Click "Export CSV Roster" to download the list.',
      ],
      module: 'org-registrations',
    },
    {
      title: 'Take attendance on the day',
      intro: 'Only participants marked present can evaluate the event.',
      actions: [
        'Open PARTICIPANTS → ATTENDANCE and choose the event.',
        'Click "Mark Present ✓" for each participant who arrived, or "Mark Absent".',
        'Use "Mark All Present" if everyone attended.',
      ],
      module: 'org-attendance',
    },
    {
      title: 'Open the evaluation',
      intro: 'Attendees can submit the survey only while the evaluation is open.',
      actions: [
        'Open EVENTS → EVENT MANAGEMENT.',
        'Click the evaluation button on your event to switch it to open. Click it again to close it.',
      ],
      module: 'org-events',
    },
    {
      title: 'Read feedback and export reports',
      intro: 'Ratings and comments are anonymous and update as attendees submit them.',
      actions: [
        'Open REPORTS → FEEDBACK & EVALUATION to see the rating charts and comments for an event.',
        'Open EVENT REPORTS for charts across all your events and CSV downloads.',
      ],
      module: 'org-evaluations',
    },
    {
      title: 'Update your profile',
      intro: 'Keep your contact details current and change any temporary password.',
      actions: ['Open MY PROFILE, edit your details or password, and click "Save Profile Information".'],
      module: 'my-profile',
    },
  ],
  student: [
    {
      title: 'Welcome!',
      intro: 'Here you can find events, register, check your attendance and give feedback. You can reopen this guide any time from the Help button (?) at the top right.',
      actions: ['Click "Next" to continue, or "Open this page" to jump to the page for each step.'],
      module: 'stu-listing',
    },
    {
      title: 'Find an event and register',
      intro: 'Only events approved by an administrator are listed.',
      actions: [
        'Open EVENT LISTING.',
        'Click "View Details →" on an event to read the description, venue and deadline.',
        'Click "Register". The button changes to "Registered ✓".',
      ],
      module: 'stu-listing',
    },
    {
      title: 'Check your registrations',
      intro: 'All the events you signed up for are listed in one place.',
      actions: ['Open MY EVENTS → MY REGISTRATIONS to see dates, times, venues and status.'],
      module: 'stu-my-registrations',
    },
    {
      title: 'Attend and get checked in',
      intro: 'On the day, the organizer marks you present. This unlocks the evaluation.',
      actions: ['Open MY EVENTS → ATTENDANCE STATUS to see whether you are marked present.'],
      module: 'stu-attendance',
    },
    {
      title: 'Evaluate the event',
      intro: 'Your answers are anonymous: organizers see totals and comments, never your name.',
      actions: [
        'Open FEEDBACK → EVENT EVALUATION.',
        'Click "Start Survey →" on the event (available once the organizer opens the evaluation).',
        'Rate each question from 1 (Very Poor) to 5 (Excellent), add an optional comment, and submit.',
      ],
      module: 'stu-evaluations',
    },
    {
      title: 'Review your history and profile',
      intro: 'Keep track of the feedback you gave and keep your account details up to date.',
      actions: [
        'FEEDBACK HISTORY lists every evaluation you submitted.',
        'PROFILE MANAGEMENT lets you change your name, email, department or password.',
      ],
      module: 'stu-history',
    },
  ],
};

const ACCOUNT_FAQ: FaqItem[] = [
  { q: 'How do I change my password?', a: 'Open your profile page (My Profile or Profile Management in the sidebar), type a new password in "Change Password", and click "Save Profile Information".' },
  { q: 'How do I sign out?', a: 'Click your name at the bottom of the sidebar, then click "Sign Out".' },
  { q: 'Where can I see the step-by-step guide again?', a: 'Click the Help button (?) at the top right of the screen and choose "Getting started guide".' },
];

export const PAGE_FAQ: Record<string, FaqItem[]> = {
  // ---------------- Administrator ----------------
  'admin-dashboard': [
    { q: 'Why is the dashboard empty?', a: 'All figures and charts come from real data. They fill in as soon as events are created and participants register, attend and evaluate.' },
    { q: 'What does "Evaluation Completion" mean?', a: 'The share of attendees (people marked present) who have submitted the evaluation survey.' },
    { q: 'Can I approve an event from here?', a: 'Yes. Events waiting for review appear under "Awaiting Approval" with an Approve button. Use the Event Approval page to reject with a reason.' },
  ],
  'admin-users': [
    { q: 'How do I add an organizer or another administrator?', a: 'Click "+ Add User Account", fill in the form, pick the role and click "Create Account". Share the username and temporary password with the person.' },
    { q: 'Can participants create their own accounts?', a: 'Yes. Anyone can click "Sign In" → "Need a new account? Register here" on the start page and choose "Student / Participant" or "Event Organizer". Administrator accounts can only be created here.' },
    { q: 'What happens when I deactivate an account?', a: 'The person can no longer sign in. Their registrations and history are kept, and you can click "Activate" to restore access.' },
    { q: 'Can I deactivate my own account?', a: 'No. This prevents locking yourself out. Another administrator can do it.' },
  ],
  'admin-logs': [
    { q: 'What is recorded in the activity log?', a: 'Account creation and changes, event proposals, approvals, rejections, registrations, attendance updates, evaluation openings and submitted evaluations.' },
    { q: 'Why does an evaluation show "Anonymous participant"?', a: 'Evaluations are logged without the participant\'s identity to keep feedback anonymous.' },
  ],
  'admin-approval': [
    { q: 'Who sees an event after I approve it?', a: 'Approved events appear in the participants\' Event Listing and on the public start page, and registration opens immediately.' },
    { q: 'Can I undo an approval?', a: 'Yes. In the Approved tab click "Revoke Approval" and enter a reason. The event is hidden from participants.' },
    { q: 'Does the organizer know why an event was rejected?', a: 'Yes. The reason you enter is shown on the organizer\'s Event Status page and in their notifications.' },
  ],
  'admin-events': [
    { q: 'What does "Evaluation Active" do?', a: 'When it is Active (Open), attendees marked present can submit the survey. Set it to Inactive (Closed) to stop accepting feedback.' },
    { q: 'How do I mark attendance?', a: 'Click "Roster" on the event and mark each participant present or absent.' },
    { q: 'What happens when I delete an event?', a: 'The event, its registrations and its evaluations are permanently removed. This cannot be undone, so export reports first if you need them.' },
  ],
  'admin-surveys': [
    { q: 'Does changing the survey affect evaluations already submitted?', a: 'Existing answers are kept. Deleting a question removes its answers from reports, so delete only questions you no longer need.' },
    { q: 'What rating scale is used?', a: '1 = Very Poor, 2 = Poor, 3 = Fair, 4 = Good, 5 = Excellent. Averages are interpreted from Very Unsatisfactory (below 1.50) to Excellent (4.50 and above).' },
    { q: 'Can I use different questions for different events?', a: 'Not at the moment. All events share one survey, so keep questions general enough to fit your events.' },
  ],
  'admin-eval-reports': [
    { q: 'How is the overall score calculated?', a: 'It is the average of every 1–5 rating submitted for the event. Section scores average only the questions in that section.' },
    { q: 'How do I save a report as PDF?', a: 'Click "Print Report" and choose "Save as PDF" as the printer.' },
    { q: 'Why does an event show no data?', a: 'No attendee has submitted an evaluation yet. Check that attendance was marked and the evaluation is open.' },
    { q: 'Can I see who gave a rating?', a: 'No. Evaluations are anonymous; reports show only totals, averages and comments.' },
  ],
  'admin-reg-reports': [
    { q: 'Where do the department names come from?', a: 'From the department entered on each event. Registrations are counted under the event\'s department.' },
    { q: 'What does "Not yet marked" mean in the chart?', a: 'Participants who registered but have not been marked present or absent yet.' },
    { q: 'How is the turnout rate calculated?', a: 'Confirmed present ÷ total registered for that department.' },
  ],

  // ---------------- Organizer ----------------
  'org-dashboard': [
    { q: 'Why is my dashboard empty?', a: 'It only shows events you created. Click "Propose New Event" to submit your first one.' },
    { q: 'How will I know when my event is approved?', a: 'You get a notification (bell icon at the top), and the status changes to APPROVED on the Event Status page.' },
  ],
  'org-events': [
    { q: 'Why can\'t participants see my event?', a: 'It is still waiting for administrator approval, or it was rejected. Check the Event Status page.' },
    { q: 'How do I open the evaluation survey?', a: 'Click the evaluation button on your event to switch it to open. Attendees marked present can then submit feedback.' },
    { q: 'What happens when the event is full?', a: 'Registration stops automatically once the number of registrations reaches the capacity you set.' },
  ],
  'org-status': [
    { q: 'What do the statuses mean?', a: 'Pending: waiting for an administrator. Approved: visible and open for registration. Rejected: not published; the reason is shown on the event.' },
    { q: 'My event was rejected. What now?', a: 'Read the reason, then submit a new proposal with the changes requested, or contact your administrator.' },
  ],
  'org-registrations': [
    { q: 'Can I export the list of participants?', a: 'Yes. Choose the event and click "Export CSV Roster". The file opens in Excel or Google Sheets.' },
    { q: 'Can I add someone who did not register?', a: 'No. Participants must register themselves from their own account so their attendance and feedback are linked correctly.' },
  ],
  'org-attendance': [
    { q: 'Why does attendance matter?', a: 'Only participants marked present can submit an evaluation, and attendance is used in the turnout reports.' },
    { q: 'I marked someone by mistake. Can I fix it?', a: 'Yes. Click the button again to switch between present and absent.' },
  ],
  'org-evaluations': [
    { q: 'Why is there no feedback yet?', a: 'Feedback appears only after attendees are marked present, the evaluation is open, and they submit the survey.' },
    { q: 'Can I see who wrote a comment?', a: 'No. All feedback is anonymous.' },
  ],
  'org-reports': [
    { q: 'What files can I download?', a: 'The registration and attendance lists as CSV, and a printable evaluation report for each event.' },
    { q: 'Which events are included in the charts?', a: 'Only the events you created.' },
  ],

  // ---------------- Participant ----------------
  'stu-listing': [
    { q: 'How do I register for an event?', a: 'Click "Register" on the event card, or open "View Details →" and register from there.' },
    { q: 'Why can\'t I register?', a: 'The event may be full, its registration deadline may have passed, or you are already registered.' },
    { q: 'Why don\'t I see any events?', a: 'Only events approved by an administrator are listed. Check back later.' },
  ],
  'stu-my-registrations': [
    { q: 'Where can I see my upcoming events?', a: 'All events you registered for are listed on this page with their date, time and venue.' },
    { q: 'What does "Pending Venue Check-in" mean?', a: 'You are registered, but the organizer has not marked your attendance yet.' },
  ],
  'stu-attendance': [
    { q: 'Who marks my attendance?', a: 'The event organizer marks you present at the event.' },
    { q: 'I attended but I am not marked present.', a: 'Contact the event organizer. They can update your attendance at any time.' },
  ],
  'stu-evaluations': [
    { q: 'Why can\'t I evaluate an event?', a: 'You must be marked present by the organizer, and the organizer must open the evaluation.' },
    { q: 'Is my feedback anonymous?', a: 'Yes. Organizers and administrators see only totals, averages and comments, never who submitted them.' },
    { q: 'Can I change my answers after submitting?', a: 'No. Each attendee can submit one evaluation per event, so review your answers before submitting.' },
  ],
  'stu-history': [
    { q: 'What is shown here?', a: 'Every evaluation you submitted, with the event and the average rating you gave.' },
  ],
  'stu-profile': ACCOUNT_FAQ,
  'my-profile': ACCOUNT_FAQ,
  reports: [
    { q: 'How do I save this report?', a: 'Click "Export CSV" for a spreadsheet, or "Print Report" and choose "Save as PDF".' },
    { q: 'Can I see who gave a rating?', a: 'No. Evaluations are anonymous.' },
  ],
};

/** FAQ shown on the public start page. */
export const LANDING_FAQ: FaqItem[] = [
  { q: 'Who can use this system?', a: 'Any school, organization or company that runs events. Participants register and give feedback, organizers manage events, and administrators approve events and read reports.' },
  { q: 'How do I create an account?', a: 'Click "Sign In", then "Need a new account? Register here". Choose "Student / Participant" to join events or "Event Organizer" to propose events. Administrator accounts are created by an existing administrator.' },
  { q: 'Is it free to register for an event?', a: 'Registration in the system is free. Any event fees are handled by the organizer outside the system.' },
  { q: 'Is my feedback anonymous?', a: 'Yes. Reports show only totals, averages and comments, never who submitted them.' },
  { q: 'I forgot my password. What do I do?', a: 'Contact your administrator. They can reset it for you from User Management.' },
];
