import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://trlrvenxhlbqemzjpqiy.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRybHJ2ZW54aGxicWVtempwcWl5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk1MjA2MDgsImV4cCI6MjA4NTA5NjYwOH0.g5RAoh_7T413a5H-8nG1pwEMos-R2A0PHGQhRzNvfsY';

const customSupabaseClient = createClient(supabaseUrl, supabaseAnonKey);

export default customSupabaseClient;

export { 
    customSupabaseClient,
    customSupabaseClient as supabase,
};
