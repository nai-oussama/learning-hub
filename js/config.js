/* Accounts (optional). With these empty, the site works as before and keeps progress in the browser only.
   Both values are public by design: the publishable key only allows what the database's row level
   security policies allow (see supabase/migrations). Never put a secret or service_role key here. */
window.PATHWAYS_CONFIG = {
  supabaseUrl: 'https://xjuasgalwiuhruajmmux.supabase.co',      // https://<project-ref>.supabase.co
  supabaseKey: 'sb_publishable_XWBKTOLraSgyyrW6icsJbw_KLp5tYtM',      // the project's publishable (anon) key
  google: false,        // show "Continue with Google" once the Google provider is set up in Supabase
  passwordReset: false, // show "Forgot your password?" once Supabase has a mail service (custom SMTP) set up
};
