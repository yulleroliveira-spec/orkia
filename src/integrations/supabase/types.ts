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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      account_members: {
        Row: {
          account_id: string
          active: boolean
          created_at: string
          profile_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          active?: boolean
          created_at?: string
          profile_id: string
        }
        Update: {
          account_id?: string
          active?: boolean
          created_at?: string
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "account_members_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "account_members_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      accounts: {
        Row: {
          card_credit_percent: number
          card_debit_percent: number
          card_fee_share_percent: number
          created_at: string
          extras_ladder: boolean
          id: string
          modules: NonNullable<Json>
          name: string
          referral_commission_percent: number
          staff_consumption_percent: number
          staff_service_discount_percent: number
        }
        ComputedFields: never
        Insert: {
          card_credit_percent?: number
          card_debit_percent?: number
          card_fee_share_percent?: number
          created_at?: string
          extras_ladder?: boolean
          id?: string
          modules?: NonNullable<Json>
          name: string
          referral_commission_percent?: number
          staff_consumption_percent?: number
          staff_service_discount_percent?: number
        }
        Update: {
          card_credit_percent?: number
          card_debit_percent?: number
          card_fee_share_percent?: number
          created_at?: string
          extras_ladder?: boolean
          id?: string
          modules?: NonNullable<Json>
          name?: string
          referral_commission_percent?: number
          staff_consumption_percent?: number
          staff_service_discount_percent?: number
        }
        Relationships: []
      }
      agent_channels: {
        Row: {
          account_id: string
          active: boolean
          business_name: string | null
          connection_status: string
          created_at: string
          display_name: string
          greeting: string | null
          handoff_phone: string | null
          id: string
          instance_name: string | null
          phone_e164: string | null
          provider: string
          webhook_token: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          active?: boolean
          business_name?: string | null
          connection_status?: string
          created_at?: string
          display_name?: string
          greeting?: string | null
          handoff_phone?: string | null
          id?: string
          instance_name?: string | null
          phone_e164?: string | null
          provider?: string
          webhook_token: string
        }
        Update: {
          account_id?: string
          active?: boolean
          business_name?: string | null
          connection_status?: string
          created_at?: string
          display_name?: string
          greeting?: string | null
          handoff_phone?: string | null
          id?: string
          instance_name?: string | null
          phone_e164?: string | null
          provider?: string
          webhook_token?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_channels_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: true
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_conversations: {
        Row: {
          account_id: string
          client_id: string | null
          created_at: string
          external_key: string
          id: string
          last_message_at: string
          mode: string
          status: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          client_id?: string | null
          created_at?: string
          external_key: string
          id?: string
          last_message_at?: string
          mode?: string
          status?: string
        }
        Update: {
          account_id?: string
          client_id?: string | null
          created_at?: string
          external_key?: string
          id?: string
          last_message_at?: string
          mode?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_conversations_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_conversations_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_messages: {
        Row: {
          account_id: string
          body: string
          conversation_id: string
          created_at: string
          direction: string
          id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          body: string
          conversation_id: string
          created_at?: string
          direction: string
          id?: string
        }
        Update: {
          account_id?: string
          body?: string
          conversation_id?: string
          created_at?: string
          direction?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_messages_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "agent_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      appointments: {
        Row: {
          account_id: string
          client_id: string | null
          created_at: string
          encaixe: boolean
          ends_at: string
          id: string
          kind: string
          order_id: string | null
          professional_id: string
          service_id: string | null
          starts_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          client_id?: string | null
          created_at?: string
          encaixe?: boolean
          ends_at: string
          id?: string
          kind: string
          order_id?: string | null
          professional_id: string
          service_id?: string | null
          starts_at: string
          status: string
        }
        Update: {
          account_id?: string
          client_id?: string | null
          created_at?: string
          encaixe?: boolean
          ends_at?: string
          id?: string
          kind?: string
          order_id?: string | null
          professional_id?: string
          service_id?: string | null
          starts_at?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointments_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      bank_accounts: {
        Row: {
          account_id: string
          active: boolean
          code: string | null
          created_at: string
          id: string
          institution: string | null
          kind: string
          name: string
          opening_cents: number
          opening_on: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          active?: boolean
          code?: string | null
          created_at?: string
          id?: string
          institution?: string | null
          kind: string
          name: string
          opening_cents?: number
          opening_on?: string | null
        }
        Update: {
          account_id?: string
          active?: boolean
          code?: string | null
          created_at?: string
          id?: string
          institution?: string | null
          kind?: string
          name?: string
          opening_cents?: number
          opening_on?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bank_accounts_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      card_acquirers: {
        Row: {
          account_id: string
          active: boolean
          created_at: string
          credit_bps: number
          debit_bps: number
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          active?: boolean
          created_at?: string
          credit_bps?: number
          debit_bps?: number
          id?: string
          name: string
        }
        Update: {
          account_id?: string
          active?: boolean
          created_at?: string
          credit_bps?: number
          debit_bps?: number
          id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "card_acquirers_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      card_brands: {
        Row: {
          account_id: string
          acquirer_id: string
          active: boolean
          created_at: string
          credit_bps: number
          debit_bps: number
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          acquirer_id: string
          active?: boolean
          created_at?: string
          credit_bps?: number
          debit_bps?: number
          id?: string
          name: string
        }
        Update: {
          account_id?: string
          acquirer_id?: string
          active?: boolean
          created_at?: string
          credit_bps?: number
          debit_bps?: number
          id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "card_brands_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "card_brands_acquirer_id_fkey"
            columns: ["acquirer_id"]
            isOneToOne: false
            referencedRelation: "card_acquirers"
            referencedColumns: ["id"]
          },
        ]
      }
      card_fee_shares: {
        Row: {
          abatement_cents: number
          account_id: string
          id: string
          line_id: string
          payment_id: string
        }
        ComputedFields: never
        Insert: {
          abatement_cents: number
          account_id: string
          id?: string
          line_id: string
          payment_id: string
        }
        Update: {
          abatement_cents?: number
          account_id?: string
          id?: string
          line_id?: string
          payment_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "card_fee_shares_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "card_fee_shares_line_id_fkey"
            columns: ["line_id"]
            isOneToOne: false
            referencedRelation: "order_lines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "card_fee_shares_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
        ]
      }
      card_settlements: {
        Row: {
          account_id: string
          amount_cents: number
          bank_account_id: string
          created_at: string
          created_by: string | null
          credit_card_id: string
          id: string
          paid_on: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          amount_cents: number
          bank_account_id: string
          created_at?: string
          created_by?: string | null
          credit_card_id: string
          id?: string
          paid_on: string
        }
        Update: {
          account_id?: string
          amount_cents?: number
          bank_account_id?: string
          created_at?: string
          created_by?: string | null
          credit_card_id?: string
          id?: string
          paid_on?: string
        }
        Relationships: [
          {
            foreignKeyName: "card_settlements_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "card_settlements_bank_account_id_fkey"
            columns: ["bank_account_id"]
            isOneToOne: false
            referencedRelation: "bank_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "card_settlements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "card_settlements_credit_card_id_fkey"
            columns: ["credit_card_id"]
            isOneToOne: false
            referencedRelation: "credit_cards"
            referencedColumns: ["id"]
          },
        ]
      }
      cash_movements: {
        Row: {
          account_id: string
          amount_cents: number
          created_at: string
          day: string
          id: string
          label: string
          order_id: string | null
          origin: string
          payment_id: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          amount_cents: number
          created_at?: string
          day: string
          id?: string
          label: string
          order_id?: string | null
          origin: string
          payment_id?: string | null
        }
        Update: {
          account_id?: string
          amount_cents?: number
          created_at?: string
          day?: string
          id?: string
          label?: string
          order_id?: string | null
          origin?: string
          payment_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cash_movements_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cash_movements_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cash_movements_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
        ]
      }
      chart_accounts: {
        Row: {
          account_id: string
          active: boolean
          code: string
          created_at: string
          dfc_group_1: string | null
          dfc_group_2: string | null
          dre_group_1: string | null
          dre_group_2: string | null
          id: string
          name: string
          synthetic_name: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          active?: boolean
          code: string
          created_at?: string
          dfc_group_1?: string | null
          dfc_group_2?: string | null
          dre_group_1?: string | null
          dre_group_2?: string | null
          id?: string
          name: string
          synthetic_name?: string | null
        }
        Update: {
          account_id?: string
          active?: boolean
          code?: string
          created_at?: string
          dfc_group_1?: string | null
          dfc_group_2?: string | null
          dre_group_1?: string | null
          dre_group_2?: string | null
          id?: string
          name?: string
          synthetic_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chart_accounts_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      client_packages: {
        Row: {
          account_id: string
          cancel_reason: string | null
          client_id: string
          created_at: string
          first_used_on: string | null
          id: string
          name: string
          order_id: string | null
          order_line_id: string | null
          package_id: string | null
          price_cents: number
          sale_commission_percent: number | null
          sold_on: string
          status: string
          valid_until: string | null
          validity_days: number
        }
        ComputedFields: never
        Insert: {
          account_id: string
          cancel_reason?: string | null
          client_id: string
          created_at?: string
          first_used_on?: string | null
          id?: string
          name: string
          order_id?: string | null
          order_line_id?: string | null
          package_id?: string | null
          price_cents: number
          sale_commission_percent?: number | null
          sold_on: string
          status: string
          valid_until?: string | null
          validity_days: number
        }
        Update: {
          account_id?: string
          cancel_reason?: string | null
          client_id?: string
          created_at?: string
          first_used_on?: string | null
          id?: string
          name?: string
          order_id?: string | null
          order_line_id?: string | null
          package_id?: string | null
          price_cents?: number
          sale_commission_percent?: number | null
          sold_on?: string
          status?: string
          valid_until?: string | null
          validity_days?: number
        }
        Relationships: [
          {
            foreignKeyName: "client_packages_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_packages_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_packages_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_packages_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "packages"
            referencedColumns: ["id"]
          },
        ]
      }
      clients: {
        Row: {
          account_id: string
          active: boolean
          address: string | null
          birth_date: string | null
          channel: string
          cpf: string | null
          created_at: string
          email: string | null
          from_outside: boolean
          id: string
          incomplete: boolean
          landline: string | null
          name: string
          notes: string | null
          phone: string
          referral_commission_percent: number | null
          referrer_client_id: string | null
          referrer_professional_id: string | null
          rg: string | null
          sex: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          active?: boolean
          address?: string | null
          birth_date?: string | null
          channel?: string
          cpf?: string | null
          created_at?: string
          email?: string | null
          from_outside?: boolean
          id?: string
          incomplete?: boolean
          landline?: string | null
          name: string
          notes?: string | null
          phone: string
          referral_commission_percent?: number | null
          referrer_client_id?: string | null
          referrer_professional_id?: string | null
          rg?: string | null
          sex?: string | null
        }
        Update: {
          account_id?: string
          active?: boolean
          address?: string | null
          birth_date?: string | null
          channel?: string
          cpf?: string | null
          created_at?: string
          email?: string | null
          from_outside?: boolean
          id?: string
          incomplete?: boolean
          landline?: string | null
          name?: string
          notes?: string | null
          phone?: string
          referral_commission_percent?: number | null
          referrer_client_id?: string | null
          referrer_professional_id?: string | null
          rg?: string | null
          sex?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "clients_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clients_referrer_client_id_fkey"
            columns: ["referrer_client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clients_referrer_professional_id_fkey"
            columns: ["referrer_professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
        ]
      }
      coupon_drops: {
        Row: {
          account_id: string
          created_at: string
          expires_at: string
          html: string | null
          ocr: string | null
          photo: string | null
          qr: string | null
          token: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          created_at?: string
          expires_at: string
          html?: string | null
          ocr?: string | null
          photo?: string | null
          qr?: string | null
          token: string
        }
        Update: {
          account_id?: string
          created_at?: string
          expires_at?: string
          html?: string | null
          ocr?: string | null
          photo?: string | null
          qr?: string | null
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "coupon_drops_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      credit_cards: {
        Row: {
          account_id: string
          active: boolean
          closing_day: number
          created_at: string
          due_day: number
          id: string
          institution: string | null
          limit_cents: number
          name: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          active?: boolean
          closing_day: number
          created_at?: string
          due_day: number
          id?: string
          institution?: string | null
          limit_cents?: number
          name: string
        }
        Update: {
          account_id?: string
          active?: boolean
          closing_day?: number
          created_at?: string
          due_day?: number
          id?: string
          institution?: string | null
          limit_cents?: number
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "credit_cards_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      legacy_user_map: {
        Row: {
          account_id: string
          created_at: string
          id: string
          original_email: string | null
          original_user_id: string
          profile_id: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          created_at?: string
          id?: string
          original_email?: string | null
          original_user_id: string
          profile_id?: string | null
        }
        Update: {
          account_id?: string
          created_at?: string
          id?: string
          original_email?: string | null
          original_user_id?: string
          profile_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "legacy_user_map_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "legacy_user_map_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      order_events: {
        Row: {
          account_id: string
          actor_id: string | null
          after_cents: number | null
          appointment_id: string | null
          before_cents: number | null
          created_at: string
          id: string
          kind: string
          line_id: string | null
          order_id: string | null
          summary: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          actor_id?: string | null
          after_cents?: number | null
          appointment_id?: string | null
          before_cents?: number | null
          created_at?: string
          id?: string
          kind: string
          line_id?: string | null
          order_id?: string | null
          summary: string
        }
        Update: {
          account_id?: string
          actor_id?: string | null
          after_cents?: number | null
          appointment_id?: string | null
          before_cents?: number | null
          created_at?: string
          id?: string
          kind?: string
          line_id?: string | null
          order_id?: string | null
          summary?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_events_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_events_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_events_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_lines: {
        Row: {
          abatement_cents: number
          account_id: string
          appointment_id: string | null
          commission_cents: number
          commission_percent: number
          courtesy: boolean
          created_at: string
          description: string
          id: string
          kind: string
          list_price_cents: number
          order_id: string
          package_credit_id: string | null
          price_cents: number
          product_id: string | null
          professional_id: string | null
          qty: number
          referral_cents: number
          referrer_client_id: string | null
          referrer_professional_id: string | null
          service_id: string | null
        }
        ComputedFields: never
        Insert: {
          abatement_cents?: number
          account_id: string
          appointment_id?: string | null
          commission_cents?: number
          commission_percent?: number
          courtesy?: boolean
          created_at?: string
          description: string
          id?: string
          kind: string
          list_price_cents: number
          order_id: string
          package_credit_id?: string | null
          price_cents: number
          product_id?: string | null
          professional_id?: string | null
          qty: number
          referral_cents?: number
          referrer_client_id?: string | null
          referrer_professional_id?: string | null
          service_id?: string | null
        }
        Update: {
          abatement_cents?: number
          account_id?: string
          appointment_id?: string | null
          commission_cents?: number
          commission_percent?: number
          courtesy?: boolean
          created_at?: string
          description?: string
          id?: string
          kind?: string
          list_price_cents?: number
          order_id?: string
          package_credit_id?: string | null
          price_cents?: number
          product_id?: string | null
          professional_id?: string | null
          qty?: number
          referral_cents?: number
          referrer_client_id?: string | null
          referrer_professional_id?: string | null
          service_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_lines_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_lines_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_lines_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_lines_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_lines_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_lines_referrer_client_id_fkey"
            columns: ["referrer_client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_lines_referrer_professional_id_fkey"
            columns: ["referrer_professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_lines_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          account_id: string
          client_id: string | null
          created_at: string
          day: string
          id: string
          incomplete: boolean
          kind: string
          professional_id: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          client_id?: string | null
          created_at?: string
          day: string
          id?: string
          incomplete?: boolean
          kind: string
          professional_id?: string | null
          status: string
        }
        Update: {
          account_id?: string
          client_id?: string | null
          created_at?: string
          day?: string
          id?: string
          incomplete?: boolean
          kind?: string
          professional_id?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
        ]
      }
      package_credits: {
        Row: {
          account_id: string
          appointment_id: string | null
          client_package_id: string
          id: string
          internal_price_cents: number
          order_line_id: string | null
          position: number
          service_id: string
          status: string
          used_on: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          appointment_id?: string | null
          client_package_id: string
          id?: string
          internal_price_cents: number
          order_line_id?: string | null
          position: number
          service_id: string
          status: string
          used_on?: string | null
        }
        Update: {
          account_id?: string
          appointment_id?: string | null
          client_package_id?: string
          id?: string
          internal_price_cents?: number
          order_line_id?: string | null
          position?: number
          service_id?: string
          status?: string
          used_on?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "package_credits_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_credits_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_credits_client_package_id_fkey"
            columns: ["client_package_id"]
            isOneToOne: false
            referencedRelation: "client_packages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_credits_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      package_items: {
        Row: {
          account_id: string
          id: string
          internal_price_cents: number
          kind: string
          package_id: string
          position: number
          product_id: string | null
          qty: number
          service_id: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          id?: string
          internal_price_cents: number
          kind: string
          package_id: string
          position: number
          product_id?: string | null
          qty?: number
          service_id?: string | null
        }
        Update: {
          account_id?: string
          id?: string
          internal_price_cents?: number
          kind?: string
          package_id?: string
          position?: number
          product_id?: string | null
          qty?: number
          service_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "package_items_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_items_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "packages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_items_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      package_pardons: {
        Row: {
          account_id: string
          actor_id: string | null
          client_id: string
          client_package_id: string
          created_at: string
          credit_id: string | null
          expired_on: string
          id: string
          late_on: string
          order_id: string | null
          renewed_until: string
          sequence: number
          weeks_lost: number
        }
        ComputedFields: never
        Insert: {
          account_id: string
          actor_id?: string | null
          client_id: string
          client_package_id: string
          created_at?: string
          credit_id?: string | null
          expired_on: string
          id?: string
          late_on: string
          order_id?: string | null
          renewed_until: string
          sequence: number
          weeks_lost: number
        }
        Update: {
          account_id?: string
          actor_id?: string | null
          client_id?: string
          client_package_id?: string
          created_at?: string
          credit_id?: string | null
          expired_on?: string
          id?: string
          late_on?: string
          order_id?: string | null
          renewed_until?: string
          sequence?: number
          weeks_lost?: number
        }
        Relationships: [
          {
            foreignKeyName: "package_pardons_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_pardons_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_pardons_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_pardons_client_package_id_fkey"
            columns: ["client_package_id"]
            isOneToOne: false
            referencedRelation: "client_packages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_pardons_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      packages: {
        Row: {
          account_id: string
          created_at: string
          for_sale: boolean
          id: string
          name: string
          notes: string | null
          price_cents: number
          sale_commission_percent: number | null
          validity_days: number
        }
        ComputedFields: never
        Insert: {
          account_id: string
          created_at?: string
          for_sale?: boolean
          id?: string
          name: string
          notes?: string | null
          price_cents: number
          sale_commission_percent?: number | null
          validity_days: number
        }
        Update: {
          account_id?: string
          created_at?: string
          for_sale?: boolean
          id?: string
          name?: string
          notes?: string | null
          price_cents?: number
          sale_commission_percent?: number | null
          validity_days?: number
        }
        Relationships: [
          {
            foreignKeyName: "packages_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      payable_recurrences: {
        Row: {
          account_id: string
          active: boolean
          amount_cents: number
          anchor_on: string
          chart_account_id: string | null
          created_at: string
          created_by: string | null
          description: string
          id: string
          party_name: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          active?: boolean
          amount_cents: number
          anchor_on: string
          chart_account_id?: string | null
          created_at?: string
          created_by?: string | null
          description: string
          id?: string
          party_name: string
        }
        Update: {
          account_id?: string
          active?: boolean
          amount_cents?: number
          anchor_on?: string
          chart_account_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string
          id?: string
          party_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "payable_recurrences_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payable_recurrences_chart_account_id_fkey"
            columns: ["chart_account_id"]
            isOneToOne: false
            referencedRelation: "chart_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payable_recurrences_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payables: {
        Row: {
          account_id: string
          amount_cents: number
          bank_account_id: string | null
          card_brand: string | null
          card_settlement_id: string | null
          chart_account_id: string | null
          created_at: string
          created_by: string | null
          credit_card_id: string | null
          description: string
          due_on: string
          id: string
          installment_index: number
          installment_total: number
          method: string | null
          paid_on: string | null
          party_name: string
          purchase_id: string | null
          recurrence_id: string | null
          supplier_id: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          amount_cents: number
          bank_account_id?: string | null
          card_brand?: string | null
          card_settlement_id?: string | null
          chart_account_id?: string | null
          created_at?: string
          created_by?: string | null
          credit_card_id?: string | null
          description: string
          due_on: string
          id?: string
          installment_index: number
          installment_total: number
          method?: string | null
          paid_on?: string | null
          party_name: string
          purchase_id?: string | null
          recurrence_id?: string | null
          supplier_id?: string | null
        }
        Update: {
          account_id?: string
          amount_cents?: number
          bank_account_id?: string | null
          card_brand?: string | null
          card_settlement_id?: string | null
          chart_account_id?: string | null
          created_at?: string
          created_by?: string | null
          credit_card_id?: string | null
          description?: string
          due_on?: string
          id?: string
          installment_index?: number
          installment_total?: number
          method?: string | null
          paid_on?: string | null
          party_name?: string
          purchase_id?: string | null
          recurrence_id?: string | null
          supplier_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payables_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payables_bank_account_id_fkey"
            columns: ["bank_account_id"]
            isOneToOne: false
            referencedRelation: "bank_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payables_card_settlement_id_fkey"
            columns: ["card_settlement_id"]
            isOneToOne: false
            referencedRelation: "card_settlements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payables_chart_account_id_fkey"
            columns: ["chart_account_id"]
            isOneToOne: false
            referencedRelation: "chart_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payables_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payables_credit_card_id_fkey"
            columns: ["credit_card_id"]
            isOneToOne: false
            referencedRelation: "credit_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payables_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "purchases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payables_recurrence_id_fkey"
            columns: ["recurrence_id"]
            isOneToOne: false
            referencedRelation: "payable_recurrences"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payables_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          account_id: string
          acquirer_id: string | null
          amount_cents: number
          bank_account_id: string | null
          brand_id: string | null
          created_at: string
          fee_cents: number
          id: string
          method: string
          order_id: string
          paid_on: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          acquirer_id?: string | null
          amount_cents: number
          bank_account_id?: string | null
          brand_id?: string | null
          created_at?: string
          fee_cents?: number
          id?: string
          method: string
          order_id: string
          paid_on?: string | null
        }
        Update: {
          account_id?: string
          acquirer_id?: string | null
          amount_cents?: number
          bank_account_id?: string | null
          brand_id?: string | null
          created_at?: string
          fee_cents?: number
          id?: string
          method?: string
          order_id?: string
          paid_on?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_acquirer_id_fkey"
            columns: ["acquirer_id"]
            isOneToOne: false
            referencedRelation: "card_acquirers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_bank_account_id_fkey"
            columns: ["bank_account_id"]
            isOneToOne: false
            referencedRelation: "bank_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "card_brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      price_notices: {
        Row: {
          account_id: string
          after_cents: number
          before_cents: number
          changed_on: string
          id: string
          seen_at: string | null
          service_id: string | null
          service_name: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          after_cents: number
          before_cents: number
          changed_on: string
          id?: string
          seen_at?: string | null
          service_id?: string | null
          service_name: string
        }
        Update: {
          account_id?: string
          after_cents?: number
          before_cents?: number
          changed_on?: string
          id?: string
          seen_at?: string | null
          service_id?: string | null
          service_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "price_notices_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "price_notices_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      product_components: {
        Row: {
          account_id: string
          component_id: string
          product_id: string
          qty: number
        }
        ComputedFields: never
        Insert: {
          account_id: string
          component_id: string
          product_id: string
          qty: number
        }
        Update: {
          account_id?: string
          component_id?: string
          product_id?: string
          qty?: number
        }
        Relationships: [
          {
            foreignKeyName: "product_components_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_components_component_id_fkey"
            columns: ["component_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_components_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          account_id: string
          active: boolean
          barcode: string | null
          brand: string | null
          category: string | null
          commission_percent: number
          cost_cents: number
          created_at: string
          id: string
          is_supply: boolean
          min_qty: number
          name: string
          notes: string | null
          sale_price_cents: number
          sells_to_client: boolean
          staff_price_cents: number | null
          supplier_id: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          active?: boolean
          barcode?: string | null
          brand?: string | null
          category?: string | null
          commission_percent?: number
          cost_cents?: number
          created_at?: string
          id?: string
          is_supply?: boolean
          min_qty?: number
          name: string
          notes?: string | null
          sale_price_cents: number
          sells_to_client?: boolean
          staff_price_cents?: number | null
          supplier_id?: string | null
        }
        Update: {
          account_id?: string
          active?: boolean
          barcode?: string | null
          brand?: string | null
          category?: string | null
          commission_percent?: number
          cost_cents?: number
          created_at?: string
          id?: string
          is_supply?: boolean
          min_qty?: number
          name?: string
          notes?: string | null
          sale_price_cents?: number
          sells_to_client?: boolean
          staff_price_cents?: number | null
          supplier_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      professional_hours: {
        Row: {
          account_id: string
          end_time: string
          id: string
          period: number
          professional_id: string
          start_time: string
          valid_from: string | null
          valid_until: string | null
          weekday: number
        }
        ComputedFields: never
        Insert: {
          account_id: string
          end_time: string
          id?: string
          period: number
          professional_id: string
          start_time: string
          valid_from?: string | null
          valid_until?: string | null
          weekday: number
        }
        Update: {
          account_id?: string
          end_time?: string
          id?: string
          period?: number
          professional_id?: string
          start_time?: string
          valid_from?: string | null
          valid_until?: string | null
          weekday?: number
        }
        Relationships: [
          {
            foreignKeyName: "professional_hours_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "professional_hours_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
        ]
      }
      professional_products: {
        Row: {
          account_id: string
          commission_percent: number | null
          product_id: string
          professional_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          commission_percent?: number | null
          product_id: string
          professional_id: string
        }
        Update: {
          account_id?: string
          commission_percent?: number | null
          product_id?: string
          professional_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "professional_products_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "professional_products_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "professional_products_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
        ]
      }
      professional_services: {
        Row: {
          account_id: string
          commission_percent: number | null
          duration_min: number | null
          price_cents: number | null
          professional_id: string
          service_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          commission_percent?: number | null
          duration_min?: number | null
          price_cents?: number | null
          professional_id: string
          service_id: string
        }
        Update: {
          account_id?: string
          commission_percent?: number | null
          duration_min?: number | null
          price_cents?: number | null
          professional_id?: string
          service_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "professional_services_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "professional_services_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "professional_services_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      professionals: {
        Row: {
          account_id: string
          active: boolean
          birth_date: string | null
          bookable: boolean
          column_color: string
          created_at: string
          email: string | null
          id: string
          name: string
          nickname: string | null
          notes: string | null
          phone: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          active?: boolean
          birth_date?: string | null
          bookable?: boolean
          column_color?: string
          created_at?: string
          email?: string | null
          id?: string
          name: string
          nickname?: string | null
          notes?: string | null
          phone?: string | null
          user_id?: string | null
        }
        Update: {
          account_id?: string
          active?: boolean
          birth_date?: string | null
          bookable?: boolean
          column_color?: string
          created_at?: string
          email?: string | null
          id?: string
          name?: string
          nickname?: string | null
          notes?: string | null
          phone?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "professionals_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "professionals_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          active: boolean
          created_at: string
          email: string | null
          id: string
          name: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          email?: string | null
          id: string
          name?: string | null
        }
        Update: {
          active?: boolean
          created_at?: string
          email?: string | null
          id?: string
          name?: string | null
        }
        Relationships: []
      }
      purchase_lines: {
        Row: {
          account_id: string
          cost_cents: number
          id: string
          product_id: string
          purchase_id: string
          qty: number
        }
        ComputedFields: never
        Insert: {
          account_id: string
          cost_cents: number
          id?: string
          product_id: string
          purchase_id: string
          qty: number
        }
        Update: {
          account_id?: string
          cost_cents?: number
          id?: string
          product_id?: string
          purchase_id?: string
          qty?: number
        }
        Relationships: [
          {
            foreignKeyName: "purchase_lines_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_lines_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_lines_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "purchases"
            referencedColumns: ["id"]
          },
        ]
      }
      purchases: {
        Row: {
          account_id: string
          created_at: string
          created_by: string | null
          document: string
          id: string
          purchased_on: string
          supplier_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          created_at?: string
          created_by?: string | null
          document: string
          id?: string
          purchased_on: string
          supplier_id: string
        }
        Update: {
          account_id?: string
          created_at?: string
          created_by?: string | null
          document?: string
          id?: string
          purchased_on?: string
          supplier_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchases_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchases_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchases_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      reminders: {
        Row: {
          account_id: string
          appointment_id: string | null
          body: string
          client_id: string | null
          created_at: string
          day: string
          id: string
          kind: string
          status: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          appointment_id?: string | null
          body: string
          client_id?: string | null
          created_at?: string
          day: string
          id?: string
          kind: string
          status?: string
        }
        Update: {
          account_id?: string
          appointment_id?: string | null
          body?: string
          client_id?: string | null
          created_at?: string
          day?: string
          id?: string
          kind?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "reminders_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reminders_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reminders_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      service_discounts: {
        Row: {
          account_id: string
          amount: number
          end_time: string | null
          id: string
          mode: string
          service_id: string
          start_time: string | null
          weekday: number
        }
        ComputedFields: never
        Insert: {
          account_id: string
          amount: number
          end_time?: string | null
          id?: string
          mode: string
          service_id: string
          start_time?: string | null
          weekday: number
        }
        Update: {
          account_id?: string
          amount?: number
          end_time?: string | null
          id?: string
          mode?: string
          service_id?: string
          start_time?: string | null
          weekday?: number
        }
        Relationships: [
          {
            foreignKeyName: "service_discounts_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_discounts_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      service_supplies: {
        Row: {
          account_id: string
          product_id: string
          qty: number
          service_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          product_id: string
          qty: number
          service_id: string
        }
        Update: {
          account_id?: string
          product_id?: string
          qty?: number
          service_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_supplies_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_supplies_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_supplies_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      services: {
        Row: {
          account_id: string
          active: boolean
          bookable: boolean
          commission_percent: number
          created_at: string
          duration_min: number
          extras_goal: boolean
          id: string
          menu_group: string | null
          name: string
          next_price_cents: number | null
          next_price_on: string | null
          notes: string | null
          price_cents: number
          price_changed_on: string | null
          return_days: number | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          active?: boolean
          bookable?: boolean
          commission_percent?: number
          created_at?: string
          duration_min: number
          extras_goal?: boolean
          id?: string
          menu_group?: string | null
          name: string
          next_price_cents?: number | null
          next_price_on?: string | null
          notes?: string | null
          price_cents: number
          price_changed_on?: string | null
          return_days?: number | null
        }
        Update: {
          account_id?: string
          active?: boolean
          bookable?: boolean
          commission_percent?: number
          created_at?: string
          duration_min?: number
          extras_goal?: boolean
          id?: string
          menu_group?: string | null
          name?: string
          next_price_cents?: number | null
          next_price_on?: string | null
          notes?: string | null
          price_cents?: number
          price_changed_on?: string | null
          return_days?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "services_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_movements: {
        Row: {
          account_id: string
          appointment_id: string | null
          created_at: string
          created_by: string | null
          id: string
          line_id: string | null
          note: string | null
          product_id: string
          qty: number
          reason: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          appointment_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          line_id?: string | null
          note?: string | null
          product_id: string
          qty: number
          reason: string
        }
        Update: {
          account_id?: string
          appointment_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          line_id?: string | null
          note?: string | null
          product_id?: string
          qty?: number
          reason?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_movements_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_line_id_fkey"
            columns: ["line_id"]
            isOneToOne: false
            referencedRelation: "order_lines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_labels: {
        Row: {
          account_id: string
          id: string
          label: string
          product_id: string
          supplier_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          id?: string
          label: string
          product_id: string
          supplier_id: string
        }
        Update: {
          account_id?: string
          id?: string
          label?: string
          product_id?: string
          supplier_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "supplier_labels_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_labels_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_labels_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      suppliers: {
        Row: {
          account_id: string
          city: string | null
          cnpj: string | null
          created_at: string
          id: string
          name: string
          phone: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          city?: string | null
          cnpj?: string | null
          created_at?: string
          id?: string
          name: string
          phone?: string | null
        }
        Update: {
          account_id?: string
          city?: string | null
          cnpj?: string | null
          created_at?: string
          id?: string
          name?: string
          phone?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "suppliers_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          account_id: string
          created_at: string
          id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          created_at?: string
          id?: string
          role: string
          user_id: string
        }
        Update: {
          account_id?: string
          created_at?: string
          id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      visit_notes: {
        Row: {
          account_id: string
          appointment_id: string
          body: string
          created_at: string
          created_by: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          appointment_id: string
          body: string
          created_at?: string
          created_by?: string | null
          id?: string
        }
        Update: {
          account_id?: string
          appointment_id?: string
          body?: string
          created_at?: string
          created_by?: string | null
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "visit_notes_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visit_notes_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visit_notes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      waitlist: {
        Row: {
          account_id: string
          client_id: string
          created_at: string
          day: string
          id: string
          note: string | null
          professional_id: string | null
          service_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          client_id: string
          created_at?: string
          day: string
          id?: string
          note?: string | null
          professional_id?: string | null
          service_id: string
          status?: string
        }
        Update: {
          account_id?: string
          client_id?: string
          created_at?: string
          day?: string
          id?: string
          note?: string | null
          professional_id?: string | null
          service_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "waitlist_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waitlist_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waitlist_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waitlist_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_manage_account: { Args: { _account_id: string }; Returns: boolean }
      create_beautyos_house: { Args: { p_name: string }; Returns: string }
      has_account_role: {
        Args: { _account_id: string; _role: string }
        Returns: boolean
      }
      has_role: { Args: { _role: string; _user_id: string }; Returns: boolean }
      is_account_member: { Args: { _account_id: string }; Returns: boolean }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
