// Hand-written to match supabase/migrations/20260818113746_init.sql.
// Regenerate with `supabase gen types typescript --linked > src/lib/db/types.ts`
// once the project is linked, to replace this file with the generated source of truth.

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      categories: {
        Row: { id: string; slug: string; name: string; parent_id: string | null };
        Insert: { id?: string; slug: string; name: string; parent_id?: string | null };
        Update: { id?: string; slug?: string; name?: string; parent_id?: string | null };
        Relationships: [
          {
            foreignKeyName: "categories_parent_id_fkey";
            columns: ["parent_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      answer_types: {
        Row: { code: string; label: string; keypad_component: string };
        Insert: { code: string; label: string; keypad_component: string };
        Update: { code?: string; label?: string; keypad_component?: string };
        Relationships: [];
      };
      items: {
        Row: {
          id: string;
          owner_id: string | null;
          category_id: string | null;
          title: string;
          description: string | null;
          latex_body: string;
          answer_type: string;
          answer_config: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id?: string | null;
          category_id?: string | null;
          title: string;
          description?: string | null;
          latex_body: string;
          answer_type: string;
          answer_config: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["items"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "items_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "items_answer_type_fkey";
            columns: ["answer_type"];
            isOneToOne: false;
            referencedRelation: "answer_types";
            referencedColumns: ["code"];
          },
        ];
      };
      lists: {
        Row: {
          id: string;
          owner_id: string;
          name: string;
          description: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          name: string;
          description?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["lists"]["Insert"]>;
        Relationships: [];
      };
      list_items: {
        Row: {
          id: string;
          list_id: string;
          item_id: string;
          position: number;
          added_at: string;
        };
        Insert: {
          id?: string;
          list_id: string;
          item_id: string;
          position?: number;
          added_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["list_items"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "list_items_list_id_fkey";
            columns: ["list_id"];
            isOneToOne: false;
            referencedRelation: "lists";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "list_items_item_id_fkey";
            columns: ["item_id"];
            isOneToOne: false;
            referencedRelation: "items";
            referencedColumns: ["id"];
          },
        ];
      };
      quiz_sessions: {
        Row: {
          id: string;
          owner_id: string;
          list_id: string | null;
          mode: Json;
          started_at: string;
          completed_at: string | null;
        };
        Insert: {
          id?: string;
          owner_id: string;
          list_id?: string | null;
          mode: Json;
          started_at?: string;
          completed_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["quiz_sessions"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "quiz_sessions_list_id_fkey";
            columns: ["list_id"];
            isOneToOne: false;
            referencedRelation: "lists";
            referencedColumns: ["id"];
          },
        ];
      };
      quiz_session_items: {
        Row: {
          id: string;
          session_id: string;
          item_id: string;
          position: number;
          generated_params: Json;
        };
        Insert: {
          id?: string;
          session_id: string;
          item_id: string;
          position: number;
          generated_params?: Json;
        };
        Update: Partial<Database["public"]["Tables"]["quiz_session_items"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "quiz_session_items_session_id_fkey";
            columns: ["session_id"];
            isOneToOne: false;
            referencedRelation: "quiz_sessions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quiz_session_items_item_id_fkey";
            columns: ["item_id"];
            isOneToOne: false;
            referencedRelation: "items";
            referencedColumns: ["id"];
          },
        ];
      };
      quiz_attempts: {
        Row: {
          id: string;
          session_item_id: string;
          submitted_answer: Json;
          is_correct: boolean;
          score: number;
          time_taken_ms: number | null;
          answered_at: string;
        };
        Insert: {
          id?: string;
          session_item_id: string;
          submitted_answer: Json;
          is_correct: boolean;
          score: number;
          time_taken_ms?: number | null;
          answered_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["quiz_attempts"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "quiz_attempts_session_item_id_fkey";
            columns: ["session_item_id"];
            isOneToOne: true;
            referencedRelation: "quiz_session_items";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      item_stats: {
        Row: {
          item_id: string;
          owner_id: string;
          attempts_count: number;
          correct_count: number;
          avg_score: number;
          avg_time_taken_ms: number | null;
          last_attempted_at: string;
        };
        Relationships: [
          {
            foreignKeyName: "item_stats_item_id_fkey";
            columns: ["item_id"];
            isOneToOne: false;
            referencedRelation: "items";
            referencedColumns: ["id"];
          },
        ];
      };
      list_stats: {
        Row: {
          list_id: string;
          owner_id: string;
          attempts_count: number;
          correct_count: number;
          avg_score: number;
          avg_time_taken_ms: number | null;
          last_attempted_at: string;
        };
        Relationships: [];
      };
    };
    Functions: Record<string, never>;
  };
}
