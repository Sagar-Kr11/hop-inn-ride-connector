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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      driver_routes: {
        Row: {
          created_at: string
          driver_id: string
          end_latitude: number | null
          end_location: string
          end_longitude: number | null
          id: string
          is_active: boolean
          route_name: string
          start_latitude: number | null
          start_location: string
          start_longitude: number | null
          waypoints: Json | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          driver_id: string
          end_latitude?: number | null
          end_location: string
          end_longitude?: number | null
          id?: string
          is_active?: boolean
          route_name: string
          start_latitude?: number | null
          start_location: string
          start_longitude?: number | null
          waypoints?: Json | null
        }
        Update: {
          created_at?: string
          driver_id?: string
          end_latitude?: number | null
          end_location?: string
          end_longitude?: number | null
          id?: string
          is_active?: boolean
          route_name?: string
          start_latitude?: number | null
          start_location?: string
          start_longitude?: number | null
          waypoints?: Json | null
        }
        Relationships: []
      }
      drivers: {
        Row: {
          created_at: string
          current_latitude: number | null
          current_longitude: number | null
          id: string
          is_online: boolean
          is_verified: boolean
          permit_number: string
          rating: number | null
          total_trips: number | null
          updated_at: string
          user_id: string
          vehicle_number: string
          vehicle_type: Database["public"]["Enums"]["vehicle_type"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          current_latitude?: number | null
          current_longitude?: number | null
          id?: string
          is_online?: boolean
          is_verified?: boolean
          permit_number: string
          rating?: number | null
          total_trips?: number | null
          updated_at?: string
          user_id: string
          vehicle_number: string
          vehicle_type?: Database["public"]["Enums"]["vehicle_type"]
        }
        Update: {
          created_at?: string
          current_latitude?: number | null
          current_longitude?: number | null
          id?: string
          is_online?: boolean
          is_verified?: boolean
          permit_number?: string
          rating?: number | null
          total_trips?: number | null
          updated_at?: string
          user_id?: string
          vehicle_number?: string
          vehicle_type?: Database["public"]["Enums"]["vehicle_type"]
        }
        Relationships: []
      }
      emergency_contacts: {
        Row: {
          created_at: string
          id: string
          name: string
          phone_number: string
          relationship: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          phone_number: string
          relationship?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          phone_number?: string
          relationship?: string | null
          user_id?: string
        }
        Relationships: []
      }
      events: {
        Row: {
          category: string | null
          city: string | null
          created_at: string
          description: string | null
          end_time: string | null
          event_date: string
          id: string
          image_url: string | null
          last_verified_at: string | null
          location_latitude: number
          location_longitude: number
          location_name: string
          name: string
          provider: string | null
          status: string
          ticket_url: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          city?: string | null
          created_at?: string
          description?: string | null
          end_time?: string | null
          event_date: string
          id?: string
          image_url?: string | null
          last_verified_at?: string | null
          location_latitude: number
          location_longitude: number
          location_name: string
          name: string
          provider?: string | null
          status?: string
          ticket_url?: string | null
        }
        Update: {
          category?: string | null
          city?: string | null
          created_at?: string
          description?: string | null
          end_time?: string | null
          event_date?: string
          id?: string
          image_url?: string | null
          last_verified_at?: string | null
          location_latitude?: number
          location_longitude?: number
          location_name?: string
          name?: string
          provider?: string | null
          status?: string
          ticket_url?: string | null
        }
        Relationships: []
      }
      otp_codes: {
        Row: {
          attempts: number
          code: string
          consumed: boolean
          created_at: string
          expires_at: string
          id: string
          phone: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          code: string
          consumed?: boolean
          created_at?: string
          expires_at: string
          id?: string
          phone: string
        }
        Update: {
          attempts?: number
          code?: string
          consumed?: boolean
          created_at?: string
          expires_at?: string
          id?: string
          phone?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string
          id: string
          phone_number: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name: string
          id: string
          phone_number: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string
          id?: string
          phone_number?: string
          updated_at?: string
        }
        Relationships: []
      }
      ride_passengers: {
        Row: {
          dropoff_location: string
          fare_share: number | null
          id: string
          joined_at: string
          passenger_id: string
          pickup_location: string
          ride_id: string
        }
        ComputedFields: never
        Insert: {
          dropoff_location: string
          fare_share?: number | null
          id?: string
          joined_at?: string
          passenger_id: string
          pickup_location: string
          ride_id: string
        }
        Update: {
          dropoff_location?: string
          fare_share?: number | null
          id?: string
          joined_at?: string
          passenger_id?: string
          pickup_location?: string
          ride_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ride_passengers_ride_id_fkey"
            columns: ["ride_id"]
            isOneToOne: false
            referencedRelation: "rides"
            referencedColumns: ["id"]
          },
        ]
      }
      rides: {
        Row: {
          actual_end_time: string | null
          actual_start_time: string | null
          created_at: string
          distance_km: number | null
          driver_id: string | null
          driver_rating: number | null
          dropoff_latitude: number
          dropoff_location: string
          dropoff_longitude: number
          estimated_time_minutes: number | null
          event_id: string | null
          fare: number | null
          id: string
          passenger_id: string
          passenger_rating: number | null
          pickup_latitude: number
          pickup_location: string
          pickup_longitude: number
          ride_type: Database["public"]["Enums"]["ride_type"]
          status: Database["public"]["Enums"]["ride_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          actual_end_time?: string | null
          actual_start_time?: string | null
          created_at?: string
          distance_km?: number | null
          driver_id?: string | null
          driver_rating?: number | null
          dropoff_latitude: number
          dropoff_location: string
          dropoff_longitude: number
          estimated_time_minutes?: number | null
          event_id?: string | null
          fare?: number | null
          id?: string
          passenger_id: string
          passenger_rating?: number | null
          pickup_latitude: number
          pickup_location: string
          pickup_longitude: number
          ride_type?: Database["public"]["Enums"]["ride_type"]
          status?: Database["public"]["Enums"]["ride_status"]
          updated_at?: string
        }
        Update: {
          actual_end_time?: string | null
          actual_start_time?: string | null
          created_at?: string
          distance_km?: number | null
          driver_id?: string | null
          driver_rating?: number | null
          dropoff_latitude?: number
          dropoff_location?: string
          dropoff_longitude?: number
          estimated_time_minutes?: number | null
          event_id?: string | null
          fare?: number | null
          id?: string
          passenger_id?: string
          passenger_rating?: number | null
          pickup_latitude?: number
          pickup_location?: string
          pickup_longitude?: number
          ride_type?: Database["public"]["Enums"]["ride_type"]
          status?: Database["public"]["Enums"]["ride_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rides_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      sos_events: {
        Row: {
          id: string
          latitude: number | null
          longitude: number | null
          ride_id: string | null
          sms_failed_count: number | null
          sms_sent_count: number | null
          triggered_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          latitude?: number | null
          longitude?: number | null
          ride_id?: string | null
          sms_failed_count?: number | null
          sms_sent_count?: number | null
          triggered_at?: string
          user_id: string
        }
        Update: {
          id?: string
          latitude?: number | null
          longitude?: number | null
          ride_id?: string | null
          sms_failed_count?: number | null
          sms_sent_count?: number | null
          triggered_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sos_events_ride_id_fkey"
            columns: ["ride_id"]
            isOneToOne: false
            referencedRelation: "rides"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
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
      passenger_can_view_driver: {
        Args: { _driver_user_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "passenger" | "driver" | "admin"
      ride_status:
        | "searching"
        | "matched"
        | "in_progress"
        | "completed"
        | "cancelled"
      ride_type: "solo" | "shared_route" | "shared_event"
      vehicle_type: "auto" | "shared_auto"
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
      app_role: ["passenger", "driver", "admin"],
      ride_status: [
        "searching",
        "matched",
        "in_progress",
        "completed",
        "cancelled",
      ],
      ride_type: ["solo", "shared_route", "shared_event"],
      vehicle_type: ["auto", "shared_auto"],
    },
  },
} as const
