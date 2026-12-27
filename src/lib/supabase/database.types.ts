// Hand-reviewed profile-only contract from migration 001; not freshly generated
// from hosted Supabase. These app types deliberately prohibit INSERT and expose
// only display_name updates. Types do not replace RLS/column grants or validation.
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: never;
        Update: { display_name?: string };
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: Record<never, never>;
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
