import dotenv from 'dotenv';

dotenv.config();

// Clears every MySQL table and restores the clean starting state: one account per role and the default survey template.
const { db } = await import('./repository.ts');

await db.init();
await db.seedInitialData();

const stats = await db.getAdminDashboardStats();
const { STARTER_ACCOUNTS } = await import('./seed-data.ts');
console.log(`MySQL database reset: ${stats.total_events} events, no registrations or evaluations.`);
console.log('Starter accounts (change these passwords after signing in):');
for (const a of STARTER_ACCOUNTS) console.log(`  ${a.role.padEnd(9)}  username: ${a.username.padEnd(10)}  password: ${a.password}`);
await db.close();
