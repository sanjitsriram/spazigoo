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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      bookings: {
        Row: {
          booked_at: string | null
          business_id: string
          cancelled_at: string | null
          cargo_description: string | null
          confirmed_at: string | null
          created_at: string
          currency: string | null
          delivery_city: string | null
          free_space_id: string
          id: string
          notes: string | null
          offered_price: number | null
          pallet_count: number | null
          pickup_city: string | null
          rejected_at: string | null
          special_requirements: string | null
          status: string
          transport_company_id: string
          updated_at: string
          volume_cbm: number | null
          weight_kg: number | null
        }
        Insert: {
          booked_at?: string | null
          business_id: string
          cancelled_at?: string | null
          cargo_description?: string | null
          confirmed_at?: string | null
          created_at?: string
          currency?: string | null
          delivery_city?: string | null
          free_space_id: string
          id?: string
          notes?: string | null
          offered_price?: number | null
          pallet_count?: number | null
          pickup_city?: string | null
          rejected_at?: string | null
          special_requirements?: string | null
          status?: string
          transport_company_id: string
          updated_at?: string
          volume_cbm?: number | null
          weight_kg?: number | null
        }
        Update: {
          booked_at?: string | null
          business_id?: string
          cancelled_at?: string | null
          cargo_description?: string | null
          confirmed_at?: string | null
          created_at?: string
          currency?: string | null
          delivery_city?: string | null
          free_space_id?: string
          id?: string
          notes?: string | null
          offered_price?: number | null
          pallet_count?: number | null
          pickup_city?: string | null
          rejected_at?: string | null
          special_requirements?: string | null
          status?: string
          transport_company_id?: string
          updated_at?: string
          volume_cbm?: number | null
          weight_kg?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "bookings_free_space_id_fkey"
            columns: ["free_space_id"]
            isOneToOne: false
            referencedRelation: "free_spaces"
            referencedColumns: ["id"]
          },
        ]
      }
      carrier_scores: {
        Row: {
          avg_review_rating: number | null
          cancellation_rate: number | null
          company_id: string
          id: string
          on_time_rate: number | null
          overall_score: number
          response_time_hours: number | null
          total_bookings: number | null
          total_deliveries: number | null
          total_reviews: number | null
          updated_at: string
        }
        Insert: {
          avg_review_rating?: number | null
          cancellation_rate?: number | null
          company_id: string
          id?: string
          on_time_rate?: number | null
          overall_score?: number
          response_time_hours?: number | null
          total_bookings?: number | null
          total_deliveries?: number | null
          total_reviews?: number | null
          updated_at?: string
        }
        Update: {
          avg_review_rating?: number | null
          cancellation_rate?: number | null
          company_id?: string
          id?: string
          on_time_rate?: number | null
          overall_score?: number
          response_time_hours?: number | null
          total_bookings?: number | null
          total_deliveries?: number | null
          total_reviews?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      driver_locations: {
        Row: {
          accuracy: number | null
          driver_id: string | null
          heading: number | null
          id: string
          lat: number
          lng: number
          speed: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          accuracy?: number | null
          driver_id?: string | null
          heading?: number | null
          id?: string
          lat: number
          lng: number
          speed?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          accuracy?: number | null
          driver_id?: string | null
          heading?: number | null
          id?: string
          lat?: number
          lng?: number
          speed?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "driver_locations_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
        ]
      }
      drivers: {
        Row: {
          adr_certified: boolean | null
          avatar_url: string | null
          company_id: string
          cpc_expiry: string | null
          created_at: string
          email: string | null
          full_name: string
          id: string
          license_expiry: string | null
          license_type: string | null
          medical_expiry: string | null
          notes: string | null
          phone: string | null
          status: string
          updated_at: string
        }
        Insert: {
          adr_certified?: boolean | null
          avatar_url?: string | null
          company_id: string
          cpc_expiry?: string | null
          created_at?: string
          email?: string | null
          full_name: string
          id?: string
          license_expiry?: string | null
          license_type?: string | null
          medical_expiry?: string | null
          notes?: string | null
          phone?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          adr_certified?: boolean | null
          avatar_url?: string | null
          company_id?: string
          cpc_expiry?: string | null
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          license_expiry?: string | null
          license_type?: string | null
          medical_expiry?: string | null
          notes?: string | null
          phone?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      epod: {
        Row: {
          booking_id: string | null
          created_at: string
          driver_id: string | null
          gps_accuracy: number | null
          gps_lat: number | null
          gps_lng: number | null
          id: string
          load_id: string
          notes: string | null
          photo_urls: string[] | null
          recipient_name: string | null
          signature_url: string | null
          submitted_at: string
          submitted_by: string
        }
        Insert: {
          booking_id?: string | null
          created_at?: string
          driver_id?: string | null
          gps_accuracy?: number | null
          gps_lat?: number | null
          gps_lng?: number | null
          id?: string
          load_id: string
          notes?: string | null
          photo_urls?: string[] | null
          recipient_name?: string | null
          signature_url?: string | null
          submitted_at?: string
          submitted_by: string
        }
        Update: {
          booking_id?: string | null
          created_at?: string
          driver_id?: string | null
          gps_accuracy?: number | null
          gps_lat?: number | null
          gps_lng?: number | null
          id?: string
          load_id?: string
          notes?: string | null
          photo_urls?: string[] | null
          recipient_name?: string | null
          signature_url?: string | null
          submitted_at?: string
          submitted_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "epod_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "epod_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "epod_load_id_fkey"
            columns: ["load_id"]
            isOneToOne: false
            referencedRelation: "loads"
            referencedColumns: ["id"]
          },
        ]
      }
      free_spaces: {
        Row: {
          arrival_date: string | null
          available_capacity_cbm: number | null
          available_capacity_kg: number | null
          cargo_type: string | null
          company_id: string
          contact_name: string | null
          contact_phone: string | null
          created_at: string
          currency: string | null
          departure_date: string
          destination_address: string | null
          destination_city: string
          destination_lat: number | null
          destination_lng: number | null
          driver_id: string | null
          equipment_type: string | null
          existing_cargo_description: string | null
          id: string
          load_type: string | null
          loading_type: string | null
          max_pallets: number | null
          notes: string | null
          origin_address: string | null
          origin_city: string
          origin_lat: number | null
          origin_lng: number | null
          pickup_time_end: string | null
          pickup_time_start: string | null
          price_flat: number | null
          price_per_kg: number | null
          stackable: boolean | null
          status: string
          temp_max: number | null
          temp_min: number | null
          temperature_controlled: boolean | null
          total_capacity_cbm: number | null
          total_capacity_kg: number | null
          truck_id: string | null
          updated_at: string
          used_capacity_cbm: number | null
          used_capacity_kg: number | null
          waypoint_cities: string[] | null
        }
        Insert: {
          arrival_date?: string | null
          available_capacity_cbm?: number | null
          available_capacity_kg?: number | null
          cargo_type?: string | null
          company_id: string
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          currency?: string | null
          departure_date: string
          destination_address?: string | null
          destination_city: string
          destination_lat?: number | null
          destination_lng?: number | null
          driver_id?: string | null
          equipment_type?: string | null
          existing_cargo_description?: string | null
          id?: string
          load_type?: string | null
          loading_type?: string | null
          max_pallets?: number | null
          notes?: string | null
          origin_address?: string | null
          origin_city: string
          origin_lat?: number | null
          origin_lng?: number | null
          pickup_time_end?: string | null
          pickup_time_start?: string | null
          price_flat?: number | null
          price_per_kg?: number | null
          stackable?: boolean | null
          status?: string
          temp_max?: number | null
          temp_min?: number | null
          temperature_controlled?: boolean | null
          total_capacity_cbm?: number | null
          total_capacity_kg?: number | null
          truck_id?: string | null
          updated_at?: string
          used_capacity_cbm?: number | null
          used_capacity_kg?: number | null
          waypoint_cities?: string[] | null
        }
        Update: {
          arrival_date?: string | null
          available_capacity_cbm?: number | null
          available_capacity_kg?: number | null
          cargo_type?: string | null
          company_id?: string
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          currency?: string | null
          departure_date?: string
          destination_address?: string | null
          destination_city?: string
          destination_lat?: number | null
          destination_lng?: number | null
          driver_id?: string | null
          equipment_type?: string | null
          existing_cargo_description?: string | null
          id?: string
          load_type?: string | null
          loading_type?: string | null
          max_pallets?: number | null
          notes?: string | null
          origin_address?: string | null
          origin_city?: string
          origin_lat?: number | null
          origin_lng?: number | null
          pickup_time_end?: string | null
          pickup_time_start?: string | null
          price_flat?: number | null
          price_per_kg?: number | null
          stackable?: boolean | null
          status?: string
          temp_max?: number | null
          temp_min?: number | null
          temperature_controlled?: boolean | null
          total_capacity_cbm?: number | null
          total_capacity_kg?: number | null
          truck_id?: string | null
          updated_at?: string
          used_capacity_cbm?: number | null
          used_capacity_kg?: number | null
          waypoint_cities?: string[] | null
        }
        Relationships: [
          {
            foreignKeyName: "free_spaces_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "free_spaces_truck_id_fkey"
            columns: ["truck_id"]
            isOneToOne: false
            referencedRelation: "trucks"
            referencedColumns: ["id"]
          },
        ]
      }
      loads: {
        Row: {
          assigned_at: string | null
          bol_number: string | null
          cargo_description: string
          commodity_type: string | null
          company_id: string
          created_at: string
          customer_company: string | null
          customer_email: string | null
          customer_name: string | null
          customer_phone: string | null
          delivered_at: string | null
          delivery_address: string | null
          delivery_city: string
          delivery_contact_name: string | null
          delivery_contact_phone: string | null
          delivery_date: string | null
          delivery_lat: number | null
          delivery_lng: number | null
          delivery_notes: string | null
          delivery_time_end: string | null
          delivery_time_start: string | null
          driver_id: string | null
          driver_instructions: string | null
          hazmat_class: string | null
          id: string
          in_transit_at: string | null
          invoiced_at: string | null
          is_fragile: boolean | null
          is_hazmat: boolean | null
          is_stackable: boolean | null
          load_number: string
          pallet_count: number | null
          payment_terms: string | null
          picked_up_at: string | null
          pickup_address: string | null
          pickup_city: string
          pickup_contact_name: string | null
          pickup_contact_phone: string | null
          pickup_date: string
          pickup_lat: number | null
          pickup_lng: number | null
          pickup_notes: string | null
          pickup_time_end: string | null
          pickup_time_start: string | null
          piece_count: number | null
          rate: number | null
          rate_currency: string | null
          reference_number: string | null
          requires_adr: boolean | null
          status: string
          temp_max: number | null
          temp_min: number | null
          temperature_controlled: boolean | null
          truck_id: string | null
          updated_at: string
          volume_cbm: number | null
          weight_kg: number | null
        }
        Insert: {
          assigned_at?: string | null
          bol_number?: string | null
          cargo_description: string
          commodity_type?: string | null
          company_id: string
          created_at?: string
          customer_company?: string | null
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          delivered_at?: string | null
          delivery_address?: string | null
          delivery_city: string
          delivery_contact_name?: string | null
          delivery_contact_phone?: string | null
          delivery_date?: string | null
          delivery_lat?: number | null
          delivery_lng?: number | null
          delivery_notes?: string | null
          delivery_time_end?: string | null
          delivery_time_start?: string | null
          driver_id?: string | null
          driver_instructions?: string | null
          hazmat_class?: string | null
          id?: string
          in_transit_at?: string | null
          invoiced_at?: string | null
          is_fragile?: boolean | null
          is_hazmat?: boolean | null
          is_stackable?: boolean | null
          load_number: string
          pallet_count?: number | null
          payment_terms?: string | null
          picked_up_at?: string | null
          pickup_address?: string | null
          pickup_city: string
          pickup_contact_name?: string | null
          pickup_contact_phone?: string | null
          pickup_date: string
          pickup_lat?: number | null
          pickup_lng?: number | null
          pickup_notes?: string | null
          pickup_time_end?: string | null
          pickup_time_start?: string | null
          piece_count?: number | null
          rate?: number | null
          rate_currency?: string | null
          reference_number?: string | null
          requires_adr?: boolean | null
          status?: string
          temp_max?: number | null
          temp_min?: number | null
          temperature_controlled?: boolean | null
          truck_id?: string | null
          updated_at?: string
          volume_cbm?: number | null
          weight_kg?: number | null
        }
        Update: {
          assigned_at?: string | null
          bol_number?: string | null
          cargo_description?: string
          commodity_type?: string | null
          company_id?: string
          created_at?: string
          customer_company?: string | null
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          delivered_at?: string | null
          delivery_address?: string | null
          delivery_city?: string
          delivery_contact_name?: string | null
          delivery_contact_phone?: string | null
          delivery_date?: string | null
          delivery_lat?: number | null
          delivery_lng?: number | null
          delivery_notes?: string | null
          delivery_time_end?: string | null
          delivery_time_start?: string | null
          driver_id?: string | null
          driver_instructions?: string | null
          hazmat_class?: string | null
          id?: string
          in_transit_at?: string | null
          invoiced_at?: string | null
          is_fragile?: boolean | null
          is_hazmat?: boolean | null
          is_stackable?: boolean | null
          load_number?: string
          pallet_count?: number | null
          payment_terms?: string | null
          picked_up_at?: string | null
          pickup_address?: string | null
          pickup_city?: string
          pickup_contact_name?: string | null
          pickup_contact_phone?: string | null
          pickup_date?: string
          pickup_lat?: number | null
          pickup_lng?: number | null
          pickup_notes?: string | null
          pickup_time_end?: string | null
          pickup_time_start?: string | null
          piece_count?: number | null
          rate?: number | null
          rate_currency?: string | null
          reference_number?: string | null
          requires_adr?: boolean | null
          status?: string
          temp_max?: number | null
          temp_min?: number | null
          temperature_controlled?: boolean | null
          truck_id?: string | null
          updated_at?: string
          volume_cbm?: number | null
          weight_kg?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "loads_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loads_truck_id_fkey"
            columns: ["truck_id"]
            isOneToOne: false
            referencedRelation: "trucks"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          description: string | null
          id: string
          read: boolean
          reference_id: string | null
          reference_type: string | null
          title: string
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          read?: boolean
          reference_id?: string | null
          reference_type?: string | null
          title: string
          type?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          read?: boolean
          reference_id?: string | null
          reference_type?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          cover_photo_url: string | null
          created_at: string
          email: string | null
          email_notifications: boolean | null
          employee_id: string | null
          full_name: string | null
          id: string
          push_notifications: boolean | null
          role: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          cover_photo_url?: string | null
          created_at?: string
          email?: string | null
          email_notifications?: boolean | null
          employee_id?: string | null
          full_name?: string | null
          id?: string
          push_notifications?: boolean | null
          role?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          cover_photo_url?: string | null
          created_at?: string
          email?: string | null
          email_notifications?: boolean | null
          employee_id?: string | null
          full_name?: string | null
          id?: string
          push_notifications?: boolean | null
          role?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      reviews: {
        Row: {
          booking_id: string
          comment: string | null
          created_at: string
          id: string
          rating: number
          reviewer_id: string
          transport_company_id: string
        }
        Insert: {
          booking_id: string
          comment?: string | null
          created_at?: string
          id?: string
          rating: number
          reviewer_id: string
          transport_company_id: string
        }
        Update: {
          booking_id?: string
          comment?: string | null
          created_at?: string
          id?: string
          rating?: number
          reviewer_id?: string
          transport_company_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      route_pricing: {
        Row: {
          avg_price: number | null
          booking_count: number | null
          demand_score: number | null
          destination_city: string
          id: string
          max_price: number | null
          min_price: number | null
          origin_city: string
          suggested_price_high: number | null
          suggested_price_low: number | null
          supply_count: number | null
          updated_at: string
        }
        Insert: {
          avg_price?: number | null
          booking_count?: number | null
          demand_score?: number | null
          destination_city: string
          id?: string
          max_price?: number | null
          min_price?: number | null
          origin_city: string
          suggested_price_high?: number | null
          suggested_price_low?: number | null
          supply_count?: number | null
          updated_at?: string
        }
        Update: {
          avg_price?: number | null
          booking_count?: number | null
          demand_score?: number | null
          destination_city?: string
          id?: string
          max_price?: number | null
          min_price?: number | null
          origin_city?: string
          suggested_price_high?: number | null
          suggested_price_low?: number | null
          supply_count?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      trucks: {
        Row: {
          assigned_driver_id: string | null
          capacity_cbm: number | null
          capacity_kg: number | null
          company_id: string
          created_at: string
          fuel_type: string | null
          id: string
          insurance_expiry: string | null
          mileage: number | null
          model: string
          next_service_date: string | null
          notes: string | null
          plate_number: string
          status: string
          truck_type: string
          updated_at: string
          year: number | null
        }
        Insert: {
          assigned_driver_id?: string | null
          capacity_cbm?: number | null
          capacity_kg?: number | null
          company_id: string
          created_at?: string
          fuel_type?: string | null
          id?: string
          insurance_expiry?: string | null
          mileage?: number | null
          model: string
          next_service_date?: string | null
          notes?: string | null
          plate_number: string
          status?: string
          truck_type?: string
          updated_at?: string
          year?: number | null
        }
        Update: {
          assigned_driver_id?: string | null
          capacity_cbm?: number | null
          capacity_kg?: number | null
          company_id?: string
          created_at?: string
          fuel_type?: string | null
          id?: string
          insurance_expiry?: string | null
          mileage?: number | null
          model?: string
          next_service_date?: string | null
          notes?: string | null
          plate_number?: string
          status?: string
          truck_type?: string
          updated_at?: string
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "trucks_assigned_driver_id_fkey"
            columns: ["assigned_driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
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
      cleanup_stale_listings: { Args: never; Returns: undefined }
      get_auth_email: { Args: never; Returns: string }
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      recalculate_carrier_scores: { Args: never; Returns: undefined }
      update_route_pricing: { Args: never; Returns: undefined }
    }
    Enums: {
      app_role: "admin" | "transport_company" | "business" | "driver"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      app_role: ["admin", "transport_company", "business", "driver"],
    },
  },
} as const
