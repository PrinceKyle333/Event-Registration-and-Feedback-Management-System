/**
 * Product branding. Neutral by default so any school, organization or company can use the system.
 * Set VITE_APP_NAME / VITE_ORG_NAME in .env to show your own names (restart the server after changing).
 */
export const APP_NAME: string = import.meta.env.VITE_APP_NAME || 'Event Portal';
export const APP_TAGLINE = 'Registration & Evaluation';
export const APP_FULL_NAME = `${APP_NAME} – Event Registration & Evaluation System`;
/** Optional: the school, organization or company running the system. Empty hides it. */
export const ORG_NAME: string = import.meta.env.VITE_ORG_NAME || '';
