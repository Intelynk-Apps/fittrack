// Generado desde Supabase (proyecto fittrack) y recortado a lo que usa la app.
// Regenerar tras cambiar el esquema en supabase/migrations.

export type Database = {
  __InternalSupabase: { PostgrestVersion: "17.1" };
  public: {
    Tables: {
      daily_logs: {
        Row: {
          created_at: string; date: string; diet_status: string; id: string;
          notes: string | null; target_kcal: number; updated_at: string; user_id: string;
        };
        Insert: {
          created_at?: string; date: string; diet_status?: string; id?: string;
          notes?: string | null; target_kcal?: number; updated_at?: string; user_id?: string;
        };
        Update: {
          created_at?: string; date?: string; diet_status?: string; id?: string;
          notes?: string | null; target_kcal?: number; updated_at?: string; user_id?: string;
        };
        Relationships: [];
      };
      food_presets: {
        Row: {
          calories: number; category: string | null; icon: string; id: string;
          is_off_plan: boolean; name: string; user_id: string;
        };
        Insert: {
          calories: number; category?: string | null; icon?: string; id?: string;
          is_off_plan?: boolean; name: string; user_id?: string;
        };
        Update: {
          calories?: number; category?: string | null; icon?: string; id?: string;
          is_off_plan?: boolean; name?: string; user_id?: string;
        };
        Relationships: [];
      };
      meal_entries: {
        Row: {
          calories: number; category: string; created_at: string; daily_log_id: string;
          id: string; is_off_plan: boolean; name: string; user_id: string;
        };
        Insert: {
          calories: number; category: string; created_at?: string; daily_log_id: string;
          id?: string; is_off_plan?: boolean; name: string; user_id?: string;
        };
        Update: {
          calories?: number; category?: string; created_at?: string; daily_log_id?: string;
          id?: string; is_off_plan?: boolean; name?: string; user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "meal_entries_daily_log_id_fkey";
            columns: ["daily_log_id"];
            isOneToOne: false;
            referencedRelation: "daily_logs";
            referencedColumns: ["id"];
          },
        ];
      };
      settings: {
        Row: { default_target_kcal: number; user_id: string; weekly_off_plan_limit: number };
        Insert: { default_target_kcal?: number; user_id?: string; weekly_off_plan_limit?: number };
        Update: { default_target_kcal?: number; user_id?: string; weekly_off_plan_limit?: number };
        Relationships: [];
      };
      workout_entries: {
        Row: {
          calories_burned: number | null; created_at: string; daily_log_id: string; details: string | null;
          duration_minutes: number; id: string; intensity: string; routine_name: string; user_id: string;
        };
        Insert: {
          calories_burned?: number | null; created_at?: string; daily_log_id: string; details?: string | null;
          duration_minutes: number; id?: string; intensity?: string; routine_name: string; user_id?: string;
        };
        Update: {
          calories_burned?: number | null; created_at?: string; daily_log_id?: string; details?: string | null;
          duration_minutes?: number; id?: string; intensity?: string; routine_name?: string; user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "workout_entries_daily_log_id_fkey";
            columns: ["daily_log_id"];
            isOneToOne: false;
            referencedRelation: "daily_logs";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
