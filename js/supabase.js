const { createClient } = supabase;

const SUPABASE_URL = "https://asynvtzxbshwasqpejle.supabase.co";

const SUPABASE_KEY = "sb_publishable_otjIrmxdIoQeobVGCinCLg_iF5dVgIm";

const db = createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);