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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      activities: {
        Row: {
          active: boolean
          category: string | null
          category_id: string | null
          created_at: string
          description: string | null
          duration_minutes: number
          id: string
          image_url: string | null
          name: string
          price: number
          service_code: string | null
          updated_at: string
        }
        Insert: {
          active?: boolean
          category?: string | null
          category_id?: string | null
          created_at?: string
          description?: string | null
          duration_minutes?: number
          id?: string
          image_url?: string | null
          name: string
          price?: number
          service_code?: string | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          category?: string | null
          category_id?: string | null
          created_at?: string
          description?: string | null
          duration_minutes?: number
          id?: string
          image_url?: string | null
          name?: string
          price?: number
          service_code?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      ai_suggestions: {
        Row: {
          audience: string
          body: string | null
          created_at: string
          id: string
          sort_order: number
          target_booking_ref: string | null
          target_label: string | null
          title: string
          updated_at: string
        }
        Insert: {
          audience?: string
          body?: string | null
          created_at?: string
          id?: string
          sort_order?: number
          target_booking_ref?: string | null
          target_label?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          audience?: string
          body?: string | null
          created_at?: string
          id?: string
          sort_order?: number
          target_booking_ref?: string | null
          target_label?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      api_config_runs: {
        Row: {
          api_config_id: string
          created_at: string
          duration_ms: number | null
          error: string | null
          id: string
          request_payload: Json | null
          response_body: Json | null
          response_status: number | null
          status: string
        }
        Insert: {
          api_config_id: string
          created_at?: string
          duration_ms?: number | null
          error?: string | null
          id?: string
          request_payload?: Json | null
          response_body?: Json | null
          response_status?: number | null
          status: string
        }
        Update: {
          api_config_id?: string
          created_at?: string
          duration_ms?: number | null
          error?: string | null
          id?: string
          request_payload?: Json | null
          response_body?: Json | null
          response_status?: number | null
          status?: string
        }
        Relationships: []
      }
      api_configs: {
        Row: {
          active: boolean
          auth_config: Json
          auth_type: string
          base_url: string
          body_template: string | null
          created_at: string
          default_headers: Json
          description: string | null
          id: string
          method: string
          name: string
          query_params: Json
          response_path: string | null
          updated_at: string
        }
        Insert: {
          active?: boolean
          auth_config?: Json
          auth_type?: string
          base_url: string
          body_template?: string | null
          created_at?: string
          default_headers?: Json
          description?: string | null
          id?: string
          method?: string
          name: string
          query_params?: Json
          response_path?: string | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          auth_config?: Json
          auth_type?: string
          base_url?: string
          body_template?: string | null
          created_at?: string
          default_headers?: Json
          description?: string | null
          id?: string
          method?: string
          name?: string
          query_params?: Json
          response_path?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          actor_user_id: string | null
          after: Json | null
          before: Json | null
          created_at: string
          entity: string
          entity_id: string | null
          id: string
          metadata: Json
        }
        Insert: {
          action: string
          actor_user_id?: string | null
          after?: Json | null
          before?: Json | null
          created_at?: string
          entity: string
          entity_id?: string | null
          id?: string
          metadata?: Json
        }
        Update: {
          action?: string
          actor_user_id?: string | null
          after?: Json | null
          before?: Json | null
          created_at?: string
          entity?: string
          entity_id?: string | null
          id?: string
          metadata?: Json
        }
        Relationships: []
      }
      bookings: {
        Row: {
          arrival_date: string | null
          booking_reference: string
          created_at: string
          departure_date: string | null
          guest_surname: string
          id: string
          property: string | null
        }
        Insert: {
          arrival_date?: string | null
          booking_reference: string
          created_at?: string
          departure_date?: string | null
          guest_surname: string
          id?: string
          property?: string | null
        }
        Update: {
          arrival_date?: string | null
          booking_reference?: string
          created_at?: string
          departure_date?: string | null
          guest_surname?: string
          id?: string
          property?: string | null
        }
        Relationships: []
      }
      comm_templates: {
        Row: {
          created_at: string
          html_content: string | null
          id: string
          kind: string
          name: string
          preview_text: string | null
          sms_content: string | null
          subject: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          html_content?: string | null
          id?: string
          kind: string
          name: string
          preview_text?: string | null
          sms_content?: string | null
          subject?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          html_content?: string | null
          id?: string
          kind?: string
          name?: string
          preview_text?: string | null
          sms_content?: string | null
          subject?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      dashboard_metrics: {
        Row: {
          created_at: string
          id: string
          label: string
          sort_order: number
          subtitle: string | null
          updated_at: string
          value: string
        }
        Insert: {
          created_at?: string
          id?: string
          label: string
          sort_order?: number
          subtitle?: string | null
          updated_at?: string
          value: string
        }
        Update: {
          created_at?: string
          id?: string
          label?: string
          sort_order?: number
          subtitle?: string | null
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      dining_reservations: {
        Row: {
          booking_reference: string | null
          created_at: string
          guest_name: string
          id: string
          notes: string | null
          party_size: number
          reservation_date: string
          reservation_time: string
          restaurant_id: string | null
          status: string
          table_id: string | null
          updated_at: string
        }
        Insert: {
          booking_reference?: string | null
          created_at?: string
          guest_name: string
          id?: string
          notes?: string | null
          party_size?: number
          reservation_date?: string
          reservation_time: string
          restaurant_id?: string | null
          status?: string
          table_id?: string | null
          updated_at?: string
        }
        Update: {
          booking_reference?: string | null
          created_at?: string
          guest_name?: string
          id?: string
          notes?: string | null
          party_size?: number
          reservation_date?: string
          reservation_time?: string
          restaurant_id?: string | null
          status?: string
          table_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      dining_tables: {
        Row: {
          created_at: string
          id: string
          join_for_date: string | null
          join_from_time: string | null
          join_group: string | null
          join_to_time: string | null
          label: string | null
          reserved_for_date: string | null
          reserved_from_time: string | null
          reserved_note: string | null
          reserved_to_time: string | null
          restaurant_id: string | null
          rotation: number
          seats: number
          shape: string
          table_number: number
          updated_at: string
          x: number
          y: number
        }
        Insert: {
          created_at?: string
          id?: string
          join_for_date?: string | null
          join_from_time?: string | null
          join_group?: string | null
          join_to_time?: string | null
          label?: string | null
          reserved_for_date?: string | null
          reserved_from_time?: string | null
          reserved_note?: string | null
          reserved_to_time?: string | null
          restaurant_id?: string | null
          rotation?: number
          seats?: number
          shape?: string
          table_number: number
          updated_at?: string
          x?: number
          y?: number
        }
        Update: {
          created_at?: string
          id?: string
          join_for_date?: string | null
          join_from_time?: string | null
          join_group?: string | null
          join_to_time?: string | null
          label?: string | null
          reserved_for_date?: string | null
          reserved_from_time?: string | null
          reserved_note?: string | null
          reserved_to_time?: string | null
          restaurant_id?: string | null
          rotation?: number
          seats?: number
          shape?: string
          table_number?: number
          updated_at?: string
          x?: number
          y?: number
        }
        Relationships: []
      }
      feature_flags: {
        Row: {
          config: Json
          description: string | null
          enabled: boolean
          key: string
          updated_at: string
        }
        Insert: {
          config?: Json
          description?: string | null
          enabled?: boolean
          key: string
          updated_at?: string
        }
        Update: {
          config?: Json
          description?: string | null
          enabled?: boolean
          key?: string
          updated_at?: string
        }
        Relationships: []
      }
      field_mappings: {
        Row: {
          api_config_id: string
          column_name: string
          created_at: string
          data_type: string | null
          id: string
          json_path: string
          table_name: string
          updated_at: string
        }
        Insert: {
          api_config_id: string
          column_name: string
          created_at?: string
          data_type?: string | null
          id?: string
          json_path: string
          table_name: string
          updated_at?: string
        }
        Update: {
          api_config_id?: string
          column_name?: string
          created_at?: string
          data_type?: string | null
          id?: string
          json_path?: string
          table_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      guest_cart_items: {
        Row: {
          created_at: string
          guest_id: string
          id: string
          product_id: string
          quantity: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          guest_id: string
          id?: string
          product_id: string
          quantity?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          guest_id?: string
          id?: string
          product_id?: string
          quantity?: number
          updated_at?: string
        }
        Relationships: []
      }
      guest_checkouts: {
        Row: {
          booking_reference: string | null
          created_at: string
          currency: string
          guest_id: string
          id: string
          items_snapshot: Json
          paid_at: string | null
          status: string
          stripe_session_id: string | null
          subtotal_booked: number
          subtotal_prebooked: number
          subtotal_shop: number
          total: number
          updated_at: string
        }
        Insert: {
          booking_reference?: string | null
          created_at?: string
          currency?: string
          guest_id: string
          id?: string
          items_snapshot?: Json
          paid_at?: string | null
          status?: string
          stripe_session_id?: string | null
          subtotal_booked?: number
          subtotal_prebooked?: number
          subtotal_shop?: number
          total?: number
          updated_at?: string
        }
        Update: {
          booking_reference?: string | null
          created_at?: string
          currency?: string
          guest_id?: string
          id?: string
          items_snapshot?: Json
          paid_at?: string | null
          status?: string
          stripe_session_id?: string | null
          subtotal_booked?: number
          subtotal_prebooked?: number
          subtotal_shop?: number
          total?: number
          updated_at?: string
        }
        Relationships: []
      }
      guest_notifications: {
        Row: {
          body: string | null
          booking_reference: string | null
          created_at: string
          guest_id: string | null
          id: string
          kind: string
          read_at: string | null
          title: string
        }
        Insert: {
          body?: string | null
          booking_reference?: string | null
          created_at?: string
          guest_id?: string | null
          id?: string
          kind: string
          read_at?: string | null
          title: string
        }
        Update: {
          body?: string | null
          booking_reference?: string | null
          created_at?: string
          guest_id?: string | null
          id?: string
          kind?: string
          read_at?: string | null
          title?: string
        }
        Relationships: []
      }
      guest_vitals: {
        Row: {
          created_at: string
          diastolic: number | null
          guest_id: string
          heart_rate: number | null
          id: string
          notes: string | null
          recorded_at: string
          systolic: number | null
          weight_kg: number | null
        }
        Insert: {
          created_at?: string
          diastolic?: number | null
          guest_id: string
          heart_rate?: number | null
          id?: string
          notes?: string | null
          recorded_at?: string
          systolic?: number | null
          weight_kg?: number | null
        }
        Update: {
          created_at?: string
          diastolic?: number | null
          guest_id?: string
          heart_rate?: number | null
          id?: string
          notes?: string | null
          recorded_at?: string
          systolic?: number | null
          weight_kg?: number | null
        }
        Relationships: []
      }
      itinerary_items: {
        Row: {
          booking_reference: string | null
          created_at: string
          description: string | null
          guest_id: string | null
          id: string
          kind: string
          meta: Json
          scheduled_for: string | null
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          booking_reference?: string | null
          created_at?: string
          description?: string | null
          guest_id?: string | null
          id?: string
          kind: string
          meta?: Json
          scheduled_for?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          booking_reference?: string | null
          created_at?: string
          description?: string | null
          guest_id?: string | null
          id?: string
          kind?: string
          meta?: Json
          scheduled_for?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      menu_items: {
        Row: {
          active: boolean
          allergens: string[] | null
          created_at: string
          currency: string
          description: string | null
          id: string
          image_url: string | null
          name: string
          price: number
          restaurant_id: string | null
          section_id: string | null
          sort_order: number
          tags: string[] | null
          updated_at: string
        }
        Insert: {
          active?: boolean
          allergens?: string[] | null
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          image_url?: string | null
          name: string
          price?: number
          restaurant_id?: string | null
          section_id?: string | null
          sort_order?: number
          tags?: string[] | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          allergens?: string[] | null
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          image_url?: string | null
          name?: string
          price?: number
          restaurant_id?: string | null
          section_id?: string | null
          sort_order?: number
          tags?: string[] | null
          updated_at?: string
        }
        Relationships: []
      }
      menu_sections: {
        Row: {
          created_at: string
          id: string
          name: string
          restaurant_id: string | null
          sort_order: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          restaurant_id?: string | null
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          restaurant_id?: string | null
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      pms_customer_info: {
        Row: {
          booking_reference: string | null
          created_at: string
          data: Json
          fetched_at: string
          id: string
          updated_at: string
        }
        Insert: {
          booking_reference?: string | null
          created_at?: string
          data?: Json
          fetched_at?: string
          id?: string
          updated_at?: string
        }
        Update: {
          booking_reference?: string | null
          created_at?: string
          data?: Json
          fetched_at?: string
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          booking_reference: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          onboarded_at: string | null
          phone: string | null
          preferences: Json
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          booking_reference?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          onboarded_at?: string | null
          phone?: string | null
          preferences?: Json
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          booking_reference?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          onboarded_at?: string | null
          phone?: string | null
          preferences?: Json
          updated_at?: string
        }
        Relationships: []
      }
      provider_availability: {
        Row: {
          created_at: string
          end_time: string
          id: string
          provider_id: string
          specific_date: string | null
          start_time: string
          weekday: number
        }
        Insert: {
          created_at?: string
          end_time: string
          id?: string
          provider_id: string
          specific_date?: string | null
          start_time: string
          weekday: number
        }
        Update: {
          created_at?: string
          end_time?: string
          id?: string
          provider_id?: string
          specific_date?: string | null
          start_time?: string
          weekday?: number
        }
        Relationships: []
      }
      provider_leave: {
        Row: {
          created_at: string
          ends_at: string
          id: string
          provider_id: string
          reason: string | null
          starts_at: string
        }
        Insert: {
          created_at?: string
          ends_at: string
          id?: string
          provider_id: string
          reason?: string | null
          starts_at: string
        }
        Update: {
          created_at?: string
          ends_at?: string
          id?: string
          provider_id?: string
          reason?: string | null
          starts_at?: string
        }
        Relationships: []
      }
      provider_services: {
        Row: {
          allowed: boolean
          commission: number
          created_at: string
          id: string
          provider_id: string
          service_id: string
        }
        Insert: {
          allowed?: boolean
          commission?: number
          created_at?: string
          id?: string
          provider_id: string
          service_id: string
        }
        Update: {
          allowed?: boolean
          commission?: number
          created_at?: string
          id?: string
          provider_id?: string
          service_id?: string
        }
        Relationships: []
      }
      providers: {
        Row: {
          active: boolean
          avatar_url: string | null
          bio: string | null
          created_at: string
          email: string | null
          employment_status: string | null
          full_name: string
          gender: string | null
          id: string
          phone: string | null
          provider_code: string | null
          role: string | null
          team_id: string | null
          title: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          active?: boolean
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          email?: string | null
          employment_status?: string | null
          full_name: string
          gender?: string | null
          id?: string
          phone?: string | null
          provider_code?: string | null
          role?: string | null
          team_id?: string | null
          title?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          active?: boolean
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          email?: string | null
          employment_status?: string | null
          full_name?: string
          gender?: string | null
          id?: string
          phone?: string | null
          provider_code?: string | null
          role?: string | null
          team_id?: string | null
          title?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      restaurant_availability: {
        Row: {
          close_time: string
          created_at: string
          day_of_week: number | null
          end_time: string | null
          id: string
          open_time: string
          restaurant_id: string
          seating_capacity: number | null
          start_time: string | null
          weekday: number
        }
        Insert: {
          close_time: string
          created_at?: string
          day_of_week?: number | null
          end_time?: string | null
          id?: string
          open_time: string
          restaurant_id: string
          seating_capacity?: number | null
          start_time?: string | null
          weekday: number
        }
        Update: {
          close_time?: string
          created_at?: string
          day_of_week?: number | null
          end_time?: string | null
          id?: string
          open_time?: string
          restaurant_id?: string
          seating_capacity?: number | null
          start_time?: string | null
          weekday?: number
        }
        Relationships: []
      }
      restaurants: {
        Row: {
          active: boolean
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          name: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      room_availability: {
        Row: {
          created_at: string
          day_of_week: number | null
          end_time: string | null
          id: string
          price: number | null
          room_id: string
          specific_date: string | null
          start_time: string | null
          status: string
          the_date: string | null
        }
        Insert: {
          created_at?: string
          day_of_week?: number | null
          end_time?: string | null
          id?: string
          price?: number | null
          room_id: string
          specific_date?: string | null
          start_time?: string | null
          status?: string
          the_date?: string | null
        }
        Update: {
          created_at?: string
          day_of_week?: number | null
          end_time?: string | null
          id?: string
          price?: number | null
          room_id?: string
          specific_date?: string | null
          start_time?: string | null
          status?: string
          the_date?: string | null
        }
        Relationships: []
      }
      room_categories: {
        Row: {
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          name: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      room_provider_priority: {
        Row: {
          created_at: string
          id: string
          position: number
          priority: number
          provider_id: string
          room_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          position?: number
          priority?: number
          provider_id: string
          room_id: string
        }
        Update: {
          created_at?: string
          id?: string
          position?: number
          priority?: number
          provider_id?: string
          room_id?: string
        }
        Relationships: []
      }
      room_service_categories: {
        Row: {
          category_id: string
          created_at: string
          id: string
          room_id: string
        }
        Insert: {
          category_id: string
          created_at?: string
          id?: string
          room_id: string
        }
        Update: {
          category_id?: string
          created_at?: string
          id?: string
          room_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "room_service_categories_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "room_service_categories_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      rooms: {
        Row: {
          active: boolean
          capacity: number
          category_id: string | null
          code: string | null
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          name: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          active?: boolean
          capacity?: number
          category_id?: string | null
          code?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          capacity?: number
          category_id?: string | null
          code?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      saved_reports: {
        Row: {
          category: string | null
          chart_config: Json
          chart_type: string | null
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          is_stock: boolean | null
          name: string
          query_text: string
          updated_at: string
        }
        Insert: {
          category?: string | null
          chart_config?: Json
          chart_type?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_stock?: boolean | null
          name: string
          query_text: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          chart_config?: Json
          chart_type?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_stock?: boolean | null
          name?: string
          query_text?: string
          updated_at?: string
        }
        Relationships: []
      }
      service_availability: {
        Row: {
          created_at: string
          end_time: string
          id: string
          service_id: string
          slot_minutes: number
          start_time: string
          weekday: number
        }
        Insert: {
          created_at?: string
          end_time: string
          id?: string
          service_id: string
          slot_minutes?: number
          start_time: string
          weekday: number
        }
        Update: {
          created_at?: string
          end_time?: string
          id?: string
          service_id?: string
          slot_minutes?: number
          start_time?: string
          weekday?: number
        }
        Relationships: []
      }
      service_bookings: {
        Row: {
          booking_reference: string | null
          created_at: string
          currency: string
          ends_at: string
          guest_id: string | null
          id: string
          notes: string | null
          price: number | null
          provider_id: string | null
          room_id: string | null
          service_id: string
          starts_at: string
          status: string
          updated_at: string
        }
        Insert: {
          booking_reference?: string | null
          created_at?: string
          currency?: string
          ends_at: string
          guest_id?: string | null
          id?: string
          notes?: string | null
          price?: number | null
          provider_id?: string | null
          room_id?: string | null
          service_id: string
          starts_at: string
          status?: string
          updated_at?: string
        }
        Update: {
          booking_reference?: string | null
          created_at?: string
          currency?: string
          ends_at?: string
          guest_id?: string | null
          id?: string
          notes?: string | null
          price?: number | null
          provider_id?: string | null
          room_id?: string | null
          service_id?: string
          starts_at?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      service_categories: {
        Row: {
          active: boolean
          code: string | null
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          name: string
          parent_id: string | null
          sort_order: number
          updated_at: string
        }
        Insert: {
          active?: boolean
          code?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          name: string
          parent_id?: string | null
          sort_order?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          code?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          name?: string
          parent_id?: string | null
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      service_rooms: {
        Row: {
          created_at: string
          id: string
          room_id: string
          service_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          room_id: string
          service_id: string
        }
        Update: {
          created_at?: string
          id?: string
          room_id?: string
          service_id?: string
        }
        Relationships: []
      }
      shop_products: {
        Row: {
          active: boolean
          category: string | null
          created_at: string
          currency: string
          description: string | null
          handle: string | null
          id: string
          image_url: string | null
          name: string
          price: number
          sort_order: number
          source_url: string | null
          stock: number | null
          updated_at: string
        }
        Insert: {
          active?: boolean
          category?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          handle?: string | null
          id?: string
          image_url?: string | null
          name: string
          price?: number
          sort_order?: number
          source_url?: string | null
          stock?: number | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          category?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          handle?: string | null
          id?: string
          image_url?: string | null
          name?: string
          price?: number
          sort_order?: number
          source_url?: string | null
          stock?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      site_config: {
        Row: {
          address: Json | null
          ai_config: Json
          brand_name: string
          contact_email: string | null
          contact_phone: string | null
          currency: string
          favicon_url: string | null
          features: Json
          font_display: string | null
          font_sans: string | null
          footer: Json
          gallery: Json
          hero: Json
          id: string
          integrations: Json
          legal_name: string | null
          locale: string
          logo_dark_url: string | null
          logo_url: string | null
          og_image_url: string | null
          primary_color: string | null
          sections: Json
          singleton: boolean
          social_links: Json
          tagline: string | null
          theme_tokens: Json
          timezone: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          address?: Json | null
          ai_config?: Json
          brand_name?: string
          contact_email?: string | null
          contact_phone?: string | null
          currency?: string
          favicon_url?: string | null
          features?: Json
          font_display?: string | null
          font_sans?: string | null
          footer?: Json
          gallery?: Json
          hero?: Json
          id?: string
          integrations?: Json
          legal_name?: string | null
          locale?: string
          logo_dark_url?: string | null
          logo_url?: string | null
          og_image_url?: string | null
          primary_color?: string | null
          sections?: Json
          singleton?: boolean
          social_links?: Json
          tagline?: string | null
          theme_tokens?: Json
          timezone?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          address?: Json | null
          ai_config?: Json
          brand_name?: string
          contact_email?: string | null
          contact_phone?: string | null
          currency?: string
          favicon_url?: string | null
          features?: Json
          font_display?: string | null
          font_sans?: string | null
          footer?: Json
          gallery?: Json
          hero?: Json
          id?: string
          integrations?: Json
          legal_name?: string | null
          locale?: string
          logo_dark_url?: string | null
          logo_url?: string | null
          og_image_url?: string | null
          primary_color?: string | null
          sections?: Json
          singleton?: boolean
          social_links?: Json
          tagline?: string | null
          theme_tokens?: Json
          timezone?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      staff_invites: {
        Row: {
          accepted_at: string | null
          accepted_by: string | null
          created_at: string
          email: string
          expires_at: string
          id: string
          invited_by: string | null
          role: Database["public"]["Enums"]["app_role"]
          token: string
        }
        Insert: {
          accepted_at?: string | null
          accepted_by?: string | null
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          invited_by?: string | null
          role: Database["public"]["Enums"]["app_role"]
          token?: string
        }
        Update: {
          accepted_at?: string | null
          accepted_by?: string | null
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          invited_by?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          token?: string
        }
        Relationships: []
      }
      stay_curations: {
        Row: {
          body: string | null
          booking_reference: string | null
          created_at: string
          guest_id: string | null
          id: string
          meta: Json
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          body?: string | null
          booking_reference?: string | null
          created_at?: string
          guest_id?: string | null
          id?: string
          meta?: Json
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          body?: string | null
          booking_reference?: string | null
          created_at?: string
          guest_id?: string | null
          id?: string
          meta?: Json
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      strategies: {
        Row: {
          active: boolean
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          latest_version_id: string | null
          name: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          latest_version_id?: string | null
          name: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          latest_version_id?: string | null
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      strategy_executions: {
        Row: {
          created_at: string
          error: string | null
          finished_at: string | null
          id: string
          input: Json
          node_id: string
          output: Json
          run_id: string
          started_at: string | null
          status: string
        }
        Insert: {
          created_at?: string
          error?: string | null
          finished_at?: string | null
          id?: string
          input?: Json
          node_id: string
          output?: Json
          run_id: string
          started_at?: string | null
          status: string
        }
        Update: {
          created_at?: string
          error?: string | null
          finished_at?: string | null
          id?: string
          input?: Json
          node_id?: string
          output?: Json
          run_id?: string
          started_at?: string | null
          status?: string
        }
        Relationships: []
      }
      strategy_runs: {
        Row: {
          created_at: string
          error: string | null
          finished_at: string | null
          id: string
          input: Json
          output: Json
          started_at: string | null
          status: string
          strategy_id: string
          version_id: string | null
        }
        Insert: {
          created_at?: string
          error?: string | null
          finished_at?: string | null
          id?: string
          input?: Json
          output?: Json
          started_at?: string | null
          status?: string
          strategy_id: string
          version_id?: string | null
        }
        Update: {
          created_at?: string
          error?: string | null
          finished_at?: string | null
          id?: string
          input?: Json
          output?: Json
          started_at?: string | null
          status?: string
          strategy_id?: string
          version_id?: string | null
        }
        Relationships: []
      }
      strategy_schedules: {
        Row: {
          active: boolean
          created_at: string
          cron: string
          id: string
          next_run_at: string | null
          strategy_id: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          cron: string
          id?: string
          next_run_at?: string | null
          strategy_id: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          cron?: string
          id?: string
          next_run_at?: string | null
          strategy_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      strategy_versions: {
        Row: {
          created_at: string
          created_by: string | null
          graph: Json
          id: string
          strategy_id: string
          version: number
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          graph?: Json
          id?: string
          strategy_id: string
          version: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          graph?: Json
          id?: string
          strategy_id?: string
          version?: number
        }
        Relationships: []
      }
      table_mappings: {
        Row: {
          created_at: string
          id: string
          mapping: Json
          source_table: string
          target_table: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          mapping?: Json
          source_table: string
          target_table: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          mapping?: Json
          source_table?: string
          target_table?: string
          updated_at?: string
        }
        Relationships: []
      }
      team_categories: {
        Row: {
          code: string | null
          created_at: string
          description: string | null
          id: string
          name: string
          parent_id: string | null
          sort_order: number
        }
        Insert: {
          code?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name: string
          parent_id?: string | null
          sort_order?: number
        }
        Update: {
          code?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          parent_id?: string | null
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "team_categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "team_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      team_service_categories: {
        Row: {
          category_id: string
          created_at: string
          id: string
          team_id: string
        }
        Insert: {
          category_id: string
          created_at?: string
          id?: string
          team_id: string
        }
        Update: {
          category_id?: string
          created_at?: string
          id?: string
          team_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_service_categories_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_service_categories_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      teams: {
        Row: {
          category_id: string | null
          created_at: string
          description: string | null
          id: string
          leader_user_id: string | null
          name: string
          updated_at: string
        }
        Insert: {
          category_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          leader_user_id?: string | null
          name: string
          updated_at?: string
        }
        Update: {
          category_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          leader_user_id?: string | null
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      treatments: {
        Row: {
          active: boolean
          category_id: string | null
          cleanup_minutes: number
          created_at: string
          currency: string
          description: string | null
          duration_minutes: number
          group_bookable: boolean
          id: string
          image_url: string | null
          is_special: boolean
          max_participants: number
          min_notice_hrs: number
          name: string
          posting_code: string | null
          price: number
          service_code: string | null
          setup_minutes: number
          sort_order: number
          special_price: number | null
          updated_at: string
        }
        Insert: {
          active?: boolean
          category_id?: string | null
          cleanup_minutes?: number
          created_at?: string
          currency?: string
          description?: string | null
          duration_minutes?: number
          group_bookable?: boolean
          id?: string
          image_url?: string | null
          is_special?: boolean
          max_participants?: number
          min_notice_hrs?: number
          name: string
          posting_code?: string | null
          price?: number
          service_code?: string | null
          setup_minutes?: number
          sort_order?: number
          special_price?: number | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          category_id?: string | null
          cleanup_minutes?: number
          created_at?: string
          currency?: string
          description?: string | null
          duration_minutes?: number
          group_bookable?: boolean
          id?: string
          image_url?: string | null
          is_special?: boolean
          max_participants?: number
          min_notice_hrs?: number
          name?: string
          posting_code?: string | null
          price?: number
          service_code?: string | null
          setup_minutes?: number
          sort_order?: number
          special_price?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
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
      workflow_runs: {
        Row: {
          created_at: string
          finished_at: string | null
          id: string
          input: Json
          output: Json
          started_at: string | null
          status: string
          workflow_id: string
        }
        Insert: {
          created_at?: string
          finished_at?: string | null
          id?: string
          input?: Json
          output?: Json
          started_at?: string | null
          status?: string
          workflow_id: string
        }
        Update: {
          created_at?: string
          finished_at?: string | null
          id?: string
          input?: Json
          output?: Json
          started_at?: string | null
          status?: string
          workflow_id?: string
        }
        Relationships: []
      }
      workflow_status: {
        Row: {
          created_at: string
          id: string
          key: string
          value: string | null
          workflow_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          key: string
          value?: string | null
          workflow_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          key?: string
          value?: string | null
          workflow_id?: string | null
        }
        Relationships: []
      }
      workflow_steps: {
        Row: {
          created_at: string
          error: string | null
          finished_at: string | null
          id: string
          input: Json
          output: Json
          started_at: string | null
          status: string
          step_key: string
          workflow_run_id: string
        }
        Insert: {
          created_at?: string
          error?: string | null
          finished_at?: string | null
          id?: string
          input?: Json
          output?: Json
          started_at?: string | null
          status: string
          step_key: string
          workflow_run_id: string
        }
        Update: {
          created_at?: string
          error?: string | null
          finished_at?: string | null
          id?: string
          input?: Json
          output?: Json
          started_at?: string | null
          status?: string
          step_key?: string
          workflow_run_id?: string
        }
        Relationships: []
      }
      workflows: {
        Row: {
          active: boolean
          created_at: string
          created_by: string | null
          definition: Json
          description: string | null
          id: string
          name: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          created_by?: string | null
          definition?: Json
          description?: string | null
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          created_by?: string | null
          definition?: Json
          description?: string | null
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      clear_all_demo_data: { Args: never; Returns: undefined }
      execute_report_select: { Args: { _sql: string }; Returns: Json }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "staff" | "team_leader" | "provider" | "guest"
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
      app_role: ["admin", "staff", "team_leader", "provider", "guest"],
    },
  },
} as const
