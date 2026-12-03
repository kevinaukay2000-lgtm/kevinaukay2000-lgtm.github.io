/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Web3Forms access key for the contact form. Without it, the form opens the visitor's email app. */
  readonly VITE_WEB3FORMS_KEY?: string;
  /** Supabase project URL for the shared Poke counter. Without it, pokes are counted on the visitor's device only. */
  readonly VITE_SUPABASE_URL?: string;
  /** Supabase anon (publishable) key for the Poke counter. */
  readonly VITE_SUPABASE_ANON_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
