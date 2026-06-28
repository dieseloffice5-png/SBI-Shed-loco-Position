const SUPABASE_URL =
"https://cgbnuyltwqdazyejottk.supabase.co";

const SUPABASE_KEY =
"sb_publishable_QA6Obxmmpy7GT9NOWtwHIQ_yNs91LID";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

console.log("Supabase.js Loaded");
console.log(supabaseClient);