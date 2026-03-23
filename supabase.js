
// This file serves as a bridge to the pre-configured client.
// We re-export the instance from customSupabaseClient to maintain compatibility 
// while adhering to the constraint of using the provided client.

import { supabase } from './customSupabaseClient';

export { supabase };

// Helper stubs to prevent breaking changes in other files that might import these
export const checkSupabaseConfig = () => true;
export const isConfigured = true;
