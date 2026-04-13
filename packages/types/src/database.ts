export type Json =
  | string
  | number
  | boolean
  | null
  | {
      [key: string]: Json | undefined;
    }
  | Json[];

export interface Database {
  public: {
    Tables: {
      calendar_events: {
        Row: {
          couple_id: string;
          created_at: string;
          created_by: string | null;
          description: string | null;
          event_date: string;
          event_type: "birthday" | "birthday-reminder" | "anniversary" | "holiday" | "custom";
          holiday_date_id: string | null;
          id: string;
          recurrence_rule: string | null;
          source_member_id: string | null;
          title: string;
          updated_at: string;
        };
        Insert: {
          couple_id: string;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          event_date: string;
          event_type: "birthday" | "birthday-reminder" | "anniversary" | "holiday" | "custom";
          holiday_date_id?: string | null;
          id?: string;
          recurrence_rule?: string | null;
          source_member_id?: string | null;
          title: string;
          updated_at?: string;
        };
        Update: {
          couple_id?: string;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          event_date?: string;
          event_type?: "birthday" | "birthday-reminder" | "anniversary" | "holiday" | "custom";
          holiday_date_id?: string | null;
          id?: string;
          recurrence_rule?: string | null;
          source_member_id?: string | null;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "calendar_events_couple_id_fkey";
            columns: ["couple_id"];
            isOneToOne: false;
            referencedRelation: "couples";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "calendar_events_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "calendar_events_holiday_date_id_fkey";
            columns: ["holiday_date_id"];
            isOneToOne: false;
            referencedRelation: "holiday_dates";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "calendar_events_source_member_id_fkey";
            columns: ["source_member_id"];
            isOneToOne: false;
            referencedRelation: "couple_members";
            referencedColumns: ["id"];
          }
        ];
      };
      couple_members: {
        Row: {
          birth_date: string | null;
          couple_id: string;
          display_name: string;
          id: string;
          joined_at: string;
          member_role: "owner" | "partner";
          user_id: string;
        };
        Insert: {
          birth_date?: string | null;
          couple_id: string;
          display_name: string;
          id?: string;
          joined_at?: string;
          member_role: "owner" | "partner";
          user_id: string;
        };
        Update: {
          birth_date?: string | null;
          couple_id?: string;
          display_name?: string;
          id?: string;
          joined_at?: string;
          member_role?: "owner" | "partner";
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "couple_members_couple_id_fkey";
            columns: ["couple_id"];
            isOneToOne: false;
            referencedRelation: "couples";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "couple_members_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          }
        ];
      };
      couples: {
        Row: {
          created_at: string;
          created_by: string;
          id: string;
          invite_code: string;
          title: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          created_by: string;
          id?: string;
          invite_code?: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          created_by?: string;
          id?: string;
          invite_code?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "couples_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          }
        ];
      };
      device_tokens: {
        Row: {
          created_at: string;
          device_label: string | null;
          id: string;
          last_seen_at: string;
          platform: "ios" | "android" | "web";
          token: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          device_label?: string | null;
          id?: string;
          last_seen_at?: string;
          platform: "ios" | "android" | "web";
          token: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          device_label?: string | null;
          id?: string;
          last_seen_at?: string;
          platform?: "ios" | "android" | "web";
          token?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "device_tokens_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          }
        ];
      };
      holiday_dates: {
        Row: {
          category: "public" | "cultural" | "romantic";
          country_code: string;
          created_at: string;
          english_name: string;
          holiday_date: string;
          id: string;
          local_name: string;
          slug: string;
        };
        Insert: {
          category: "public" | "cultural" | "romantic";
          country_code?: string;
          created_at?: string;
          english_name: string;
          holiday_date: string;
          id?: string;
          local_name: string;
          slug: string;
        };
        Update: {
          category?: "public" | "cultural" | "romantic";
          country_code?: string;
          created_at?: string;
          english_name?: string;
          holiday_date?: string;
          id?: string;
          local_name?: string;
          slug?: string;
        };
        Relationships: [];
      };
      note_items: {
        Row: {
          body: string;
          created_at: string;
          note_type: "sticky" | "letter" | "diary";
          title: string | null;
          updated_at: string;
          wall_item_id: string;
        };
        Insert: {
          body: string;
          created_at?: string;
          note_type: "sticky" | "letter" | "diary";
          title?: string | null;
          updated_at?: string;
          wall_item_id: string;
        };
        Update: {
          body?: string;
          created_at?: string;
          note_type?: "sticky" | "letter" | "diary";
          title?: string | null;
          updated_at?: string;
          wall_item_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "note_items_wall_item_id_fkey";
            columns: ["wall_item_id"];
            isOneToOne: true;
            referencedRelation: "wall_items";
            referencedColumns: ["id"];
          }
        ];
      };
      notifications: {
        Row: {
          body: string;
          channel: "in_app" | "email" | "push";
          couple_id: string;
          created_at: string;
          id: string;
          notification_type: "birthday-reminder" | "birthday-day" | "anniversary" | "system";
          payload: Json;
          read_at: string | null;
          recipient_user_id: string;
          scheduled_for: string;
          sent_at: string | null;
          status: "pending" | "sent" | "failed" | "read" | "dismissed";
          title: string;
        };
        Insert: {
          body: string;
          channel?: "in_app" | "email" | "push";
          couple_id: string;
          created_at?: string;
          id?: string;
          notification_type: "birthday-reminder" | "birthday-day" | "anniversary" | "system";
          payload?: Json;
          read_at?: string | null;
          recipient_user_id: string;
          scheduled_for: string;
          sent_at?: string | null;
          status?: "pending" | "sent" | "failed" | "read" | "dismissed";
          title: string;
        };
        Update: {
          body?: string;
          channel?: "in_app" | "email" | "push";
          couple_id?: string;
          created_at?: string;
          id?: string;
          notification_type?: "birthday-reminder" | "birthday-day" | "anniversary" | "system";
          payload?: Json;
          read_at?: string | null;
          recipient_user_id?: string;
          scheduled_for?: string;
          sent_at?: string | null;
          status?: "pending" | "sent" | "failed" | "read" | "dismissed";
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: "notifications_couple_id_fkey";
            columns: ["couple_id"];
            isOneToOne: false;
            referencedRelation: "couples";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "notifications_recipient_user_id_fkey";
            columns: ["recipient_user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          }
        ];
      };
      photo_items: {
        Row: {
          alt_text: string | null;
          created_at: string;
          date_text: string | null;
          storage_path: string;
          updated_at: string;
          wall_item_id: string;
        };
        Insert: {
          alt_text?: string | null;
          created_at?: string;
          date_text?: string | null;
          storage_path: string;
          updated_at?: string;
          wall_item_id: string;
        };
        Update: {
          alt_text?: string | null;
          created_at?: string;
          date_text?: string | null;
          storage_path?: string;
          updated_at?: string;
          wall_item_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "photo_items_wall_item_id_fkey";
            columns: ["wall_item_id"];
            isOneToOne: true;
            referencedRelation: "wall_items";
            referencedColumns: ["id"];
          }
        ];
      };
      profiles: {
        Row: {
          created_at: string;
          display_name: string;
          email: string | null;
          id: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          display_name: string;
          email?: string | null;
          id: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          display_name?: string;
          email?: string | null;
          id?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      relationship_settings: {
        Row: {
          birthday_reminder_days_before: number;
          birthday_reminder_on_day: boolean;
          couple_id: string;
          created_at: string;
          holiday_region: string;
          loading_cover_path: string | null;
          relationship_start_date: string;
          timezone: string;
          updated_at: string;
        };
        Insert: {
          birthday_reminder_days_before?: number;
          birthday_reminder_on_day?: boolean;
          couple_id: string;
          created_at?: string;
          holiday_region?: string;
          loading_cover_path?: string | null;
          relationship_start_date: string;
          timezone?: string;
          updated_at?: string;
        };
        Update: {
          birthday_reminder_days_before?: number;
          birthday_reminder_on_day?: boolean;
          couple_id?: string;
          created_at?: string;
          holiday_region?: string;
          loading_cover_path?: string | null;
          relationship_start_date?: string;
          timezone?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "relationship_settings_couple_id_fkey";
            columns: ["couple_id"];
            isOneToOne: true;
            referencedRelation: "couples";
            referencedColumns: ["id"];
          }
        ];
      };
      wall_items: {
        Row: {
          couple_id: string;
          created_at: string;
          created_by: string;
          height_ratio: number;
          id: string;
          item_type: "sticky" | "letter" | "diary" | "photo";
          normalized_x: number;
          normalized_y: number;
          rotation_deg: number;
          string_id: string;
          updated_at: string;
          version: number;
          width_ratio: number;
          z_index: number;
        };
        Insert: {
          couple_id: string;
          created_at?: string;
          created_by: string;
          height_ratio: number;
          id?: string;
          item_type: "sticky" | "letter" | "diary" | "photo";
          normalized_x: number;
          normalized_y: number;
          rotation_deg?: number;
          string_id: string;
          updated_at?: string;
          version?: number;
          width_ratio: number;
          z_index?: number;
        };
        Update: {
          couple_id?: string;
          created_at?: string;
          created_by?: string;
          height_ratio?: number;
          id?: string;
          item_type?: "sticky" | "letter" | "diary" | "photo";
          normalized_x?: number;
          normalized_y?: number;
          rotation_deg?: number;
          string_id?: string;
          updated_at?: string;
          version?: number;
          width_ratio?: number;
          z_index?: number;
        };
        Relationships: [
          {
            foreignKeyName: "wall_items_couple_id_fkey";
            columns: ["couple_id"];
            isOneToOne: false;
            referencedRelation: "couples";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "wall_items_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          }
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      create_couple_space: {
        Args: {
          p_birth_date?: string | null;
          p_couple_title: string;
          p_display_name: string;
          p_relationship_start_date: string;
        };
        Returns: {
          couple_id: string;
          invite_code: string;
        }[];
      };
      join_couple_space_by_code: {
        Args: {
          p_birth_date?: string | null;
          p_display_name: string;
          p_invite_code: string;
        };
        Returns: {
          couple_id: string;
        }[];
      };
      is_couple_member: {
        Args: {
          target_couple_id: string;
        };
        Returns: boolean;
      };
    };
    Enums: {
      calendar_event_type: "birthday" | "birthday-reminder" | "anniversary" | "holiday" | "custom";
      couple_member_role: "owner" | "partner";
      device_platform: "ios" | "android" | "web";
      holiday_category: "public" | "cultural" | "romantic";
      note_item_type: "sticky" | "letter" | "diary";
      notification_channel: "in_app" | "email" | "push";
      notification_status: "pending" | "sent" | "failed" | "read" | "dismissed";
      notification_type: "birthday-reminder" | "birthday-day" | "anniversary" | "system";
      wall_item_type: "sticky" | "letter" | "diary" | "photo";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}

type PublicSchema = Database["public"];

export type Tables<
  TableName extends keyof PublicSchema["Tables"]
> = PublicSchema["Tables"][TableName]["Row"];

export type TablesInsert<
  TableName extends keyof PublicSchema["Tables"]
> = PublicSchema["Tables"][TableName]["Insert"];

export type TablesUpdate<
  TableName extends keyof PublicSchema["Tables"]
> = PublicSchema["Tables"][TableName]["Update"];

export type Enums<
  EnumName extends keyof PublicSchema["Enums"]
> = PublicSchema["Enums"][EnumName];
