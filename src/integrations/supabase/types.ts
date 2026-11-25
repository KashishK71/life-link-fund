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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      conversations: {
        Row: {
          created_at: string
          id: string
          listing_id: string
          owner_id: string
          requester_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          listing_id: string
          owner_id: string
          requester_id: string
        }
        Update: {
          created_at?: string
          id?: string
          listing_id?: string
          owner_id?: string
          requester_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversations_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "organ_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      financial_requests: {
        Row: {
          amount_needed: number
          amount_raised: number
          category: string
          city: string
          created_at: string
          hospital: string | null
          id: string
          money_use: string
          patient_name: string
          state: string
          status: Database["public"]["Enums"]["request_status"]
          story: string
          title: string
          updated_at: string
          urgency: string
          user_id: string
          verified_at: string | null
        }
        Insert: {
          amount_needed: number
          amount_raised?: number
          category: string
          city: string
          created_at?: string
          hospital?: string | null
          id?: string
          money_use?: string
          patient_name: string
          state?: string
          status?: Database["public"]["Enums"]["request_status"]
          story: string
          title: string
          updated_at?: string
          urgency?: string
          user_id?: string
          verified_at?: string | null
        }
        Update: {
          amount_needed?: number
          amount_raised?: number
          category?: string
          city?: string
          created_at?: string
          hospital?: string | null
          id?: string
          money_use?: string
          patient_name?: string
          state?: string
          status?: Database["public"]["Enums"]["request_status"]
          story?: string
          title?: string
          updated_at?: string
          urgency?: string
          user_id?: string
          verified_at?: string | null
        }
        Relationships: []
      }
      messages: {
        Row: {
          body: string
          conversation_id: string
          created_at: string
          id: string
          sender_id: string
        }
        Insert: {
          body: string
          conversation_id: string
          created_at?: string
          id?: string
          sender_id?: string
        }
        Update: {
          body?: string
          conversation_id?: string
          created_at?: string
          id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string
          created_at: string
          id: string
          read_at: string | null
          title: string
          user_id: string
        }
        Insert: {
          body: string
          created_at?: string
          id?: string
          read_at?: string | null
          title: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          read_at?: string | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      organ_listings: {
        Row: {
          blood_group: string
          city: string
          created_at: string
          details: string | null
          hospital: string | null
          id: string
          kind: Database["public"]["Enums"]["organ_listing_kind"]
          organ: string
          state: string
          status: Database["public"]["Enums"]["request_status"]
          updated_at: string
          urgency: string
          user_id: string
          verified_at: string | null
        }
        Insert: {
          blood_group: string
          city: string
          created_at?: string
          details?: string | null
          hospital?: string | null
          id?: string
          kind: Database["public"]["Enums"]["organ_listing_kind"]
          organ: string
          state?: string
          status?: Database["public"]["Enums"]["request_status"]
          updated_at?: string
          urgency?: string
          user_id?: string
          verified_at?: string | null
        }
        Update: {
          blood_group?: string
          city?: string
          created_at?: string
          details?: string | null
          hospital?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["organ_listing_kind"]
          organ?: string
          state?: string
          status?: Database["public"]["Enums"]["request_status"]
          updated_at?: string
          urgency?: string
          user_id?: string
          verified_at?: string | null
        }
        Relationships: []
      }
      partner_hospitals: {
        Row: {
          active: boolean
          city: string
          id: string
          name: string
        }
        Insert: {
          active?: boolean
          city: string
          id?: string
          name: string
        }
        Update: {
          active?: boolean
          city?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          blood_group: string | null
          city: string | null
          created_at: string
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string
        }
        Insert: {
          blood_group?: string | null
          city?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          blood_group?: string | null
          city?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      request_admin_flags: {
        Row: {
          admin_id: string
          created_at: string
          flag_type: string
          id: string
          note: string
          request_id: string
          request_type: string
        }
        Insert: {
          admin_id?: string
          created_at?: string
          flag_type?: string
          id?: string
          note?: string
          request_id: string
          request_type: string
        }
        Update: {
          admin_id?: string
          created_at?: string
          flag_type?: string
          id?: string
          note?: string
          request_id?: string
          request_type?: string
        }
        Relationships: []
      }
      request_documents: {
        Row: {
          created_at: string
          id: string
          name: string
          path: string
          request_id: string
          request_type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          path: string
          request_id: string
          request_type: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          path?: string
          request_id?: string
          request_type?: string
          user_id?: string
        }
        Relationships: []
      }
      request_follows: {
        Row: {
          created_at: string
          id: string
          notify_on_updates: boolean
          request_id: string
          request_type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          notify_on_updates?: boolean
          request_id: string
          request_type: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          notify_on_updates?: boolean
          request_id?: string
          request_type?: string
          user_id?: string
        }
        Relationships: []
      }
      request_reports: {
        Row: {
          created_at: string
          details: string
          id: string
          reason: string
          request_id: string
          request_type: string
          resolved: boolean
          user_id: string
        }
        Insert: {
          created_at?: string
          details?: string
          id?: string
          reason: string
          request_id: string
          request_type: string
          resolved?: boolean
          user_id?: string
        }
        Update: {
          created_at?: string
          details?: string
          id?: string
          reason?: string
          request_id?: string
          request_type?: string
          resolved?: boolean
          user_id?: string
        }
        Relationships: []
      }
      request_reviews: {
        Row: {
          action: string
          created_at: string
          id: string
          owner_id: string
          reason: string
          request_id: string
          request_type: string
        }
        Insert: {
          action: string
          created_at?: string
          id?: string
          owner_id: string
          reason?: string
          request_id: string
          request_type: string
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          owner_id?: string
          reason?: string
          request_id?: string
          request_type?: string
        }
        Relationships: []
      }
      request_updates: {
        Row: {
          body: string
          created_at: string
          id: string
          request_id: string
          user_id: string
        }
        Insert: {
          body: string
          created_at?: string
          id?: string
          request_id: string
          user_id?: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          request_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "request_updates_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "financial_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      livora_counts: { Args: never; Returns: Json }
      review_request: {
        Args: { _action: string; _id: string; _reason?: string; _type: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "user"
      organ_listing_kind: "donate" | "request"
      request_status: "pending" | "approved" | "rejected" | "fulfilled"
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
      app_role: ["admin", "user"],
      organ_listing_kind: ["donate", "request"],
      request_status: ["pending", "approved", "rejected", "fulfilled"],
    },
  },
} as const
