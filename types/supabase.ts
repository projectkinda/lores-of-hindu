export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      app_settings: {
        Row: {
          key: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          value: string
        }
        Update: {
          key?: string
          value?: string
        }
        Relationships: []
      }
      choice_picks: {
        Row: {
          created_at: string
          position: number
          story_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          position: number
          story_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          position?: number
          story_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "choice_picks_story_id_fkey"
            columns: ["story_id"]
            isOneToOne: false
            referencedRelation: "stories"
            referencedColumns: ["id"]
          },
        ]
      }
      device_tokens: {
        Row: {
          platform: string
          token: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          platform: string
          token: string
          updated_at?: string
          user_id: string
        }
        Update: {
          platform?: string
          token?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      epic_text: {
        Row: {
          epic_id: string
          lang: string
          title: string
        }
        ComputedFields: never
        Insert: {
          epic_id: string
          lang: string
          title: string
        }
        Update: {
          epic_id?: string
          lang?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "epic_text_epic_id_fkey"
            columns: ["epic_id"]
            isOneToOne: false
            referencedRelation: "epics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "epic_text_lang_fkey"
            columns: ["lang"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
        ]
      }
      epics: {
        Row: {
          created_at: string
          id: string
          published: boolean
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          published?: boolean
          slug: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          published?: boolean
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      gita_meaning: {
        Row: {
          chapter: number
          lang: string
          meaning: string
          reflection_question: string | null
          verse: number
        }
        ComputedFields: never
        Insert: {
          chapter: number
          lang: string
          meaning: string
          reflection_question?: string | null
          verse: number
        }
        Update: {
          chapter?: number
          lang?: string
          meaning?: string
          reflection_question?: string | null
          verse?: number
        }
        Relationships: [
          {
            foreignKeyName: "gita_meaning_chapter_verse_fkey"
            columns: ["chapter", "verse"]
            isOneToOne: false
            referencedRelation: "gita_verses"
            referencedColumns: ["chapter", "verse"]
          },
          {
            foreignKeyName: "gita_meaning_lang_fkey"
            columns: ["lang"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
        ]
      }
      gita_verses: {
        Row: {
          chant_audio_path: string | null
          chapter: number
          devanagari: string | null
          transliteration: string | null
          verse: number
        }
        ComputedFields: never
        Insert: {
          chant_audio_path?: string | null
          chapter: number
          devanagari?: string | null
          transliteration?: string | null
          verse: number
        }
        Update: {
          chant_audio_path?: string | null
          chapter?: number
          devanagari?: string | null
          transliteration?: string | null
          verse?: number
        }
        Relationships: []
      }
      home_section_text: {
        Row: {
          lang: string
          section_id: string
          subtitle: string | null
          title: string | null
        }
        ComputedFields: never
        Insert: {
          lang: string
          section_id: string
          subtitle?: string | null
          title?: string | null
        }
        Update: {
          lang?: string
          section_id?: string
          subtitle?: string | null
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "home_section_text_lang_fkey"
            columns: ["lang"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "home_section_text_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: false
            referencedRelation: "home_sections"
            referencedColumns: ["id"]
          },
        ]
      }
      home_sections: {
        Row: {
          config: NonNullable<Json>
          enabled: boolean
          ends_at: string | null
          id: string
          kind: string
          position: number
          starts_at: string | null
        }
        ComputedFields: never
        Insert: {
          config?: NonNullable<Json>
          enabled?: boolean
          ends_at?: string | null
          id?: string
          kind: string
          position: number
          starts_at?: string | null
        }
        Update: {
          config?: NonNullable<Json>
          enabled?: boolean
          ends_at?: string | null
          id?: string
          kind?: string
          position?: number
          starts_at?: string | null
        }
        Relationships: []
      }
      languages: {
        Row: {
          code: string
          enabled: boolean
          name: string
        }
        ComputedFields: never
        Insert: {
          code: string
          enabled?: boolean
          name: string
        }
        Update: {
          code?: string
          enabled?: boolean
          name?: string
        }
        Relationships: []
      }
      listening_progress: {
        Row: {
          completed_at: string | null
          position_sec: number
          story_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          position_sec?: number
          story_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          position_sec?: number
          story_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "listening_progress_story_id_fkey"
            columns: ["story_id"]
            isOneToOne: false
            referencedRelation: "stories"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          best_streak: number
          created_at: string
          display_name: string | null
          id: string
          language: string
          last_active_date: string | null
          notif_daily_verse: boolean
          notif_new_episodes: boolean
          notif_request_ready: boolean
          notif_resume: boolean
          streak_count: number
        }
        ComputedFields: never
        Insert: {
          best_streak?: number
          created_at?: string
          display_name?: string | null
          id: string
          language?: string
          last_active_date?: string | null
          notif_daily_verse?: boolean
          notif_new_episodes?: boolean
          notif_request_ready?: boolean
          notif_resume?: boolean
          streak_count?: number
        }
        Update: {
          best_streak?: number
          created_at?: string
          display_name?: string | null
          id?: string
          language?: string
          last_active_date?: string | null
          notif_daily_verse?: boolean
          notif_new_episodes?: boolean
          notif_request_ready?: boolean
          notif_resume?: boolean
          streak_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "profiles_language_fkey"
            columns: ["language"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
        ]
      }
      reels: {
        Row: {
          attribution: string | null
          created_at: string
          duration_sec: number | null
          gita_chapter: number | null
          gita_verse: number | null
          id: string
          kind: Database["public"]["Enums"]["reel_kind"]
          lang: string
          media_path: string | null
          published: boolean
          story_id: string | null
          text: string
          weight: number
        }
        ComputedFields: never
        Insert: {
          attribution?: string | null
          created_at?: string
          duration_sec?: number | null
          gita_chapter?: number | null
          gita_verse?: number | null
          id?: string
          kind: Database["public"]["Enums"]["reel_kind"]
          lang: string
          media_path?: string | null
          published?: boolean
          story_id?: string | null
          text: string
          weight?: number
        }
        Update: {
          attribution?: string | null
          created_at?: string
          duration_sec?: number | null
          gita_chapter?: number | null
          gita_verse?: number | null
          id?: string
          kind?: Database["public"]["Enums"]["reel_kind"]
          lang?: string
          media_path?: string | null
          published?: boolean
          story_id?: string | null
          text?: string
          weight?: number
        }
        Relationships: [
          {
            foreignKeyName: "reels_gita_chapter_gita_verse_fkey"
            columns: ["gita_chapter", "gita_verse"]
            isOneToOne: false
            referencedRelation: "gita_verses"
            referencedColumns: ["chapter", "verse"]
          },
          {
            foreignKeyName: "reels_lang_fkey"
            columns: ["lang"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "reels_story_id_fkey"
            columns: ["story_id"]
            isOneToOne: false
            referencedRelation: "stories"
            referencedColumns: ["id"]
          },
        ]
      }
      sage_waitlist: {
        Row: {
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      saves: {
        Row: {
          created_at: string
          story_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          story_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          story_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saves_story_id_fkey"
            columns: ["story_id"]
            isOneToOne: false
            referencedRelation: "stories"
            referencedColumns: ["id"]
          },
        ]
      }
      season_text: {
        Row: {
          lang: string
          season_id: string
          subtitle: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          lang: string
          season_id: string
          subtitle?: string | null
          title: string
        }
        Update: {
          lang?: string
          season_id?: string
          subtitle?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "season_text_lang_fkey"
            columns: ["lang"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "season_text_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      seasons: {
        Row: {
          created_at: string
          epic_id: string
          id: string
          number: number
          published: boolean
          slug: string
          sort_order: number
          source_book: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          epic_id: string
          id?: string
          number: number
          published?: boolean
          slug: string
          sort_order?: number
          source_book?: string | null
        }
        Update: {
          created_at?: string
          epic_id?: string
          id?: string
          number?: number
          published?: boolean
          slug?: string
          sort_order?: number
          source_book?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "seasons_epic_id_fkey"
            columns: ["epic_id"]
            isOneToOne: false
            referencedRelation: "epics"
            referencedColumns: ["id"]
          },
        ]
      }
      stories: {
        Row: {
          art_path: string | null
          created_at: string
          episode: number
          free: boolean
          gita_chapter: number | null
          gita_verse: number | null
          has_choice: boolean
          id: string
          minutes: number
          published: boolean
          release_at: string | null
          season_id: string
          slug: string
          sort_order: number
          source_ref: string | null
          updated_at: string
          story_is_live: boolean | null
        }
        ComputedFields: "story_is_live"
        Insert: {
          art_path?: string | null
          created_at?: string
          episode: number
          free?: boolean
          gita_chapter?: number | null
          gita_verse?: number | null
          has_choice?: boolean
          id?: string
          minutes?: number
          published?: boolean
          release_at?: string | null
          season_id: string
          slug: string
          sort_order?: number
          source_ref?: string | null
          updated_at?: string
        }
        Update: {
          art_path?: string | null
          created_at?: string
          episode?: number
          free?: boolean
          gita_chapter?: number | null
          gita_verse?: number | null
          has_choice?: boolean
          id?: string
          minutes?: number
          published?: boolean
          release_at?: string | null
          season_id?: string
          slug?: string
          sort_order?: number
          source_ref?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "stories_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      story_areas: {
        Row: {
          area: Database["public"]["Enums"]["area"]
          story_id: string
        }
        ComputedFields: never
        Insert: {
          area: Database["public"]["Enums"]["area"]
          story_id: string
        }
        Update: {
          area?: Database["public"]["Enums"]["area"]
          story_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "story_areas_story_id_fkey"
            columns: ["story_id"]
            isOneToOne: false
            referencedRelation: "stories"
            referencedColumns: ["id"]
          },
        ]
      }
      story_audio: {
        Row: {
          clip: Database["public"]["Enums"]["clip"]
          duration_sec: number | null
          lang: string
          path: string
          story_id: string
        }
        ComputedFields: never
        Insert: {
          clip: Database["public"]["Enums"]["clip"]
          duration_sec?: number | null
          lang: string
          path: string
          story_id: string
        }
        Update: {
          clip?: Database["public"]["Enums"]["clip"]
          duration_sec?: number | null
          lang?: string
          path?: string
          story_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "story_audio_lang_fkey"
            columns: ["lang"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "story_audio_story_id_fkey"
            columns: ["story_id"]
            isOneToOne: false
            referencedRelation: "stories"
            referencedColumns: ["id"]
          },
        ]
      }
      story_choices: {
        Row: {
          detail: string | null
          label: string
          lang: string
          position: number
          short_answer: string
          story_id: string
        }
        ComputedFields: never
        Insert: {
          detail?: string | null
          label: string
          lang: string
          position: number
          short_answer: string
          story_id: string
        }
        Update: {
          detail?: string | null
          label?: string
          lang?: string
          position?: number
          short_answer?: string
          story_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "story_choices_lang_fkey"
            columns: ["lang"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "story_choices_story_id_fkey"
            columns: ["story_id"]
            isOneToOne: false
            referencedRelation: "stories"
            referencedColumns: ["id"]
          },
        ]
      }
      story_feelings: {
        Row: {
          feeling: Database["public"]["Enums"]["feeling"]
          story_id: string
        }
        ComputedFields: never
        Insert: {
          feeling: Database["public"]["Enums"]["feeling"]
          story_id: string
        }
        Update: {
          feeling?: Database["public"]["Enums"]["feeling"]
          story_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "story_feelings_story_id_fkey"
            columns: ["story_id"]
            isOneToOne: false
            referencedRelation: "stories"
            referencedColumns: ["id"]
          },
        ]
      }
      story_requests: {
        Row: {
          area: Database["public"]["Enums"]["area"] | null
          created_at: string
          feeling: Database["public"]["Enums"]["feeling"] | null
          id: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          area?: Database["public"]["Enums"]["area"] | null
          created_at?: string
          feeling?: Database["public"]["Enums"]["feeling"] | null
          id?: never
          user_id: string
        }
        Update: {
          area?: Database["public"]["Enums"]["area"] | null
          created_at?: string
          feeling?: Database["public"]["Enums"]["feeling"] | null
          id?: never
          user_id?: string
        }
        Relationships: []
      }
      story_text: {
        Row: {
          choice_prompt: string | null
          closing_line: string | null
          hook: string | null
          lang: string
          reflection_question: string | null
          story_id: string
          title: string
          transcript: string | null
        }
        ComputedFields: never
        Insert: {
          choice_prompt?: string | null
          closing_line?: string | null
          hook?: string | null
          lang: string
          reflection_question?: string | null
          story_id: string
          title: string
          transcript?: string | null
        }
        Update: {
          choice_prompt?: string | null
          closing_line?: string | null
          hook?: string | null
          lang?: string
          reflection_question?: string | null
          story_id?: string
          title?: string
          transcript?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "story_text_lang_fkey"
            columns: ["lang"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "story_text_story_id_fkey"
            columns: ["story_id"]
            isOneToOne: false
            referencedRelation: "stories"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      stories_feed: {
        Row: {
          areas: string[] | null
          art_url: string | null
          epic: string | null
          episode: number | null
          feelings: string[] | null
          free: boolean | null
          gita: string | null
          has_choice: boolean | null
          hook: string | null
          id: string | null
          minutes: number | null
          season: string | null
          season_number: number | null
          season_title: string | null
          slug: string | null
          sort_order: number | null
          title: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      audio_path_for: {
        Args: {
          p_clip: Database["public"]["Enums"]["clip"]
          p_lang: string
          p_story_id: string
        }
        Returns: string
      }
      chant_path_for: {
        Args: { p_chapter: number; p_verse: number }
        Returns: string
      }
      episode_detail: {
        Args: { p_lang?: string; p_story_id: string }
        Returns: Json
      }
      home_layout_for: { Args: { p_lang?: string }; Returns: Json }
      ist_today: { Args: Record<PropertyKey, never>; Returns: string }
      join_sage_waitlist: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      log_listen: {
        Args: {
          p_completed?: boolean
          p_position_sec: number
          p_story_id: string
        }
        Returns: Json
      }
      my_saves: {
        Args: Record<PropertyKey, never>
        Returns: {
          saved_at: string
          story_id: string
        }[]
      }
      public_file_url: {
        Args: { p_bucket: string; p_path: string }
        Returns: string
      }
      record_choice: {
        Args: { p_position: number; p_story_id: string }
        Returns: undefined
      }
      reels_feed_for: {
        Args: { p_lang?: string; p_limit?: number }
        Returns: {
          attribution: string
          duration_sec: number
          gita: string
          id: string
          kind: string
          media_url: string
          story_episode: number
          story_id: string
          story_title: string
          text: string
        }[]
      }
      register_device_token: {
        Args: { p_platform: string; p_token: string }
        Returns: undefined
      }
      request_story: {
        Args: {
          p_area?: Database["public"]["Enums"]["area"]
          p_feeling?: Database["public"]["Enums"]["feeling"]
        }
        Returns: undefined
      }
      set_notification_prefs: {
        Args: {
          p_daily_verse: boolean
          p_new_episodes: boolean
          p_request_ready: boolean
          p_resume: boolean
        }
        Returns: undefined
      }
      stories_feed_for: {
        Args: { p_lang?: string }
        Returns: {
          areas: string[]
          art_url: string
          epic: string
          episode: number
          feelings: string[]
          free: boolean
          gita: string
          has_choice: boolean
          hook: string
          id: string
          minutes: number
          season: string
          season_number: number
          season_title: string
          slug: string
          sort_order: number
          title: string
        }[]
      }
      story_is_live: {
        Args: {
          s: Omit<
            Database["public"]["Tables"]["stories"]["Row"],
            Database["public"]["Tables"]["stories"]["ComputedFields"]
          >
        }
        Returns: boolean
      }
      toggle_save: { Args: { p_story_id: string }; Returns: boolean }
      unregister_device_token: { Args: { p_token: string }; Returns: undefined }
    }
    Enums: {
      area: "work" | "love" | "family" | "money" | "health"
      clip: "part1" | "part2" | "full"
      feeling:
        | "stuck"
        | "anxious"
        | "unfair"
        | "grief"
        | "ego"
        | "temptation"
        | "anger"
        | "greed"
      reel_kind: "quote" | "clip"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      area: ["work", "love", "family", "money", "health"],
      clip: ["part1", "part2", "full"],
      feeling: [
        "stuck",
        "anxious",
        "unfair",
        "grief",
        "ego",
        "temptation",
        "anger",
        "greed",
      ],
      reel_kind: ["quote", "clip"],
    },
  },
} as const
