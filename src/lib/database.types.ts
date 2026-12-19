// Generado desde Supabase (proyecto fittrack) y recortado a lo que usa la app.
// Regenerar tras cambiar el esquema en supabase/migrations.

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  __InternalSupabase: { PostgrestVersion: "17.1" };
  public: {
    Tables: {
      daily_logs: {
        Row: {
          created_at: string; date: string; diet_status: string; diet_status_confirmed: boolean; id: string;
          notes: string | null; target_kcal: number; updated_at: string; user_id: string;
        };
        Insert: {
          created_at?: string; date: string; diet_status?: string; diet_status_confirmed?: boolean; id?: string;
          notes?: string | null; target_kcal?: number; updated_at?: string; user_id?: string;
        };
        Update: {
          created_at?: string; date?: string; diet_status?: string; diet_status_confirmed?: boolean; id?: string;
          notes?: string | null; target_kcal?: number; updated_at?: string; user_id?: string;
        };
        Relationships: [];
      };
      diet_plans: {
        Row: { plan: Json; source: string; updated_at: string; user_id: string };
        Insert: { plan: Json; source?: string; updated_at?: string; user_id?: string };
        Update: { plan?: Json; source?: string; updated_at?: string; user_id?: string };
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
          duration_minutes: number; id: string; intensity: string; routine_id: string | null; routine_name: string; user_id: string;
        };
        Insert: {
          calories_burned?: number | null; created_at?: string; daily_log_id: string; details?: string | null;
          duration_minutes: number; id?: string; intensity?: string; routine_id?: string | null; routine_name: string; user_id?: string;
        };
        Update: {
          calories_burned?: number | null; created_at?: string; daily_log_id?: string; details?: string | null;
          duration_minutes?: number; id?: string; intensity?: string; routine_id?: string | null; routine_name?: string; user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "workout_entries_daily_log_id_fkey";
            columns: ["daily_log_id"];
            isOneToOne: false;
            referencedRelation: "daily_logs";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "workout_entries_routine_id_fkey";
            columns: ["routine_id"];
            isOneToOne: false;
            referencedRelation: "routines";
            referencedColumns: ["id"];
          },
        ];
      };
      routines: {
        Row: { created_at: string; id: string; name: string; user_id: string; weekdays: number[] };
        Insert: { created_at?: string; id?: string; name: string; user_id?: string; weekdays?: number[] };
        Update: { created_at?: string; id?: string; name?: string; user_id?: string; weekdays?: number[] };
        Relationships: [];
      };
      routine_exercises: {
        Row: {
          created_at: string; id: string; name: string; position: number; reps: number;
          routine_id: string; sets: number; user_id: string; weight_kg: number;
        };
        Insert: {
          created_at?: string; id?: string; name: string; position?: number; reps?: number;
          routine_id: string; sets?: number; user_id?: string; weight_kg?: number;
        };
        Update: {
          created_at?: string; id?: string; name?: string; position?: number; reps?: number;
          routine_id?: string; sets?: number; user_id?: string; weight_kg?: number;
        };
        Relationships: [
          {
            foreignKeyName: "routine_exercises_routine_id_fkey";
            columns: ["routine_id"];
            isOneToOne: false;
            referencedRelation: "routines";
            referencedColumns: ["id"];
          },
        ];
      };
      workout_exercise_logs: {
        Row: {
          created_at: string; exercise_name: string; id: string; position: number; reps: number;
          routine_exercise_id: string | null; sets: number; user_id: string; weight_kg: number; workout_entry_id: string;
        };
        Insert: {
          created_at?: string; exercise_name: string; id?: string; position?: number; reps: number;
          routine_exercise_id?: string | null; sets: number; user_id?: string; weight_kg?: number; workout_entry_id: string;
        };
        Update: {
          created_at?: string; exercise_name?: string; id?: string; position?: number; reps?: number;
          routine_exercise_id?: string | null; sets?: number; user_id?: string; weight_kg?: number; workout_entry_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "workout_exercise_logs_routine_exercise_id_fkey";
            columns: ["routine_exercise_id"];
            isOneToOne: false;
            referencedRelation: "routine_exercises";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "workout_exercise_logs_workout_entry_id_fkey";
            columns: ["workout_entry_id"];
            isOneToOne: false;
            referencedRelation: "workout_entries";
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
