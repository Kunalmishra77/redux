
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "account_activities": {
                  Row: {
                    "actor_id": string,"body": string | null,"created_at": string,"customer_id": string,"id": string,"kind": string,"lead_id": string | null,"occurred_at": string,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actor_id"?: string,"body"?: string | null,"created_at"?: string,"customer_id": string,"id"?: string,"kind": string,"lead_id"?: string | null,"occurred_at"?: string,"title": string
                  }
                  Update: {
                    "actor_id"?: string,"body"?: string | null,"created_at"?: string,"customer_id"?: string,"id"?: string,"kind"?: string,"lead_id"?: string | null,"occurred_at"?: string,"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "account_activities_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "customers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "account_activities_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "v_account_summary"
      referencedColumns: ["customer_id"]
    },{
      foreignKeyName: "account_activities_lead_id_fkey"
      columns: ["lead_id"]
isOneToOne: false
      referencedRelation: "leads"
      referencedColumns: ["id"]
    }
                  ]
                },"assessment_policies": {
                  Row: {
                    "demo_offer": string,"distance_band": string,"followup_days": number,"mode": string,"note": string | null,"owner_role": string,"tier": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "demo_offer"?: string,"distance_band": string,"followup_days"?: number,"mode": string,"note"?: string | null,"owner_role"?: string,"tier": string,"updated_at"?: string
                  }
                  Update: {
                    "demo_offer"?: string,"distance_band"?: string,"followup_days"?: number,"mode"?: string,"note"?: string | null,"owner_role"?: string,"tier"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"assessments": {
                  Row: {
                    "created_at": string,"created_by": string | null,"finish_id": string | null,"fitting_id": string,"id": string,"is_manual_override": boolean,"override_reason": string | null,"part_unavailable_note": string | null,"price_market_replacement": number,"price_recommended": number,"price_replace_eurobrass": number,"rate_card_id": string,"recommended": Database["public"]['Enums']["treatment"],"surveyor_note": string | null,"updated_at": string,"you_save": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"finish_id"?: string | null,"fitting_id": string,"id"?: string,"is_manual_override"?: boolean,"override_reason"?: string | null,"part_unavailable_note"?: string | null,"price_market_replacement": number,"price_recommended": number,"price_replace_eurobrass": number,"rate_card_id": string,"recommended": Database["public"]['Enums']["treatment"],"surveyor_note"?: string | null,"updated_at"?: string,"you_save"?: never
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"finish_id"?: string | null,"fitting_id"?: string,"id"?: string,"is_manual_override"?: boolean,"override_reason"?: string | null,"part_unavailable_note"?: string | null,"price_market_replacement"?: number,"price_recommended"?: number,"price_replace_eurobrass"?: number,"rate_card_id"?: string,"recommended"?: Database["public"]['Enums']["treatment"],"surveyor_note"?: string | null,"updated_at"?: string,"you_save"?: never
                  }
                  Relationships: [
                    {
      foreignKeyName: "assessments_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "assessments_finish_id_fkey"
      columns: ["finish_id"]
isOneToOne: false
      referencedRelation: "finishes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "assessments_fitting_id_fkey"
      columns: ["fitting_id"]
isOneToOne: true
      referencedRelation: "fittings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "assessments_fitting_id_fkey"
      columns: ["fitting_id"]
isOneToOne: true
      referencedRelation: "v_incomplete_fittings"
      referencedColumns: ["fitting_id"]
    },{
      foreignKeyName: "assessments_rate_card_id_fkey"
      columns: ["rate_card_id"]
isOneToOne: false
      referencedRelation: "rate_cards"
      referencedColumns: ["id"]
    }
                  ]
                },"assignment_state": {
                  Row: {
                    "last_user_id": string | null,"scope": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "last_user_id"?: string | null,"scope": string,"updated_at"?: string
                  }
                  Update: {
                    "last_user_id"?: string | null,"scope"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "assignment_state_last_user_id_fkey"
      columns: ["last_user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"audit_log": {
                  Row: {
                    "action": string,"actor_id": string | null,"actor_role": Database["public"]['Enums']["app_role"] | null,"after": Json | null,"before": Json | null,"entity_id": string | null,"entity_type": string,"id": number,"ip_address": unknown,"occurred_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "action": string,"actor_id"?: string | null,"actor_role"?: Database["public"]['Enums']["app_role"] | null,"after"?: Json | null,"before"?: Json | null,"entity_id"?: string | null,"entity_type": string,"id"?: number,"ip_address"?: unknown,"occurred_at"?: string
                  }
                  Update: {
                    "action"?: string,"actor_id"?: string | null,"actor_role"?: Database["public"]['Enums']["app_role"] | null,"after"?: Json | null,"before"?: Json | null,"entity_id"?: string | null,"entity_type"?: string,"id"?: number,"ip_address"?: unknown,"occurred_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"blog_posts": {
                  Row: {
                    "body": string,"claims_confirmed_at": string | null,"claims_confirmed_by": string | null,"cover_alt": string | null,"cover_path": string | null,"created_at": string,"created_by": string | null,"excerpt": string,"id": string,"meta_description": string | null,"meta_title": string | null,"published_at": string | null,"slug": string,"status": string,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body"?: string,"claims_confirmed_at"?: string | null,"claims_confirmed_by"?: string | null,"cover_alt"?: string | null,"cover_path"?: string | null,"created_at"?: string,"created_by"?: string | null,"excerpt"?: string,"id"?: string,"meta_description"?: string | null,"meta_title"?: string | null,"published_at"?: string | null,"slug": string,"status"?: string,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "body"?: string,"claims_confirmed_at"?: string | null,"claims_confirmed_by"?: string | null,"cover_alt"?: string | null,"cover_path"?: string | null,"created_at"?: string,"created_by"?: string | null,"excerpt"?: string,"id"?: string,"meta_description"?: string | null,"meta_title"?: string | null,"published_at"?: string | null,"slug"?: string,"status"?: string,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "blog_posts_claims_confirmed_by_fkey"
      columns: ["claims_confirmed_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "blog_posts_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"brands": {
                  Row: {
                    "id": string,"is_active": boolean,"name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"is_active"?: boolean,"name": string
                  }
                  Update: {
                    "id"?: string,"is_active"?: boolean,"name"?: string
                  }
                  Relationships: [
                    
                  ]
                },"buyback_items": {
                  Row: {
                    "buyback_id": string,"collected_qty": number | null,"qty": number,"quotation_line_id": string,"unit_value": number
                  }
                  ComputedFields: never
                  Insert: {
                    "buyback_id": string,"collected_qty"?: number | null,"qty": number,"quotation_line_id": string,"unit_value": number
                  }
                  Update: {
                    "buyback_id"?: string,"collected_qty"?: number | null,"qty"?: number,"quotation_line_id"?: string,"unit_value"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "buyback_items_buyback_id_fkey"
      columns: ["buyback_id"]
isOneToOne: false
      referencedRelation: "buybacks"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "buyback_items_quotation_line_id_fkey"
      columns: ["quotation_line_id"]
isOneToOne: false
      referencedRelation: "quotation_lines"
      referencedColumns: ["id"]
    }
                  ]
                },"buybacks": {
                  Row: {
                    "answer_note": string | null,"answer_source": string | null,"answered_at": string | null,"answered_by": string | null,"cancel_reason": string | null,"collected_on": string | null,"created_at": string,"created_by": string | null,"id": string,"job_id": string,"note": string | null,"settled_on": string | null,"settlement_reference": string | null,"status": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "answer_note"?: string | null,"answer_source"?: string | null,"answered_at"?: string | null,"answered_by"?: string | null,"cancel_reason"?: string | null,"collected_on"?: string | null,"created_at"?: string,"created_by"?: string | null,"id"?: string,"job_id": string,"note"?: string | null,"settled_on"?: string | null,"settlement_reference"?: string | null,"status"?: string,"updated_at"?: string
                  }
                  Update: {
                    "answer_note"?: string | null,"answer_source"?: string | null,"answered_at"?: string | null,"answered_by"?: string | null,"cancel_reason"?: string | null,"collected_on"?: string | null,"created_at"?: string,"created_by"?: string | null,"id"?: string,"job_id"?: string,"note"?: string | null,"settled_on"?: string | null,"settlement_reference"?: string | null,"status"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "buybacks_job_id_fkey"
      columns: ["job_id"]
isOneToOne: false
      referencedRelation: "jobs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "buybacks_job_id_fkey"
      columns: ["job_id"]
isOneToOne: false
      referencedRelation: "v_invoices_due"
      referencedColumns: ["job_id"]
    }
                  ]
                },"cadence_runs": {
                  Row: {
                    "cadence_id": string,"lead_id": string,"started_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "cadence_id": string,"lead_id": string,"started_at"?: string
                  }
                  Update: {
                    "cadence_id"?: string,"lead_id"?: string,"started_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "cadence_runs_cadence_id_fkey"
      columns: ["cadence_id"]
isOneToOne: false
      referencedRelation: "followup_cadences"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "cadence_runs_lead_id_fkey"
      columns: ["lead_id"]
isOneToOne: false
      referencedRelation: "leads"
      referencedColumns: ["id"]
    }
                  ]
                },"call_outcomes": {
                  Row: {
                    "code": string,"id": string,"is_active": boolean,"marks_contacted": boolean,"name": string,"requires_note": boolean,"sort_order": number
                  }
                  ComputedFields: never
                  Insert: {
                    "code": string,"id"?: string,"is_active"?: boolean,"marks_contacted"?: boolean,"name": string,"requires_note"?: boolean,"sort_order"?: number
                  }
                  Update: {
                    "code"?: string,"id"?: string,"is_active"?: boolean,"marks_contacted"?: boolean,"name"?: string,"requires_note"?: boolean,"sort_order"?: number
                  }
                  Relationships: [
                    
                  ]
                },"calls": {
                  Row: {
                    "agent_id": string,"created_at": string,"customer_id": string | null,"direction": string,"duration_sec": number | null,"ended_at": string | null,"id": string,"lead_id": string | null,"outcome_id": string | null,"outcome_note": string | null,"provider_call_id": string | null,"recording_consent": boolean,"recording_deleted_at": string | null,"recording_expires_at": string | null,"recording_hold_until": string | null,"recording_path": string | null,"started_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "agent_id": string,"created_at"?: string,"customer_id"?: string | null,"direction": string,"duration_sec"?: never,"ended_at"?: string | null,"id"?: string,"lead_id"?: string | null,"outcome_id"?: string | null,"outcome_note"?: string | null,"provider_call_id"?: string | null,"recording_consent"?: boolean,"recording_deleted_at"?: string | null,"recording_expires_at"?: string | null,"recording_hold_until"?: string | null,"recording_path"?: string | null,"started_at": string
                  }
                  Update: {
                    "agent_id"?: string,"created_at"?: string,"customer_id"?: string | null,"direction"?: string,"duration_sec"?: never,"ended_at"?: string | null,"id"?: string,"lead_id"?: string | null,"outcome_id"?: string | null,"outcome_note"?: string | null,"provider_call_id"?: string | null,"recording_consent"?: boolean,"recording_deleted_at"?: string | null,"recording_expires_at"?: string | null,"recording_hold_until"?: string | null,"recording_path"?: string | null,"started_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "calls_agent_id_fkey"
      columns: ["agent_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "calls_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "customers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "calls_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "v_account_summary"
      referencedColumns: ["customer_id"]
    },{
      foreignKeyName: "calls_lead_id_fkey"
      columns: ["lead_id"]
isOneToOne: false
      referencedRelation: "leads"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "calls_outcome_id_fkey"
      columns: ["outcome_id"]
isOneToOne: false
      referencedRelation: "call_outcomes"
      referencedColumns: ["id"]
    }
                  ]
                },"campaigns": {
                  Row: {
                    "ended_on": string | null,"external_id": string | null,"id": string,"name": string,"source_id": string,"spend_to_date": number | null,"started_on": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "ended_on"?: string | null,"external_id"?: string | null,"id"?: string,"name": string,"source_id": string,"spend_to_date"?: number | null,"started_on"?: string | null
                  }
                  Update: {
                    "ended_on"?: string | null,"external_id"?: string | null,"id"?: string,"name"?: string,"source_id"?: string,"spend_to_date"?: number | null,"started_on"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "campaigns_source_id_fkey"
      columns: ["source_id"]
isOneToOne: false
      referencedRelation: "lead_sources"
      referencedColumns: ["id"]
    }
                  ]
                },"capi_events": {
                  Row: {
                    "created_at": string,"ctwa_clid": string | null,"currency": string,"event_name": string,"id": string,"lead_id": string,"response": Json | null,"sent_at": string | null,"status": string,"value": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"ctwa_clid"?: string | null,"currency"?: string,"event_name": string,"id"?: string,"lead_id": string,"response"?: Json | null,"sent_at"?: string | null,"status"?: string,"value"?: number | null
                  }
                  Update: {
                    "created_at"?: string,"ctwa_clid"?: string | null,"currency"?: string,"event_name"?: string,"id"?: string,"lead_id"?: string,"response"?: Json | null,"sent_at"?: string | null,"status"?: string,"value"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "capi_events_lead_id_fkey"
      columns: ["lead_id"]
isOneToOne: false
      referencedRelation: "leads"
      referencedColumns: ["id"]
    }
                  ]
                },"cities": {
                  Row: {
                    "full_service_enabled": boolean,"id": string,"is_active": boolean,"lat": number | null,"lng": number | null,"name": string,"state_code": string
                  }
                  ComputedFields: never
                  Insert: {
                    "full_service_enabled"?: boolean,"id"?: string,"is_active"?: boolean,"lat"?: number | null,"lng"?: number | null,"name": string,"state_code": string
                  }
                  Update: {
                    "full_service_enabled"?: boolean,"id"?: string,"is_active"?: boolean,"lat"?: number | null,"lng"?: number | null,"name"?: string,"state_code"?: string
                  }
                  Relationships: [
                    
                  ]
                },"condition_flags": {
                  Row: {
                    "code": string,"id": string,"is_active": boolean,"name": string,"sort_order": number
                  }
                  ComputedFields: never
                  Insert: {
                    "code": string,"id"?: string,"is_active"?: boolean,"name": string,"sort_order"?: number
                  }
                  Update: {
                    "code"?: string,"id"?: string,"is_active"?: boolean,"name"?: string,"sort_order"?: number
                  }
                  Relationships: [
                    
                  ]
                },"consent_records": {
                  Row: {
                    "call_id": string | null,"customer_id": string | null,"granted": boolean,"granted_at": string,"id": string,"ip_address": unknown,"lead_id": string | null,"method": string,"notice_id": string,"notice_version": string,"purpose": Database["public"]['Enums']["consent_purpose"],"recorded_by": string | null,"subject_email": string | null,"subject_phone": string | null,"user_agent": string | null,"withdrawn_at": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "call_id"?: string | null,"customer_id"?: string | null,"granted": boolean,"granted_at"?: string,"id"?: string,"ip_address"?: unknown,"lead_id"?: string | null,"method": string,"notice_id": string,"notice_version": string,"purpose": Database["public"]['Enums']["consent_purpose"],"recorded_by"?: string | null,"subject_email"?: string | null,"subject_phone"?: string | null,"user_agent"?: string | null,"withdrawn_at"?: string | null
                  }
                  Update: {
                    "call_id"?: string | null,"customer_id"?: string | null,"granted"?: boolean,"granted_at"?: string,"id"?: string,"ip_address"?: unknown,"lead_id"?: string | null,"method"?: string,"notice_id"?: string,"notice_version"?: string,"purpose"?: Database["public"]['Enums']["consent_purpose"],"recorded_by"?: string | null,"subject_email"?: string | null,"subject_phone"?: string | null,"user_agent"?: string | null,"withdrawn_at"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "consent_records_call_id_fkey"
      columns: ["call_id"]
isOneToOne: false
      referencedRelation: "calls"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "consent_records_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "customers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "consent_records_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "v_account_summary"
      referencedColumns: ["customer_id"]
    },{
      foreignKeyName: "consent_records_lead_id_fkey"
      columns: ["lead_id"]
isOneToOne: false
      referencedRelation: "leads"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "consent_records_notice_id_fkey"
      columns: ["notice_id"]
isOneToOne: false
      referencedRelation: "privacy_notices"
      referencedColumns: ["id"]
    }
                  ]
                },"contractor_assignment_units": {
                  Row: {
                    "assignment_id": string,"job_unit_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "assignment_id": string,"job_unit_id": string
                  }
                  Update: {
                    "assignment_id"?: string,"job_unit_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "contractor_assignment_units_assignment_id_fkey"
      columns: ["assignment_id"]
isOneToOne: false
      referencedRelation: "contractor_assignments"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "contractor_assignment_units_job_unit_id_fkey"
      columns: ["job_unit_id"]
isOneToOne: false
      referencedRelation: "job_units"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "contractor_assignment_units_job_unit_id_fkey"
      columns: ["job_unit_id"]
isOneToOne: false
      referencedRelation: "v_delayed_units"
      referencedColumns: ["job_unit_id"]
    }
                  ]
                },"contractor_assignments": {
                  Row: {
                    "cancel_reason": string | null,"contractor_id": string,"created_at": string,"created_by": string | null,"done_at": string | null,"done_by": string | null,"id": string,"job_id": string,"kind": string,"note": string | null,"planned_date": string,"status": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "cancel_reason"?: string | null,"contractor_id": string,"created_at"?: string,"created_by"?: string | null,"done_at"?: string | null,"done_by"?: string | null,"id"?: string,"job_id": string,"kind": string,"note"?: string | null,"planned_date": string,"status"?: string,"updated_at"?: string
                  }
                  Update: {
                    "cancel_reason"?: string | null,"contractor_id"?: string,"created_at"?: string,"created_by"?: string | null,"done_at"?: string | null,"done_by"?: string | null,"id"?: string,"job_id"?: string,"kind"?: string,"note"?: string | null,"planned_date"?: string,"status"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "contractor_assignments_contractor_id_fkey"
      columns: ["contractor_id"]
isOneToOne: false
      referencedRelation: "contractors"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "contractor_assignments_job_id_fkey"
      columns: ["job_id"]
isOneToOne: false
      referencedRelation: "jobs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "contractor_assignments_job_id_fkey"
      columns: ["job_id"]
isOneToOne: false
      referencedRelation: "v_invoices_due"
      referencedColumns: ["job_id"]
    }
                  ]
                },"contractor_cities": {
                  Row: {
                    "city_id": string,"contractor_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "city_id": string,"contractor_id": string
                  }
                  Update: {
                    "city_id"?: string,"contractor_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "contractor_cities_city_id_fkey"
      columns: ["city_id"]
isOneToOne: false
      referencedRelation: "cities"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "contractor_cities_contractor_id_fkey"
      columns: ["contractor_id"]
isOneToOne: false
      referencedRelation: "contractors"
      referencedColumns: ["id"]
    }
                  ]
                },"contractor_payouts": {
                  Row: {
                    "agreed": number,"assignment_id": string,"paid_on": string | null,"reference": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "agreed": number,"assignment_id": string,"paid_on"?: string | null,"reference"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "agreed"?: number,"assignment_id"?: string,"paid_on"?: string | null,"reference"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "contractor_payouts_assignment_id_fkey"
      columns: ["assignment_id"]
isOneToOne: true
      referencedRelation: "contractor_assignments"
      referencedColumns: ["id"]
    }
                  ]
                },"contractors": {
                  Row: {
                    "created_at": string,"created_by": string | null,"default_payout": number | null,"document_path": string | null,"id": string,"is_active": boolean,"name": string,"notes": string | null,"partner_since": string | null,"partner_user_id": string | null,"phone": string,"trade": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"default_payout"?: number | null,"document_path"?: string | null,"id"?: string,"is_active"?: boolean,"name": string,"notes"?: string | null,"partner_since"?: string | null,"partner_user_id"?: string | null,"phone": string,"trade"?: string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"default_payout"?: number | null,"document_path"?: string | null,"id"?: string,"is_active"?: boolean,"name"?: string,"notes"?: string | null,"partner_since"?: string | null,"partner_user_id"?: string | null,"phone"?: string,"trade"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "contractors_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "contractors_partner_user_id_fkey"
      columns: ["partner_user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"credit_notes": {
                  Row: {
                    "amount": number,"cgst": number,"created_at": string,"created_by": string | null,"credit_no": string,"id": string,"igst": number,"invoice_id": string,"issue_date": string,"pdf_path": string | null,"reason": string,"series_id": string,"sgst": number,"taxable_value": number
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"cgst"?: number,"created_at"?: string,"created_by"?: string | null,"credit_no": string,"id"?: string,"igst"?: number,"invoice_id": string,"issue_date": string,"pdf_path"?: string | null,"reason": string,"series_id": string,"sgst"?: number,"taxable_value": number
                  }
                  Update: {
                    "amount"?: number,"cgst"?: number,"created_at"?: string,"created_by"?: string | null,"credit_no"?: string,"id"?: string,"igst"?: number,"invoice_id"?: string,"issue_date"?: string,"pdf_path"?: string | null,"reason"?: string,"series_id"?: string,"sgst"?: number,"taxable_value"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "credit_notes_invoice_id_fkey"
      columns: ["invoice_id"]
isOneToOne: false
      referencedRelation: "invoices"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "credit_notes_series_id_fkey"
      columns: ["series_id"]
isOneToOne: false
      referencedRelation: "invoice_series"
      referencedColumns: ["id"]
    }
                  ]
                },"customer_contacts": {
                  Row: {
                    "customer_id": string,"email": string | null,"id": string,"invited_by": string | null,"is_active": boolean,"is_admin": boolean,"is_primary": boolean,"name": string,"notify_prefs": NonNullable<Json>,"phone": string,"role_code": string | null,"role_title": string | null,"user_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "customer_id": string,"email"?: string | null,"id"?: string,"invited_by"?: string | null,"is_active"?: boolean,"is_admin"?: boolean,"is_primary"?: boolean,"name": string,"notify_prefs"?: NonNullable<Json>,"phone": string,"role_code"?: string | null,"role_title"?: string | null,"user_id"?: string | null
                  }
                  Update: {
                    "customer_id"?: string,"email"?: string | null,"id"?: string,"invited_by"?: string | null,"is_active"?: boolean,"is_admin"?: boolean,"is_primary"?: boolean,"name"?: string,"notify_prefs"?: NonNullable<Json>,"phone"?: string,"role_code"?: string | null,"role_title"?: string | null,"user_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "customer_contacts_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "customers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "customer_contacts_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "v_account_summary"
      referencedColumns: ["customer_id"]
    }
                  ]
                },"customer_groups": {
                  Row: {
                    "created_at": string,"id": string,"name": string,"notes": string | null,"segment_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"name": string,"notes"?: string | null,"segment_id"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"name"?: string,"notes"?: string | null,"segment_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "customer_groups_segment_id_fkey"
      columns: ["segment_id"]
isOneToOne: false
      referencedRelation: "segments"
      referencedColumns: ["id"]
    }
                  ]
                },"customers": {
                  Row: {
                    "account_owner_id": string | null,"billing_address": string | null,"billing_city_id": string | null,"billing_state_code": string | null,"converted_at": string | null,"created_at": string,"current_requirements": string | null,"future_requirements": string | null,"group_id": string | null,"gstin": string | null,"id": string,"is_prospect": boolean,"kind": string,"lead_id": string | null,"legal_name": string | null,"name": string,"next_action": string | null,"next_action_at": string | null,"segment_id": string | null,"size_units": number | null,"tier": string | null,"type": string,"updated_at": string,"verified_at": string | null,"verified_by": string | null,"website": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "account_owner_id"?: string | null,"billing_address"?: string | null,"billing_city_id"?: string | null,"billing_state_code"?: string | null,"converted_at"?: string | null,"created_at"?: string,"current_requirements"?: string | null,"future_requirements"?: string | null,"group_id"?: string | null,"gstin"?: string | null,"id"?: string,"is_prospect"?: boolean,"kind"?: string,"lead_id"?: string | null,"legal_name"?: string | null,"name": string,"next_action"?: string | null,"next_action_at"?: string | null,"segment_id"?: string | null,"size_units"?: number | null,"tier"?: string | null,"type": string,"updated_at"?: string,"verified_at"?: string | null,"verified_by"?: string | null,"website"?: string | null
                  }
                  Update: {
                    "account_owner_id"?: string | null,"billing_address"?: string | null,"billing_city_id"?: string | null,"billing_state_code"?: string | null,"converted_at"?: string | null,"created_at"?: string,"current_requirements"?: string | null,"future_requirements"?: string | null,"group_id"?: string | null,"gstin"?: string | null,"id"?: string,"is_prospect"?: boolean,"kind"?: string,"lead_id"?: string | null,"legal_name"?: string | null,"name"?: string,"next_action"?: string | null,"next_action_at"?: string | null,"segment_id"?: string | null,"size_units"?: number | null,"tier"?: string | null,"type"?: string,"updated_at"?: string,"verified_at"?: string | null,"verified_by"?: string | null,"website"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "customers_account_owner_id_fkey"
      columns: ["account_owner_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "customers_billing_city_id_fkey"
      columns: ["billing_city_id"]
isOneToOne: false
      referencedRelation: "cities"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "customers_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "customer_groups"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "customers_lead_id_fkey"
      columns: ["lead_id"]
isOneToOne: false
      referencedRelation: "leads"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "customers_segment_id_fkey"
      columns: ["segment_id"]
isOneToOne: false
      referencedRelation: "segments"
      referencedColumns: ["id"]
    }
                  ]
                },"demo_items": {
                  Row: {
                    "demo_id": string,"finish_id": string | null,"fitting_id": string,"id": string,"work_type_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "demo_id": string,"finish_id"?: string | null,"fitting_id": string,"id"?: string,"work_type_id": string
                  }
                  Update: {
                    "demo_id"?: string,"finish_id"?: string | null,"fitting_id"?: string,"id"?: string,"work_type_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "demo_items_demo_id_fkey"
      columns: ["demo_id"]
isOneToOne: false
      referencedRelation: "demos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "demo_items_finish_id_fkey"
      columns: ["finish_id"]
isOneToOne: false
      referencedRelation: "finishes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "demo_items_fitting_id_fkey"
      columns: ["fitting_id"]
isOneToOne: false
      referencedRelation: "fittings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "demo_items_fitting_id_fkey"
      columns: ["fitting_id"]
isOneToOne: false
      referencedRelation: "v_incomplete_fittings"
      referencedColumns: ["fitting_id"]
    },{
      foreignKeyName: "demo_items_work_type_id_fkey"
      columns: ["work_type_id"]
isOneToOne: false
      referencedRelation: "work_types"
      referencedColumns: ["id"]
    }
                  ]
                },"demo_types": {
                  Row: {
                    "code": string,"cost_cap": number | null,"description": string | null,"eligible_tiers": (string)[],"id": string,"is_active": boolean,"max_fittings": number,"max_units": number,"name": string,"sort_order": number
                  }
                  ComputedFields: never
                  Insert: {
                    "code": string,"cost_cap"?: number | null,"description"?: string | null,"eligible_tiers"?: (string)[],"id"?: string,"is_active"?: boolean,"max_fittings"?: number,"max_units"?: number,"name": string,"sort_order"?: number
                  }
                  Update: {
                    "code"?: string,"cost_cap"?: number | null,"description"?: string | null,"eligible_tiers"?: (string)[],"id"?: string,"is_active"?: boolean,"max_fittings"?: number,"max_units"?: number,"name"?: string,"sort_order"?: number
                  }
                  Relationships: [
                    
                  ]
                },"demos": {
                  Row: {
                    "closed_note": string | null,"converted_at": string | null,"converted_quote_id": string | null,"created_at": string,"customer_id": string,"customer_rating": number | null,"decided_at": string | null,"decided_by": string | null,"decision_note": string | null,"demo_no": string,"demo_type_id": string,"exception_reason": string | null,"feedback": string | null,"feedback_at": string | null,"id": string,"internal_cost": number | null,"job_id": string | null,"lead_id": string | null,"note": string | null,"property_id": string,"requested_by": string | null,"result": string | null,"scheduled_for": string | null,"status": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "closed_note"?: string | null,"converted_at"?: string | null,"converted_quote_id"?: string | null,"created_at"?: string,"customer_id": string,"customer_rating"?: number | null,"decided_at"?: string | null,"decided_by"?: string | null,"decision_note"?: string | null,"demo_no": string,"demo_type_id": string,"exception_reason"?: string | null,"feedback"?: string | null,"feedback_at"?: string | null,"id"?: string,"internal_cost"?: number | null,"job_id"?: string | null,"lead_id"?: string | null,"note"?: string | null,"property_id": string,"requested_by"?: string | null,"result"?: string | null,"scheduled_for"?: string | null,"status"?: string,"updated_at"?: string
                  }
                  Update: {
                    "closed_note"?: string | null,"converted_at"?: string | null,"converted_quote_id"?: string | null,"created_at"?: string,"customer_id"?: string,"customer_rating"?: number | null,"decided_at"?: string | null,"decided_by"?: string | null,"decision_note"?: string | null,"demo_no"?: string,"demo_type_id"?: string,"exception_reason"?: string | null,"feedback"?: string | null,"feedback_at"?: string | null,"id"?: string,"internal_cost"?: number | null,"job_id"?: string | null,"lead_id"?: string | null,"note"?: string | null,"property_id"?: string,"requested_by"?: string | null,"result"?: string | null,"scheduled_for"?: string | null,"status"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "demos_converted_quote_id_fkey"
      columns: ["converted_quote_id"]
isOneToOne: false
      referencedRelation: "quotations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "demos_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "customers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "demos_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "v_account_summary"
      referencedColumns: ["customer_id"]
    },{
      foreignKeyName: "demos_decided_by_fkey"
      columns: ["decided_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "demos_demo_type_id_fkey"
      columns: ["demo_type_id"]
isOneToOne: false
      referencedRelation: "demo_types"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "demos_job_id_fkey"
      columns: ["job_id"]
isOneToOne: true
      referencedRelation: "jobs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "demos_job_id_fkey"
      columns: ["job_id"]
isOneToOne: true
      referencedRelation: "v_invoices_due"
      referencedColumns: ["job_id"]
    },{
      foreignKeyName: "demos_lead_id_fkey"
      columns: ["lead_id"]
isOneToOne: false
      referencedRelation: "leads"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "demos_property_id_fkey"
      columns: ["property_id"]
isOneToOne: false
      referencedRelation: "properties"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "demos_requested_by_fkey"
      columns: ["requested_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"discount_approvals": {
                  Row: {
                    "decided_at": string | null,"decided_by": string | null,"decision": string | null,"decision_note": string | null,"id": string,"quotation_id": string,"reason": string,"requested_at": string,"requested_by": string,"requested_pct": number
                  }
                  ComputedFields: never
                  Insert: {
                    "decided_at"?: string | null,"decided_by"?: string | null,"decision"?: string | null,"decision_note"?: string | null,"id"?: string,"quotation_id": string,"reason": string,"requested_at"?: string,"requested_by": string,"requested_pct": number
                  }
                  Update: {
                    "decided_at"?: string | null,"decided_by"?: string | null,"decision"?: string | null,"decision_note"?: string | null,"id"?: string,"quotation_id"?: string,"reason"?: string,"requested_at"?: string,"requested_by"?: string,"requested_pct"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "discount_approvals_decided_by_fkey"
      columns: ["decided_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "discount_approvals_quotation_id_fkey"
      columns: ["quotation_id"]
isOneToOne: false
      referencedRelation: "quotations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "discount_approvals_requested_by_fkey"
      columns: ["requested_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"dsr_requests": {
                  Row: {
                    "completed_at": string | null,"created_at": string,"customer_id": string | null,"details": string | null,"due_at": string,"handled_by": string | null,"id": string,"requested_by": string | null,"response": string | null,"retained_explanation": Json | null,"status": Database["public"]['Enums']["dsr_status"],"subject_phone": string | null,"type": Database["public"]['Enums']["dsr_type"]
                  }
                  ComputedFields: never
                  Insert: {
                    "completed_at"?: string | null,"created_at"?: string,"customer_id"?: string | null,"details"?: string | null,"due_at": string,"handled_by"?: string | null,"id"?: string,"requested_by"?: string | null,"response"?: string | null,"retained_explanation"?: Json | null,"status"?: Database["public"]['Enums']["dsr_status"],"subject_phone"?: string | null,"type": Database["public"]['Enums']["dsr_type"]
                  }
                  Update: {
                    "completed_at"?: string | null,"created_at"?: string,"customer_id"?: string | null,"details"?: string | null,"due_at"?: string,"handled_by"?: string | null,"id"?: string,"requested_by"?: string | null,"response"?: string | null,"retained_explanation"?: Json | null,"status"?: Database["public"]['Enums']["dsr_status"],"subject_phone"?: string | null,"type"?: Database["public"]['Enums']["dsr_type"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "dsr_requests_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "customers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "dsr_requests_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "v_account_summary"
      referencedColumns: ["customer_id"]
    }
                  ]
                },"finishes": {
                  Row: {
                    "code": string,"hex": string | null,"id": string,"is_active": boolean,"name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "code": string,"hex"?: string | null,"id"?: string,"is_active"?: boolean,"name": string
                  }
                  Update: {
                    "code"?: string,"hex"?: string | null,"id"?: string,"is_active"?: boolean,"name"?: string
                  }
                  Relationships: [
                    
                  ]
                },"fitting_conditions": {
                  Row: {
                    "condition_flag_id": string,"fitting_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "condition_flag_id": string,"fitting_id": string
                  }
                  Update: {
                    "condition_flag_id"?: string,"fitting_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "fitting_conditions_condition_flag_id_fkey"
      columns: ["condition_flag_id"]
isOneToOne: false
      referencedRelation: "condition_flags"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "fitting_conditions_fitting_id_fkey"
      columns: ["fitting_id"]
isOneToOne: false
      referencedRelation: "fittings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "fitting_conditions_fitting_id_fkey"
      columns: ["fitting_id"]
isOneToOne: false
      referencedRelation: "v_incomplete_fittings"
      referencedColumns: ["fitting_id"]
    }
                  ]
                },"fitting_photos": {
                  Row: {
                    "accuracy_m": number | null,"bytes": number | null,"captured_at": string,"device_id": string | null,"fitting_id": string,"height": number | null,"id": string,"lat": number | null,"lng": number | null,"marketing_use_consented": boolean,"sha256": string,"slot": string,"storage_path": string,"uploaded_at": string,"width": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "accuracy_m"?: number | null,"bytes"?: number | null,"captured_at": string,"device_id"?: string | null,"fitting_id": string,"height"?: number | null,"id"?: string,"lat"?: number | null,"lng"?: number | null,"marketing_use_consented"?: boolean,"sha256": string,"slot": string,"storage_path": string,"uploaded_at"?: string,"width"?: number | null
                  }
                  Update: {
                    "accuracy_m"?: number | null,"bytes"?: number | null,"captured_at"?: string,"device_id"?: string | null,"fitting_id"?: string,"height"?: number | null,"id"?: string,"lat"?: number | null,"lng"?: number | null,"marketing_use_consented"?: boolean,"sha256"?: string,"slot"?: string,"storage_path"?: string,"uploaded_at"?: string,"width"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "fitting_photos_fitting_id_fkey"
      columns: ["fitting_id"]
isOneToOne: false
      referencedRelation: "fittings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "fitting_photos_fitting_id_fkey"
      columns: ["fitting_id"]
isOneToOne: false
      referencedRelation: "v_incomplete_fittings"
      referencedColumns: ["fitting_id"]
    }
                  ]
                },"fitting_types": {
                  Row: {
                    "code": string,"id": string,"is_active": boolean,"name": string,"sort_order": number
                  }
                  ComputedFields: never
                  Insert: {
                    "code": string,"id"?: string,"is_active"?: boolean,"name": string,"sort_order"?: number
                  }
                  Update: {
                    "code"?: string,"id"?: string,"is_active"?: boolean,"name"?: string,"sort_order"?: number
                  }
                  Relationships: [
                    
                  ]
                },"fittings": {
                  Row: {
                    "brand_id": string | null,"captured_at": string,"created_at": string,"current_finish_id": string | null,"fitting_type_id": string,"id": string,"idem_key": string,"model": string | null,"notes": string | null,"product_id": string | null,"property_unit_id": string | null,"survey_id": string,"unit_label": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "brand_id"?: string | null,"captured_at": string,"created_at"?: string,"current_finish_id"?: string | null,"fitting_type_id": string,"id"?: string,"idem_key": string,"model"?: string | null,"notes"?: string | null,"product_id"?: string | null,"property_unit_id"?: string | null,"survey_id": string,"unit_label"?: string | null
                  }
                  Update: {
                    "brand_id"?: string | null,"captured_at"?: string,"created_at"?: string,"current_finish_id"?: string | null,"fitting_type_id"?: string,"id"?: string,"idem_key"?: string,"model"?: string | null,"notes"?: string | null,"product_id"?: string | null,"property_unit_id"?: string | null,"survey_id"?: string,"unit_label"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "fittings_brand_id_fkey"
      columns: ["brand_id"]
isOneToOne: false
      referencedRelation: "brands"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "fittings_current_finish_id_fkey"
      columns: ["current_finish_id"]
isOneToOne: false
      referencedRelation: "finishes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "fittings_fitting_type_id_fkey"
      columns: ["fitting_type_id"]
isOneToOne: false
      referencedRelation: "fitting_types"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "fittings_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "fittings_property_unit_id_fkey"
      columns: ["property_unit_id"]
isOneToOne: false
      referencedRelation: "property_units"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "fittings_survey_id_fkey"
      columns: ["survey_id"]
isOneToOne: false
      referencedRelation: "surveys"
      referencedColumns: ["id"]
    }
                  ]
                },"follow_ups": {
                  Row: {
                    "assigned_to": string,"cadence_id": string | null,"completed_at": string | null,"created_at": string,"due_at": string,"id": string,"lead_id": string,"note": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "assigned_to": string,"cadence_id"?: string | null,"completed_at"?: string | null,"created_at"?: string,"due_at": string,"id"?: string,"lead_id": string,"note"?: string | null
                  }
                  Update: {
                    "assigned_to"?: string,"cadence_id"?: string | null,"completed_at"?: string | null,"created_at"?: string,"due_at"?: string,"id"?: string,"lead_id"?: string,"note"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "follow_ups_assigned_to_fkey"
      columns: ["assigned_to"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "follow_ups_cadence_id_fkey"
      columns: ["cadence_id"]
isOneToOne: false
      referencedRelation: "followup_cadences"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "follow_ups_lead_id_fkey"
      columns: ["lead_id"]
isOneToOne: false
      referencedRelation: "leads"
      referencedColumns: ["id"]
    }
                  ]
                },"followup_cadences": {
                  Row: {
                    "id": string,"is_active": boolean,"name": string,"on_status": Database["public"]['Enums']["lead_status"],"sort_order": number,"steps": NonNullable<Json>,"tier": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"is_active"?: boolean,"name": string,"on_status": Database["public"]['Enums']["lead_status"],"sort_order"?: number,"steps": NonNullable<Json>,"tier"?: string | null
                  }
                  Update: {
                    "id"?: string,"is_active"?: boolean,"name"?: string,"on_status"?: Database["public"]['Enums']["lead_status"],"sort_order"?: number,"steps"?: NonNullable<Json>,"tier"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"handover_photos": {
                  Row: {
                    "captured_at": string,"fitting_id": string | null,"handover_id": string,"id": string,"sha256": string,"storage_path": string
                  }
                  ComputedFields: never
                  Insert: {
                    "captured_at"?: string,"fitting_id"?: string | null,"handover_id": string,"id"?: string,"sha256": string,"storage_path": string
                  }
                  Update: {
                    "captured_at"?: string,"fitting_id"?: string | null,"handover_id"?: string,"id"?: string,"sha256"?: string,"storage_path"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "handover_photos_fitting_id_fkey"
      columns: ["fitting_id"]
isOneToOne: false
      referencedRelation: "fittings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "handover_photos_fitting_id_fkey"
      columns: ["fitting_id"]
isOneToOne: false
      referencedRelation: "v_incomplete_fittings"
      referencedColumns: ["fitting_id"]
    },{
      foreignKeyName: "handover_photos_handover_id_fkey"
      columns: ["handover_id"]
isOneToOne: false
      referencedRelation: "handovers"
      referencedColumns: ["id"]
    }
                  ]
                },"handovers": {
                  Row: {
                    "completed_at": string,"customer_name": string,"finish_check": boolean,"id": string,"job_unit_id": string,"leak_check": boolean,"notes": string | null,"operation_check": boolean,"signature_path": string | null,"surveyor_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "completed_at"?: string,"customer_name": string,"finish_check": boolean,"id"?: string,"job_unit_id": string,"leak_check": boolean,"notes"?: string | null,"operation_check": boolean,"signature_path"?: string | null,"surveyor_id"?: string | null
                  }
                  Update: {
                    "completed_at"?: string,"customer_name"?: string,"finish_check"?: boolean,"id"?: string,"job_unit_id"?: string,"leak_check"?: boolean,"notes"?: string | null,"operation_check"?: boolean,"signature_path"?: string | null,"surveyor_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "handovers_job_unit_id_fkey"
      columns: ["job_unit_id"]
isOneToOne: true
      referencedRelation: "job_units"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "handovers_job_unit_id_fkey"
      columns: ["job_unit_id"]
isOneToOne: true
      referencedRelation: "v_delayed_units"
      referencedColumns: ["job_unit_id"]
    },{
      foreignKeyName: "handovers_surveyor_id_fkey"
      columns: ["surveyor_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"incidents": {
                  Row: {
                    "board_notified_at": string | null,"closed_at": string | null,"created_at": string,"created_by": string | null,"description": string,"detailed_report_at": string | null,"discovered_at": string,"extent": string | null,"id": string,"likely_impact": string | null,"mitigation": string | null,"nature": string | null,"principals_notified_at": string | null,"report_due_at": string,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "board_notified_at"?: string | null,"closed_at"?: string | null,"created_at"?: string,"created_by"?: string | null,"description": string,"detailed_report_at"?: string | null,"discovered_at": string,"extent"?: string | null,"id"?: string,"likely_impact"?: string | null,"mitigation"?: string | null,"nature"?: string | null,"principals_notified_at"?: string | null,"report_due_at": string,"title": string
                  }
                  Update: {
                    "board_notified_at"?: string | null,"closed_at"?: string | null,"created_at"?: string,"created_by"?: string | null,"description"?: string,"detailed_report_at"?: string | null,"discovered_at"?: string,"extent"?: string | null,"id"?: string,"likely_impact"?: string | null,"mitigation"?: string | null,"nature"?: string | null,"principals_notified_at"?: string | null,"report_due_at"?: string,"title"?: string
                  }
                  Relationships: [
                    
                  ]
                },"installation_prices": {
                  Row: {
                    "fitting_type_id": string,"gst_rate": number,"hsn_sac": string | null,"id": string,"price": number,"rate_card_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "fitting_type_id": string,"gst_rate"?: number,"hsn_sac"?: string | null,"id"?: string,"price": number,"rate_card_id": string
                  }
                  Update: {
                    "fitting_type_id"?: string,"gst_rate"?: number,"hsn_sac"?: string | null,"id"?: string,"price"?: number,"rate_card_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "installation_prices_fitting_type_id_fkey"
      columns: ["fitting_type_id"]
isOneToOne: false
      referencedRelation: "fitting_types"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "installation_prices_rate_card_id_fkey"
      columns: ["rate_card_id"]
isOneToOne: false
      referencedRelation: "rate_cards"
      referencedColumns: ["id"]
    }
                  ]
                },"integration_accounts": {
                  Row: {
                    "config": NonNullable<Json>,"display_name": string | null,"external_id": string | null,"id": string,"is_active": boolean,"last_event_at": string | null,"provider": string
                  }
                  ComputedFields: never
                  Insert: {
                    "config"?: NonNullable<Json>,"display_name"?: string | null,"external_id"?: string | null,"id"?: string,"is_active"?: boolean,"last_event_at"?: string | null,"provider": string
                  }
                  Update: {
                    "config"?: NonNullable<Json>,"display_name"?: string | null,"external_id"?: string | null,"id"?: string,"is_active"?: boolean,"last_event_at"?: string | null,"provider"?: string
                  }
                  Relationships: [
                    
                  ]
                },"invoice_lines": {
                  Row: {
                    "cgst": number,"description": string,"gst_rate": number,"hsn_sac": string | null,"id": string,"igst": number,"invoice_id": string,"line_total": number,"qty": number,"sgst": number,"sort_order": number,"taxable_value": number,"unit_price": number,"uom": string
                  }
                  ComputedFields: never
                  Insert: {
                    "cgst"?: number,"description": string,"gst_rate": number,"hsn_sac"?: string | null,"id"?: string,"igst"?: number,"invoice_id": string,"line_total": number,"qty"?: number,"sgst"?: number,"sort_order"?: number,"taxable_value": number,"unit_price": number,"uom"?: string
                  }
                  Update: {
                    "cgst"?: number,"description"?: string,"gst_rate"?: number,"hsn_sac"?: string | null,"id"?: string,"igst"?: number,"invoice_id"?: string,"line_total"?: number,"qty"?: number,"sgst"?: number,"sort_order"?: number,"taxable_value"?: number,"unit_price"?: number,"uom"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "invoice_lines_invoice_id_fkey"
      columns: ["invoice_id"]
isOneToOne: false
      referencedRelation: "invoices"
      referencedColumns: ["id"]
    }
                  ]
                },"invoice_series": {
                  Row: {
                    "code": string,"fy_end": string,"fy_start": string,"id": string,"next_number": number
                  }
                  ComputedFields: never
                  Insert: {
                    "code": string,"fy_end": string,"fy_start": string,"id"?: string,"next_number"?: number
                  }
                  Update: {
                    "code"?: string,"fy_end"?: string,"fy_start"?: string,"id"?: string,"next_number"?: number
                  }
                  Relationships: [
                    
                  ]
                },"invoices": {
                  Row: {
                    "amount_paid": number,"cancelled_at": string | null,"cgst": number,"created_at": string,"created_by": string | null,"customer_id": string,"discount_amount": number,"due_date": string | null,"id": string,"igst": number,"invoice_no": string | null,"issue_date": string | null,"job_id": string | null,"payment_link_url": string | null,"payment_route": string | null,"pdf_path": string | null,"pdf_sha256": string | null,"place_of_supply_state_code": string,"quotation_id": string | null,"recipient_address": string,"recipient_gstin": string | null,"recipient_name": string,"reverse_charge": boolean,"series_id": string | null,"sgst": number,"status": Database["public"]['Enums']["invoice_status"],"subtotal": number,"supplier_address": string | null,"supplier_gstin": string | null,"supplier_name": string | null,"supplier_state_code": string | null,"supply_date": string | null,"taxable_value": number,"total": number,"updated_at": string,"virtual_account_details": Json | null,"virtual_account_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "amount_paid"?: number,"cancelled_at"?: string | null,"cgst"?: number,"created_at"?: string,"created_by"?: string | null,"customer_id": string,"discount_amount"?: number,"due_date"?: string | null,"id"?: string,"igst"?: number,"invoice_no"?: string | null,"issue_date"?: string | null,"job_id"?: string | null,"payment_link_url"?: string | null,"payment_route"?: string | null,"pdf_path"?: string | null,"pdf_sha256"?: string | null,"place_of_supply_state_code": string,"quotation_id"?: string | null,"recipient_address": string,"recipient_gstin"?: string | null,"recipient_name": string,"reverse_charge"?: boolean,"series_id"?: string | null,"sgst"?: number,"status"?: Database["public"]['Enums']["invoice_status"],"subtotal"?: number,"supplier_address"?: string | null,"supplier_gstin"?: string | null,"supplier_name"?: string | null,"supplier_state_code"?: string | null,"supply_date"?: string | null,"taxable_value"?: number,"total"?: number,"updated_at"?: string,"virtual_account_details"?: Json | null,"virtual_account_id"?: string | null
                  }
                  Update: {
                    "amount_paid"?: number,"cancelled_at"?: string | null,"cgst"?: number,"created_at"?: string,"created_by"?: string | null,"customer_id"?: string,"discount_amount"?: number,"due_date"?: string | null,"id"?: string,"igst"?: number,"invoice_no"?: string | null,"issue_date"?: string | null,"job_id"?: string | null,"payment_link_url"?: string | null,"payment_route"?: string | null,"pdf_path"?: string | null,"pdf_sha256"?: string | null,"place_of_supply_state_code"?: string,"quotation_id"?: string | null,"recipient_address"?: string,"recipient_gstin"?: string | null,"recipient_name"?: string,"reverse_charge"?: boolean,"series_id"?: string | null,"sgst"?: number,"status"?: Database["public"]['Enums']["invoice_status"],"subtotal"?: number,"supplier_address"?: string | null,"supplier_gstin"?: string | null,"supplier_name"?: string | null,"supplier_state_code"?: string | null,"supply_date"?: string | null,"taxable_value"?: number,"total"?: number,"updated_at"?: string,"virtual_account_details"?: Json | null,"virtual_account_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "invoices_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "customers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "invoices_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "v_account_summary"
      referencedColumns: ["customer_id"]
    },{
      foreignKeyName: "invoices_job_id_fkey"
      columns: ["job_id"]
isOneToOne: false
      referencedRelation: "jobs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "invoices_job_id_fkey"
      columns: ["job_id"]
isOneToOne: false
      referencedRelation: "v_invoices_due"
      referencedColumns: ["job_id"]
    },{
      foreignKeyName: "invoices_quotation_id_fkey"
      columns: ["quotation_id"]
isOneToOne: false
      referencedRelation: "quotations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "invoices_series_id_fkey"
      columns: ["series_id"]
isOneToOne: false
      referencedRelation: "invoice_series"
      referencedColumns: ["id"]
    }
                  ]
                },"job_batches": {
                  Row: {
                    "id": string,"job_id": string,"name": string,"planned_from": string | null,"planned_to": string | null,"sort_order": number
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"job_id": string,"name": string,"planned_from"?: string | null,"planned_to"?: string | null,"sort_order"?: number
                  }
                  Update: {
                    "id"?: string,"job_id"?: string,"name"?: string,"planned_from"?: string | null,"planned_to"?: string | null,"sort_order"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "job_batches_job_id_fkey"
      columns: ["job_id"]
isOneToOne: false
      referencedRelation: "jobs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "job_batches_job_id_fkey"
      columns: ["job_id"]
isOneToOne: false
      referencedRelation: "v_invoices_due"
      referencedColumns: ["job_id"]
    }
                  ]
                },"job_stage_events": {
                  Row: {
                    "actor_id": string | null,"backward_reason": string | null,"from_stage": Database["public"]['Enums']["job_stage"] | null,"id": string,"is_backward": boolean,"job_id": string,"job_unit_id": string | null,"note": string | null,"occurred_at": string,"to_stage": Database["public"]['Enums']["job_stage"]
                  }
                  ComputedFields: never
                  Insert: {
                    "actor_id"?: string | null,"backward_reason"?: string | null,"from_stage"?: Database["public"]['Enums']["job_stage"] | null,"id"?: string,"is_backward"?: boolean,"job_id": string,"job_unit_id"?: string | null,"note"?: string | null,"occurred_at"?: string,"to_stage": Database["public"]['Enums']["job_stage"]
                  }
                  Update: {
                    "actor_id"?: string | null,"backward_reason"?: string | null,"from_stage"?: Database["public"]['Enums']["job_stage"] | null,"id"?: string,"is_backward"?: boolean,"job_id"?: string,"job_unit_id"?: string | null,"note"?: string | null,"occurred_at"?: string,"to_stage"?: Database["public"]['Enums']["job_stage"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "job_stage_events_job_id_fkey"
      columns: ["job_id"]
isOneToOne: false
      referencedRelation: "jobs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "job_stage_events_job_id_fkey"
      columns: ["job_id"]
isOneToOne: false
      referencedRelation: "v_invoices_due"
      referencedColumns: ["job_id"]
    },{
      foreignKeyName: "job_stage_events_job_unit_id_fkey"
      columns: ["job_unit_id"]
isOneToOne: false
      referencedRelation: "job_units"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "job_stage_events_job_unit_id_fkey"
      columns: ["job_unit_id"]
isOneToOne: false
      referencedRelation: "v_delayed_units"
      referencedColumns: ["job_unit_id"]
    }
                  ]
                },"job_units": {
                  Row: {
                    "back_in_service_at": string | null,"batch_id": string | null,"current_stage": Database["public"]['Enums']["job_stage"],"downtime_from": string | null,"downtime_to": string | null,"id": string,"job_id": string,"planned_downtime_hours": number | null,"property_unit_id": string,"status": Database["public"]['Enums']["unit_status"]
                  }
                  ComputedFields: never
                  Insert: {
                    "back_in_service_at"?: string | null,"batch_id"?: string | null,"current_stage"?: Database["public"]['Enums']["job_stage"],"downtime_from"?: string | null,"downtime_to"?: string | null,"id"?: string,"job_id": string,"planned_downtime_hours"?: number | null,"property_unit_id": string,"status"?: Database["public"]['Enums']["unit_status"]
                  }
                  Update: {
                    "back_in_service_at"?: string | null,"batch_id"?: string | null,"current_stage"?: Database["public"]['Enums']["job_stage"],"downtime_from"?: string | null,"downtime_to"?: string | null,"id"?: string,"job_id"?: string,"planned_downtime_hours"?: number | null,"property_unit_id"?: string,"status"?: Database["public"]['Enums']["unit_status"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "job_units_batch_id_fkey"
      columns: ["batch_id"]
isOneToOne: false
      referencedRelation: "job_batches"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "job_units_job_id_fkey"
      columns: ["job_id"]
isOneToOne: false
      referencedRelation: "jobs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "job_units_job_id_fkey"
      columns: ["job_id"]
isOneToOne: false
      referencedRelation: "v_invoices_due"
      referencedColumns: ["job_id"]
    },{
      foreignKeyName: "job_units_property_unit_id_fkey"
      columns: ["property_unit_id"]
isOneToOne: false
      referencedRelation: "property_units"
      referencedColumns: ["id"]
    }
                  ]
                },"jobs": {
                  Row: {
                    "actual_end": string | null,"actual_start": string | null,"created_at": string,"current_stage": Database["public"]['Enums']["job_stage"],"customer_id": string,"id": string,"is_pilot": boolean,"job_no": string,"kind": string,"parent_job_id": string | null,"planned_end": string | null,"planned_start": string | null,"property_id": string,"quotation_id": string | null,"status": Database["public"]['Enums']["job_status"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actual_end"?: string | null,"actual_start"?: string | null,"created_at"?: string,"current_stage"?: Database["public"]['Enums']["job_stage"],"customer_id": string,"id"?: string,"is_pilot"?: boolean,"job_no": string,"kind"?: string,"parent_job_id"?: string | null,"planned_end"?: string | null,"planned_start"?: string | null,"property_id": string,"quotation_id"?: string | null,"status"?: Database["public"]['Enums']["job_status"],"updated_at"?: string
                  }
                  Update: {
                    "actual_end"?: string | null,"actual_start"?: string | null,"created_at"?: string,"current_stage"?: Database["public"]['Enums']["job_stage"],"customer_id"?: string,"id"?: string,"is_pilot"?: boolean,"job_no"?: string,"kind"?: string,"parent_job_id"?: string | null,"planned_end"?: string | null,"planned_start"?: string | null,"property_id"?: string,"quotation_id"?: string | null,"status"?: Database["public"]['Enums']["job_status"],"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "jobs_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "customers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "jobs_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "v_account_summary"
      referencedColumns: ["customer_id"]
    },{
      foreignKeyName: "jobs_parent_job_id_fkey"
      columns: ["parent_job_id"]
isOneToOne: false
      referencedRelation: "jobs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "jobs_parent_job_id_fkey"
      columns: ["parent_job_id"]
isOneToOne: false
      referencedRelation: "v_invoices_due"
      referencedColumns: ["job_id"]
    },{
      foreignKeyName: "jobs_property_id_fkey"
      columns: ["property_id"]
isOneToOne: false
      referencedRelation: "properties"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "jobs_quotation_id_fkey"
      columns: ["quotation_id"]
isOneToOne: true
      referencedRelation: "quotations"
      referencedColumns: ["id"]
    }
                  ]
                },"lead_form_field_map": {
                  Row: {
                    "field_name": string,"form_id": string,"id": string,"maps_to": string,"provider": string
                  }
                  ComputedFields: never
                  Insert: {
                    "field_name": string,"form_id": string,"id"?: string,"maps_to": string,"provider": string
                  }
                  Update: {
                    "field_name"?: string,"form_id"?: string,"id"?: string,"maps_to"?: string,"provider"?: string
                  }
                  Relationships: [
                    
                  ]
                },"lead_notes": {
                  Row: {
                    "author_id": string | null,"body": string,"created_at": string,"id": string,"lead_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "author_id"?: string | null,"body": string,"created_at"?: string,"id"?: string,"lead_id": string
                  }
                  Update: {
                    "author_id"?: string | null,"body"?: string,"created_at"?: string,"id"?: string,"lead_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "lead_notes_author_id_fkey"
      columns: ["author_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "lead_notes_lead_id_fkey"
      columns: ["lead_id"]
isOneToOne: false
      referencedRelation: "leads"
      referencedColumns: ["id"]
    }
                  ]
                },"lead_scores": {
                  Row: {
                    "breakdown": NonNullable<Json>,"computed_tier": string,"created_at": string,"distance_band": string,"id": string,"inputs": NonNullable<Json>,"lead_id": string,"override_reason": string | null,"rules_version": number,"score": number,"scored_by": string | null,"tier": string
                  }
                  ComputedFields: never
                  Insert: {
                    "breakdown": NonNullable<Json>,"computed_tier": string,"created_at"?: string,"distance_band": string,"id"?: string,"inputs": NonNullable<Json>,"lead_id": string,"override_reason"?: string | null,"rules_version": number,"score": number,"scored_by"?: string | null,"tier": string
                  }
                  Update: {
                    "breakdown"?: NonNullable<Json>,"computed_tier"?: string,"created_at"?: string,"distance_band"?: string,"id"?: string,"inputs"?: NonNullable<Json>,"lead_id"?: string,"override_reason"?: string | null,"rules_version"?: number,"score"?: number,"scored_by"?: string | null,"tier"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "lead_scores_lead_id_fkey"
      columns: ["lead_id"]
isOneToOne: false
      referencedRelation: "leads"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "lead_scores_scored_by_fkey"
      columns: ["scored_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"lead_sources": {
                  Row: {
                    "code": string,"id": string,"is_active": boolean,"name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "code": string,"id"?: string,"is_active"?: boolean,"name": string
                  }
                  Update: {
                    "code"?: string,"id"?: string,"is_active"?: boolean,"name"?: string
                  }
                  Relationships: [
                    
                  ]
                },"lead_status_history": {
                  Row: {
                    "actor_id": string | null,"changed_at": string,"from_status": Database["public"]['Enums']["lead_status"] | null,"id": string,"lead_id": string,"note": string | null,"to_status": Database["public"]['Enums']["lead_status"]
                  }
                  ComputedFields: never
                  Insert: {
                    "actor_id"?: string | null,"changed_at"?: string,"from_status"?: Database["public"]['Enums']["lead_status"] | null,"id"?: string,"lead_id": string,"note"?: string | null,"to_status": Database["public"]['Enums']["lead_status"]
                  }
                  Update: {
                    "actor_id"?: string | null,"changed_at"?: string,"from_status"?: Database["public"]['Enums']["lead_status"] | null,"id"?: string,"lead_id"?: string,"note"?: string | null,"to_status"?: Database["public"]['Enums']["lead_status"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "lead_status_history_lead_id_fkey"
      columns: ["lead_id"]
isOneToOne: false
      referencedRelation: "leads"
      referencedColumns: ["id"]
    }
                  ]
                },"lead_touches": {
                  Row: {
                    "campaign_id": string | null,"id": string,"lead_id": string,"new_installation": boolean,"occurred_at": string,"payload": Json | null,"source_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "campaign_id"?: string | null,"id"?: string,"lead_id": string,"new_installation"?: never,"occurred_at"?: string,"payload"?: Json | null,"source_id": string
                  }
                  Update: {
                    "campaign_id"?: string | null,"id"?: string,"lead_id"?: string,"new_installation"?: never,"occurred_at"?: string,"payload"?: Json | null,"source_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "lead_touches_campaign_id_fkey"
      columns: ["campaign_id"]
isOneToOne: false
      referencedRelation: "campaigns"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "lead_touches_lead_id_fkey"
      columns: ["lead_id"]
isOneToOne: false
      referencedRelation: "leads"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "lead_touches_source_id_fkey"
      columns: ["source_id"]
isOneToOne: false
      referencedRelation: "lead_sources"
      referencedColumns: ["id"]
    }
                  ]
                },"leads": {
                  Row: {
                    "assessment_decided_at": string | null,"assessment_mode": string | null,"assessment_override_reason": string | null,"assigned_at": string | null,"assigned_to": string | null,"business_name": string | null,"campaign_id": string | null,"city_id": string | null,"created_at": string,"ctwa_clid": string | null,"customer_id": string | null,"customer_type": string | null,"demo_offer": string | null,"distance_band": string | null,"distance_km": number | null,"email": string | null,"enquirer_role": string | null,"estimated_units": number | null,"estimated_value": number | null,"firm_gstin": string | null,"google_lead_id": string | null,"id": string,"lost_note": string | null,"lost_reason_id": string | null,"meta_ad_id": string | null,"meta_form_id": string | null,"meta_leadgen_id": string | null,"name": string | null,"phone": string,"pincode": string | null,"previous_lead_id": string | null,"property_name": string | null,"raw_payload": Json | null,"score": number | null,"scored_at": string | null,"segment_id": string | null,"sla_due_at": string | null,"source_id": string,"status": Database["public"]['Enums']["lead_status"],"tier": string | null,"tier_override": string | null,"tier_override_reason": string | null,"unit_count": number | null,"updated_at": string,"utm": Json | null,"interest": string | null
                  }
                  ComputedFields: "interest"
                  Insert: {
                    "assessment_decided_at"?: string | null,"assessment_mode"?: string | null,"assessment_override_reason"?: string | null,"assigned_at"?: string | null,"assigned_to"?: string | null,"business_name"?: string | null,"campaign_id"?: string | null,"city_id"?: string | null,"created_at"?: string,"ctwa_clid"?: string | null,"customer_id"?: string | null,"customer_type"?: string | null,"demo_offer"?: string | null,"distance_band"?: string | null,"distance_km"?: number | null,"email"?: string | null,"enquirer_role"?: string | null,"estimated_units"?: number | null,"estimated_value"?: number | null,"firm_gstin"?: string | null,"google_lead_id"?: string | null,"id"?: string,"lost_note"?: string | null,"lost_reason_id"?: string | null,"meta_ad_id"?: string | null,"meta_form_id"?: string | null,"meta_leadgen_id"?: string | null,"name"?: string | null,"phone": string,"pincode"?: string | null,"previous_lead_id"?: string | null,"property_name"?: string | null,"raw_payload"?: Json | null,"score"?: number | null,"scored_at"?: string | null,"segment_id"?: string | null,"sla_due_at"?: string | null,"source_id": string,"status"?: Database["public"]['Enums']["lead_status"],"tier"?: string | null,"tier_override"?: string | null,"tier_override_reason"?: string | null,"unit_count"?: number | null,"updated_at"?: string,"utm"?: Json | null
                  }
                  Update: {
                    "assessment_decided_at"?: string | null,"assessment_mode"?: string | null,"assessment_override_reason"?: string | null,"assigned_at"?: string | null,"assigned_to"?: string | null,"business_name"?: string | null,"campaign_id"?: string | null,"city_id"?: string | null,"created_at"?: string,"ctwa_clid"?: string | null,"customer_id"?: string | null,"customer_type"?: string | null,"demo_offer"?: string | null,"distance_band"?: string | null,"distance_km"?: number | null,"email"?: string | null,"enquirer_role"?: string | null,"estimated_units"?: number | null,"estimated_value"?: number | null,"firm_gstin"?: string | null,"google_lead_id"?: string | null,"id"?: string,"lost_note"?: string | null,"lost_reason_id"?: string | null,"meta_ad_id"?: string | null,"meta_form_id"?: string | null,"meta_leadgen_id"?: string | null,"name"?: string | null,"phone"?: string,"pincode"?: string | null,"previous_lead_id"?: string | null,"property_name"?: string | null,"raw_payload"?: Json | null,"score"?: number | null,"scored_at"?: string | null,"segment_id"?: string | null,"sla_due_at"?: string | null,"source_id"?: string,"status"?: Database["public"]['Enums']["lead_status"],"tier"?: string | null,"tier_override"?: string | null,"tier_override_reason"?: string | null,"unit_count"?: number | null,"updated_at"?: string,"utm"?: Json | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "leads_assigned_to_fkey"
      columns: ["assigned_to"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "leads_campaign_id_fkey"
      columns: ["campaign_id"]
isOneToOne: false
      referencedRelation: "campaigns"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "leads_city_id_fkey"
      columns: ["city_id"]
isOneToOne: false
      referencedRelation: "cities"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "leads_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "customers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "leads_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "v_account_summary"
      referencedColumns: ["customer_id"]
    },{
      foreignKeyName: "leads_lost_reason_id_fkey"
      columns: ["lost_reason_id"]
isOneToOne: false
      referencedRelation: "lost_reasons"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "leads_previous_lead_id_fkey"
      columns: ["previous_lead_id"]
isOneToOne: false
      referencedRelation: "leads"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "leads_segment_id_fkey"
      columns: ["segment_id"]
isOneToOne: false
      referencedRelation: "segments"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "leads_source_id_fkey"
      columns: ["source_id"]
isOneToOne: false
      referencedRelation: "lead_sources"
      referencedColumns: ["id"]
    }
                  ]
                },"lost_reasons": {
                  Row: {
                    "code": string,"id": string,"is_active": boolean,"name": string,"requires_note": boolean,"sort_order": number
                  }
                  ComputedFields: never
                  Insert: {
                    "code": string,"id"?: string,"is_active"?: boolean,"name": string,"requires_note"?: boolean,"sort_order"?: number
                  }
                  Update: {
                    "code"?: string,"id"?: string,"is_active"?: boolean,"name"?: string,"requires_note"?: boolean,"sort_order"?: number
                  }
                  Relationships: [
                    
                  ]
                },"market_prices": {
                  Row: {
                    "finish_id": string | null,"fitting_type_id": string,"id": string,"price": number,"rate_card_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "finish_id"?: string | null,"fitting_type_id": string,"id"?: string,"price": number,"rate_card_id": string
                  }
                  Update: {
                    "finish_id"?: string | null,"fitting_type_id"?: string,"id"?: string,"price"?: number,"rate_card_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "market_prices_finish_id_fkey"
      columns: ["finish_id"]
isOneToOne: false
      referencedRelation: "finishes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "market_prices_fitting_type_id_fkey"
      columns: ["fitting_type_id"]
isOneToOne: false
      referencedRelation: "fitting_types"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "market_prices_rate_card_id_fkey"
      columns: ["rate_card_id"]
isOneToOne: false
      referencedRelation: "rate_cards"
      referencedColumns: ["id"]
    }
                  ]
                },"message_templates": {
                  Row: {
                    "approved_at": string | null,"body": string,"category": Database["public"]['Enums']["msg_category"],"channel": Database["public"]['Enums']["msg_channel"],"code": string,"dlt_template_id": string | null,"id": string,"is_active": boolean,"language": string,"provider_template_name": string | null,"variables": NonNullable<Json>
                  }
                  ComputedFields: never
                  Insert: {
                    "approved_at"?: string | null,"body": string,"category": Database["public"]['Enums']["msg_category"],"channel": Database["public"]['Enums']["msg_channel"],"code": string,"dlt_template_id"?: string | null,"id"?: string,"is_active"?: boolean,"language"?: string,"provider_template_name"?: string | null,"variables"?: NonNullable<Json>
                  }
                  Update: {
                    "approved_at"?: string | null,"body"?: string,"category"?: Database["public"]['Enums']["msg_category"],"channel"?: Database["public"]['Enums']["msg_channel"],"code"?: string,"dlt_template_id"?: string | null,"id"?: string,"is_active"?: boolean,"language"?: string,"provider_template_name"?: string | null,"variables"?: NonNullable<Json>
                  }
                  Relationships: [
                    
                  ]
                },"messages": {
                  Row: {
                    "attempts": number,"body": string | null,"category": Database["public"]['Enums']["msg_category"] | null,"channel": Database["public"]['Enums']["msg_channel"],"cost_inr": number | null,"customer_id": string | null,"dedup_key": string | null,"delivered_at": string | null,"entity_id": string | null,"entity_type": string | null,"error": string | null,"id": string,"lead_id": string | null,"provider_message_id": string | null,"queued_at": string,"rule_code": string | null,"send_after": string,"sent_at": string | null,"status": Database["public"]['Enums']["msg_status"],"template_code": string | null,"to_address": string,"variables": NonNullable<Json>
                  }
                  ComputedFields: never
                  Insert: {
                    "attempts"?: number,"body"?: string | null,"category"?: Database["public"]['Enums']["msg_category"] | null,"channel": Database["public"]['Enums']["msg_channel"],"cost_inr"?: number | null,"customer_id"?: string | null,"dedup_key"?: string | null,"delivered_at"?: string | null,"entity_id"?: string | null,"entity_type"?: string | null,"error"?: string | null,"id"?: string,"lead_id"?: string | null,"provider_message_id"?: string | null,"queued_at"?: string,"rule_code"?: string | null,"send_after"?: string,"sent_at"?: string | null,"status"?: Database["public"]['Enums']["msg_status"],"template_code"?: string | null,"to_address": string,"variables"?: NonNullable<Json>
                  }
                  Update: {
                    "attempts"?: number,"body"?: string | null,"category"?: Database["public"]['Enums']["msg_category"] | null,"channel"?: Database["public"]['Enums']["msg_channel"],"cost_inr"?: number | null,"customer_id"?: string | null,"dedup_key"?: string | null,"delivered_at"?: string | null,"entity_id"?: string | null,"entity_type"?: string | null,"error"?: string | null,"id"?: string,"lead_id"?: string | null,"provider_message_id"?: string | null,"queued_at"?: string,"rule_code"?: string | null,"send_after"?: string,"sent_at"?: string | null,"status"?: Database["public"]['Enums']["msg_status"],"template_code"?: string | null,"to_address"?: string,"variables"?: NonNullable<Json>
                  }
                  Relationships: [
                    {
      foreignKeyName: "messages_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "customers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "messages_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "v_account_summary"
      referencedColumns: ["customer_id"]
    },{
      foreignKeyName: "messages_lead_id_fkey"
      columns: ["lead_id"]
isOneToOne: false
      referencedRelation: "leads"
      referencedColumns: ["id"]
    }
                  ]
                },"notification_rules": {
                  Row: {
                    "audience": string,"category": Database["public"]['Enums']["msg_category"] | null,"channel": Database["public"]['Enums']["msg_channel"],"code": string,"id": string,"is_active": boolean,"quiet_hours": boolean,"template_code": string | null,"trigger_event": string
                  }
                  ComputedFields: never
                  Insert: {
                    "audience": string,"category"?: Database["public"]['Enums']["msg_category"] | null,"channel": Database["public"]['Enums']["msg_channel"],"code": string,"id"?: string,"is_active"?: boolean,"quiet_hours"?: boolean,"template_code"?: string | null,"trigger_event": string
                  }
                  Update: {
                    "audience"?: string,"category"?: Database["public"]['Enums']["msg_category"] | null,"channel"?: Database["public"]['Enums']["msg_channel"],"code"?: string,"id"?: string,"is_active"?: boolean,"quiet_hours"?: boolean,"template_code"?: string | null,"trigger_event"?: string
                  }
                  Relationships: [
                    
                  ]
                },"offers": {
                  Row: {
                    "code": string,"created_at": string,"created_by": string | null,"description": string | null,"discount_pct": number,"eligible_segments": (string)[] | null,"eligible_tiers": (string)[],"id": string,"is_active": boolean,"max_redemptions": number | null,"title": string,"valid_from": string,"valid_until": string
                  }
                  ComputedFields: never
                  Insert: {
                    "code": string,"created_at"?: string,"created_by"?: string | null,"description"?: string | null,"discount_pct": number,"eligible_segments"?: (string)[] | null,"eligible_tiers"?: (string)[],"id"?: string,"is_active"?: boolean,"max_redemptions"?: number | null,"title": string,"valid_from"?: string,"valid_until": string
                  }
                  Update: {
                    "code"?: string,"created_at"?: string,"created_by"?: string | null,"description"?: string | null,"discount_pct"?: number,"eligible_segments"?: (string)[] | null,"eligible_tiers"?: (string)[],"id"?: string,"is_active"?: boolean,"max_redemptions"?: number | null,"title"?: string,"valid_from"?: string,"valid_until"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "offers_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"outreach_campaigns": {
                  Row: {
                    "audience": NonNullable<Json>,"channel": Database["public"]['Enums']["msg_channel"],"created_at": string,"created_by": string | null,"id": string,"launched_at": string | null,"name": string,"offer_id": string | null,"scheduled_at": string | null,"status": string,"template_code": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "audience"?: NonNullable<Json>,"channel": Database["public"]['Enums']["msg_channel"],"created_at"?: string,"created_by"?: string | null,"id"?: string,"launched_at"?: string | null,"name": string,"offer_id"?: string | null,"scheduled_at"?: string | null,"status"?: string,"template_code": string,"updated_at"?: string
                  }
                  Update: {
                    "audience"?: NonNullable<Json>,"channel"?: Database["public"]['Enums']["msg_channel"],"created_at"?: string,"created_by"?: string | null,"id"?: string,"launched_at"?: string | null,"name"?: string,"offer_id"?: string | null,"scheduled_at"?: string | null,"status"?: string,"template_code"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "outreach_campaigns_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "outreach_campaigns_offer_id_fkey"
      columns: ["offer_id"]
isOneToOne: false
      referencedRelation: "offers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "outreach_campaigns_template_code_fkey"
      columns: ["template_code"]
isOneToOne: false
      referencedRelation: "message_templates"
      referencedColumns: ["code"]
    }
                  ]
                },"outreach_recipients": {
                  Row: {
                    "address": string,"campaign_id": string,"created_at": string,"customer_id": string | null,"id": string,"lead_id": string | null,"message_id": string | null,"name": string | null,"reactivated_lead_id": string | null,"replied_at": string | null,"skip_reason": string | null,"status": string
                  }
                  ComputedFields: never
                  Insert: {
                    "address": string,"campaign_id": string,"created_at"?: string,"customer_id"?: string | null,"id"?: string,"lead_id"?: string | null,"message_id"?: string | null,"name"?: string | null,"reactivated_lead_id"?: string | null,"replied_at"?: string | null,"skip_reason"?: string | null,"status": string
                  }
                  Update: {
                    "address"?: string,"campaign_id"?: string,"created_at"?: string,"customer_id"?: string | null,"id"?: string,"lead_id"?: string | null,"message_id"?: string | null,"name"?: string | null,"reactivated_lead_id"?: string | null,"replied_at"?: string | null,"skip_reason"?: string | null,"status"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "outreach_recipients_campaign_id_fkey"
      columns: ["campaign_id"]
isOneToOne: false
      referencedRelation: "outreach_campaigns"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "outreach_recipients_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "customers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "outreach_recipients_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "v_account_summary"
      referencedColumns: ["customer_id"]
    },{
      foreignKeyName: "outreach_recipients_lead_id_fkey"
      columns: ["lead_id"]
isOneToOne: false
      referencedRelation: "leads"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "outreach_recipients_message_id_fkey"
      columns: ["message_id"]
isOneToOne: false
      referencedRelation: "messages"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "outreach_recipients_reactivated_lead_id_fkey"
      columns: ["reactivated_lead_id"]
isOneToOne: false
      referencedRelation: "leads"
      referencedColumns: ["id"]
    }
                  ]
                },"payments": {
                  Row: {
                    "amount": number,"captured_at": string | null,"created_at": string,"id": string,"invoice_id": string,"method": string | null,"provider": string,"provider_payment_id": string,"raw_payload": Json | null,"status": Database["public"]['Enums']["payment_status"]
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"captured_at"?: string | null,"created_at"?: string,"id"?: string,"invoice_id": string,"method"?: string | null,"provider"?: string,"provider_payment_id": string,"raw_payload"?: Json | null,"status": Database["public"]['Enums']["payment_status"]
                  }
                  Update: {
                    "amount"?: number,"captured_at"?: string | null,"created_at"?: string,"id"?: string,"invoice_id"?: string,"method"?: string | null,"provider"?: string,"provider_payment_id"?: string,"raw_payload"?: Json | null,"status"?: Database["public"]['Enums']["payment_status"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "payments_invoice_id_fkey"
      columns: ["invoice_id"]
isOneToOne: false
      referencedRelation: "invoices"
      referencedColumns: ["id"]
    }
                  ]
                },"pincodes": {
                  Row: {
                    "code": string,"district": string,"lat": number,"lng": number,"state": string
                  }
                  ComputedFields: never
                  Insert: {
                    "code": string,"district": string,"lat": number,"lng": number,"state": string
                  }
                  Update: {
                    "code"?: string,"district"?: string,"lat"?: number,"lng"?: number,"state"?: string
                  }
                  Relationships: [
                    
                  ]
                },"privacy_notices": {
                  Row: {
                    "body": string,"created_at": string,"effective_from": string,"id": string,"is_active": boolean,"language": string,"version": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body": string,"created_at"?: string,"effective_from": string,"id"?: string,"is_active"?: boolean,"language"?: string,"version": string
                  }
                  Update: {
                    "body"?: string,"created_at"?: string,"effective_from"?: string,"id"?: string,"is_active"?: boolean,"language"?: string,"version"?: string
                  }
                  Relationships: [
                    
                  ]
                },"product_categories": {
                  Row: {
                    "id": string,"is_active": boolean,"name": string,"parent_id": string | null,"slug": string,"sort_order": number
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"is_active"?: boolean,"name": string,"parent_id"?: string | null,"slug": string,"sort_order"?: number
                  }
                  Update: {
                    "id"?: string,"is_active"?: boolean,"name"?: string,"parent_id"?: string | null,"slug"?: string,"sort_order"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "product_categories_parent_id_fkey"
      columns: ["parent_id"]
isOneToOne: false
      referencedRelation: "product_categories"
      referencedColumns: ["id"]
    }
                  ]
                },"product_media": {
                  Row: {
                    "alt": string,"id": string,"kind": string,"path": string,"product_id": string,"sort_order": number
                  }
                  ComputedFields: never
                  Insert: {
                    "alt": string,"id"?: string,"kind"?: string,"path": string,"product_id": string,"sort_order"?: number
                  }
                  Update: {
                    "alt"?: string,"id"?: string,"kind"?: string,"path"?: string,"product_id"?: string,"sort_order"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "product_media_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"products": {
                  Row: {
                    "applications": string | null,"benefits": (string)[],"brand_id": string | null,"category_id": string | null,"created_at": string,"description": string | null,"finish_ids": (string)[],"fitting_type_id": string | null,"id": string,"is_published": boolean,"name": string,"restore_info": string | null,"sku": string,"slug": string,"sort_order": number,"specs": NonNullable<Json>,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "applications"?: string | null,"benefits"?: (string)[],"brand_id"?: string | null,"category_id"?: string | null,"created_at"?: string,"description"?: string | null,"finish_ids"?: (string)[],"fitting_type_id"?: string | null,"id"?: string,"is_published"?: boolean,"name": string,"restore_info"?: string | null,"sku": string,"slug": string,"sort_order"?: number,"specs"?: NonNullable<Json>,"updated_at"?: string
                  }
                  Update: {
                    "applications"?: string | null,"benefits"?: (string)[],"brand_id"?: string | null,"category_id"?: string | null,"created_at"?: string,"description"?: string | null,"finish_ids"?: (string)[],"fitting_type_id"?: string | null,"id"?: string,"is_published"?: boolean,"name"?: string,"restore_info"?: string | null,"sku"?: string,"slug"?: string,"sort_order"?: number,"specs"?: NonNullable<Json>,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "products_brand_id_fkey"
      columns: ["brand_id"]
isOneToOne: false
      referencedRelation: "brands"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "products_category_id_fkey"
      columns: ["category_id"]
isOneToOne: false
      referencedRelation: "product_categories"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "products_fitting_type_id_fkey"
      columns: ["fitting_type_id"]
isOneToOne: false
      referencedRelation: "fitting_types"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "avatar_url": string | null,"city_id": string | null,"created_at": string,"email": string | null,"full_name": string,"id": string,"is_active": boolean,"phone": string | null,"recording_consent_at": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "avatar_url"?: string | null,"city_id"?: string | null,"created_at"?: string,"email"?: string | null,"full_name": string,"id": string,"is_active"?: boolean,"phone"?: string | null,"recording_consent_at"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "avatar_url"?: string | null,"city_id"?: string | null,"created_at"?: string,"email"?: string | null,"full_name"?: string,"id"?: string,"is_active"?: boolean,"phone"?: string | null,"recording_consent_at"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "profiles_city_id_fkey"
      columns: ["city_id"]
isOneToOne: false
      referencedRelation: "cities"
      referencedColumns: ["id"]
    }
                  ]
                },"properties": {
                  Row: {
                    "address": string,"city_id": string | null,"created_at": string,"customer_id": string,"id": string,"lat": number | null,"lng": number | null,"name": string,"unit_label": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "address": string,"city_id"?: string | null,"created_at"?: string,"customer_id": string,"id"?: string,"lat"?: number | null,"lng"?: number | null,"name": string,"unit_label"?: string,"updated_at"?: string
                  }
                  Update: {
                    "address"?: string,"city_id"?: string | null,"created_at"?: string,"customer_id"?: string,"id"?: string,"lat"?: number | null,"lng"?: number | null,"name"?: string,"unit_label"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "properties_city_id_fkey"
      columns: ["city_id"]
isOneToOne: false
      referencedRelation: "cities"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "properties_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "customers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "properties_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "v_account_summary"
      referencedColumns: ["customer_id"]
    }
                  ]
                },"property_units": {
                  Row: {
                    "created_at": string,"floor": string | null,"id": string,"label": string,"notes": string | null,"property_id": string,"wing": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"floor"?: string | null,"id"?: string,"label": string,"notes"?: string | null,"property_id": string,"wing"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"floor"?: string | null,"id"?: string,"label"?: string,"notes"?: string | null,"property_id"?: string,"wing"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "property_units_property_id_fkey"
      columns: ["property_id"]
isOneToOne: false
      referencedRelation: "properties"
      referencedColumns: ["id"]
    }
                  ]
                },"quotation_lines": {
                  Row: {
                    "assessment_id": string | null,"cgst": number,"description": string,"finish_id": string | null,"fitting_id": string | null,"gst_rate": number,"hsn_sac": string | null,"id": string,"igst": number,"kind": string,"line_total": number,"market_price": number,"price_replace_eurobrass": number | null,"product_id": string | null,"qty": number,"quotation_id": string,"sgst": number,"sort_order": number,"taxable_value": number,"unit_label": string | null,"unit_price": number,"work_type_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "assessment_id"?: string | null,"cgst"?: number,"description": string,"finish_id"?: string | null,"fitting_id"?: string | null,"gst_rate": number,"hsn_sac"?: string | null,"id"?: string,"igst"?: number,"kind"?: string,"line_total": number,"market_price"?: number,"price_replace_eurobrass"?: number | null,"product_id"?: string | null,"qty"?: number,"quotation_id": string,"sgst"?: number,"sort_order"?: number,"taxable_value"?: number,"unit_label"?: string | null,"unit_price": number,"work_type_id"?: string | null
                  }
                  Update: {
                    "assessment_id"?: string | null,"cgst"?: number,"description"?: string,"finish_id"?: string | null,"fitting_id"?: string | null,"gst_rate"?: number,"hsn_sac"?: string | null,"id"?: string,"igst"?: number,"kind"?: string,"line_total"?: number,"market_price"?: number,"price_replace_eurobrass"?: number | null,"product_id"?: string | null,"qty"?: number,"quotation_id"?: string,"sgst"?: number,"sort_order"?: number,"taxable_value"?: number,"unit_label"?: string | null,"unit_price"?: number,"work_type_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "quotation_lines_assessment_id_fkey"
      columns: ["assessment_id"]
isOneToOne: false
      referencedRelation: "assessments"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "quotation_lines_finish_id_fkey"
      columns: ["finish_id"]
isOneToOne: false
      referencedRelation: "finishes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "quotation_lines_fitting_id_fkey"
      columns: ["fitting_id"]
isOneToOne: false
      referencedRelation: "fittings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "quotation_lines_fitting_id_fkey"
      columns: ["fitting_id"]
isOneToOne: false
      referencedRelation: "v_incomplete_fittings"
      referencedColumns: ["fitting_id"]
    },{
      foreignKeyName: "quotation_lines_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "quotation_lines_quotation_id_fkey"
      columns: ["quotation_id"]
isOneToOne: false
      referencedRelation: "quotations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "quotation_lines_work_type_id_fkey"
      columns: ["work_type_id"]
isOneToOne: false
      referencedRelation: "work_types"
      referencedColumns: ["id"]
    }
                  ]
                },"quotations": {
                  Row: {
                    "cgst": number,"created_at": string,"created_by": string | null,"customer_id": string,"discount_amount": number,"discount_pct": number,"id": string,"igst": number,"issued_at": string | null,"lead_id": string | null,"market_total": number,"offer_discount_pct": number | null,"offer_id": string | null,"other_package_total": number | null,"pdf_path": string | null,"pdf_sha256": string | null,"place_of_supply_state_code": string | null,"property_id": string,"quote_no": string,"rate_card_id": string,"referral_discount_pct": number | null,"referral_id": string | null,"service_package": string,"sgst": number,"status": Database["public"]['Enums']["quote_status"],"subtotal": number,"supersedes_id": string | null,"supplier_state_code": string | null,"survey_id": string,"taxable_value": number,"terms_text": string | null,"terms_version": string | null,"total": number,"updated_at": string,"valid_until": string | null,"version": number,"warranty_finish_days": number | null,"warranty_mechanical_days": number | null,"you_save": number
                  }
                  ComputedFields: never
                  Insert: {
                    "cgst"?: number,"created_at"?: string,"created_by"?: string | null,"customer_id": string,"discount_amount"?: number,"discount_pct"?: number,"id"?: string,"igst"?: number,"issued_at"?: string | null,"lead_id"?: string | null,"market_total"?: number,"offer_discount_pct"?: number | null,"offer_id"?: string | null,"other_package_total"?: number | null,"pdf_path"?: string | null,"pdf_sha256"?: string | null,"place_of_supply_state_code"?: string | null,"property_id": string,"quote_no": string,"rate_card_id": string,"referral_discount_pct"?: number | null,"referral_id"?: string | null,"service_package"?: string,"sgst"?: number,"status"?: Database["public"]['Enums']["quote_status"],"subtotal"?: number,"supersedes_id"?: string | null,"supplier_state_code"?: string | null,"survey_id": string,"taxable_value"?: number,"terms_text"?: string | null,"terms_version"?: string | null,"total"?: number,"updated_at"?: string,"valid_until"?: string | null,"version"?: number,"warranty_finish_days"?: number | null,"warranty_mechanical_days"?: number | null,"you_save"?: number
                  }
                  Update: {
                    "cgst"?: number,"created_at"?: string,"created_by"?: string | null,"customer_id"?: string,"discount_amount"?: number,"discount_pct"?: number,"id"?: string,"igst"?: number,"issued_at"?: string | null,"lead_id"?: string | null,"market_total"?: number,"offer_discount_pct"?: number | null,"offer_id"?: string | null,"other_package_total"?: number | null,"pdf_path"?: string | null,"pdf_sha256"?: string | null,"place_of_supply_state_code"?: string | null,"property_id"?: string,"quote_no"?: string,"rate_card_id"?: string,"referral_discount_pct"?: number | null,"referral_id"?: string | null,"service_package"?: string,"sgst"?: number,"status"?: Database["public"]['Enums']["quote_status"],"subtotal"?: number,"supersedes_id"?: string | null,"supplier_state_code"?: string | null,"survey_id"?: string,"taxable_value"?: number,"terms_text"?: string | null,"terms_version"?: string | null,"total"?: number,"updated_at"?: string,"valid_until"?: string | null,"version"?: number,"warranty_finish_days"?: number | null,"warranty_mechanical_days"?: number | null,"you_save"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "quotations_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "quotations_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "customers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "quotations_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "v_account_summary"
      referencedColumns: ["customer_id"]
    },{
      foreignKeyName: "quotations_lead_id_fkey"
      columns: ["lead_id"]
isOneToOne: false
      referencedRelation: "leads"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "quotations_offer_id_fkey"
      columns: ["offer_id"]
isOneToOne: false
      referencedRelation: "offers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "quotations_property_id_fkey"
      columns: ["property_id"]
isOneToOne: false
      referencedRelation: "properties"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "quotations_rate_card_id_fkey"
      columns: ["rate_card_id"]
isOneToOne: false
      referencedRelation: "rate_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "quotations_referral_id_fkey"
      columns: ["referral_id"]
isOneToOne: false
      referencedRelation: "referrals"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "quotations_supersedes_id_fkey"
      columns: ["supersedes_id"]
isOneToOne: false
      referencedRelation: "quotations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "quotations_survey_id_fkey"
      columns: ["survey_id"]
isOneToOne: false
      referencedRelation: "surveys"
      referencedColumns: ["id"]
    }
                  ]
                },"quote_approvals": {
                  Row: {
                    "approver_name": string,"approver_phone": string,"attempt_count": number,"created_at": string,"delivery_channel": Database["public"]['Enums']["msg_channel"],"dlt_template_id": string | null,"failed_attempts": number,"gateway_message_id": string | null,"geolocation": Json | null,"id": string,"ip_address": unknown,"otp_delivered_at": string | null,"otp_generated_at": string,"otp_hash": string,"otp_verified_at": string,"pdf_sha256": string,"quotation_id": string,"quotation_version": number,"terms_text": string,"user_agent": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "approver_name": string,"approver_phone": string,"attempt_count"?: number,"created_at"?: string,"delivery_channel": Database["public"]['Enums']["msg_channel"],"dlt_template_id"?: string | null,"failed_attempts"?: number,"gateway_message_id"?: string | null,"geolocation"?: Json | null,"id"?: string,"ip_address"?: unknown,"otp_delivered_at"?: string | null,"otp_generated_at": string,"otp_hash": string,"otp_verified_at": string,"pdf_sha256": string,"quotation_id": string,"quotation_version": number,"terms_text": string,"user_agent"?: string | null
                  }
                  Update: {
                    "approver_name"?: string,"approver_phone"?: string,"attempt_count"?: number,"created_at"?: string,"delivery_channel"?: Database["public"]['Enums']["msg_channel"],"dlt_template_id"?: string | null,"failed_attempts"?: number,"gateway_message_id"?: string | null,"geolocation"?: Json | null,"id"?: string,"ip_address"?: unknown,"otp_delivered_at"?: string | null,"otp_generated_at"?: string,"otp_hash"?: string,"otp_verified_at"?: string,"pdf_sha256"?: string,"quotation_id"?: string,"quotation_version"?: number,"terms_text"?: string,"user_agent"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "quote_approvals_quotation_id_fkey"
      columns: ["quotation_id"]
isOneToOne: false
      referencedRelation: "quotations"
      referencedColumns: ["id"]
    }
                  ]
                },"quote_otps": {
                  Row: {
                    "attempts": number,"channel": Database["public"]['Enums']["msg_channel"],"delivered_at": string | null,"dlt_template_id": string | null,"expires_at": string,"failed_attempts": number,"gateway_message_id": string | null,"generated_at": string,"id": string,"locked_at": string | null,"otp_hash": string,"phone": string,"quotation_id": string,"verified_at": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "attempts"?: number,"channel": Database["public"]['Enums']["msg_channel"],"delivered_at"?: string | null,"dlt_template_id"?: string | null,"expires_at": string,"failed_attempts"?: number,"gateway_message_id"?: string | null,"generated_at"?: string,"id"?: string,"locked_at"?: string | null,"otp_hash": string,"phone": string,"quotation_id": string,"verified_at"?: string | null
                  }
                  Update: {
                    "attempts"?: number,"channel"?: Database["public"]['Enums']["msg_channel"],"delivered_at"?: string | null,"dlt_template_id"?: string | null,"expires_at"?: string,"failed_attempts"?: number,"gateway_message_id"?: string | null,"generated_at"?: string,"id"?: string,"locked_at"?: string | null,"otp_hash"?: string,"phone"?: string,"quotation_id"?: string,"verified_at"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "quote_otps_quotation_id_fkey"
      columns: ["quotation_id"]
isOneToOne: false
      referencedRelation: "quotations"
      referencedColumns: ["id"]
    }
                  ]
                },"quote_package_requests": {
                  Row: {
                    "id": string,"package": string,"quotation_id": string,"requested_at": string,"requested_by": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"package": string,"quotation_id": string,"requested_at"?: string,"requested_by"?: string
                  }
                  Update: {
                    "id"?: string,"package"?: string,"quotation_id"?: string,"requested_at"?: string,"requested_by"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "quote_package_requests_quotation_id_fkey"
      columns: ["quotation_id"]
isOneToOne: true
      referencedRelation: "quotations"
      referencedColumns: ["id"]
    }
                  ]
                },"rate_card_items": {
                  Row: {
                    "finish_id": string | null,"fitting_type_id": string,"gst_rate": number,"hsn_sac": string | null,"id": string,"price": number,"rate_card_id": string,"work_type_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "finish_id"?: string | null,"fitting_type_id": string,"gst_rate"?: number,"hsn_sac"?: string | null,"id"?: string,"price": number,"rate_card_id": string,"work_type_id": string
                  }
                  Update: {
                    "finish_id"?: string | null,"fitting_type_id"?: string,"gst_rate"?: number,"hsn_sac"?: string | null,"id"?: string,"price"?: number,"rate_card_id"?: string,"work_type_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "rate_card_items_finish_id_fkey"
      columns: ["finish_id"]
isOneToOne: false
      referencedRelation: "finishes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "rate_card_items_fitting_type_id_fkey"
      columns: ["fitting_type_id"]
isOneToOne: false
      referencedRelation: "fitting_types"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "rate_card_items_rate_card_id_fkey"
      columns: ["rate_card_id"]
isOneToOne: false
      referencedRelation: "rate_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "rate_card_items_work_type_id_fkey"
      columns: ["work_type_id"]
isOneToOne: false
      referencedRelation: "work_types"
      referencedColumns: ["id"]
    }
                  ]
                },"rate_cards": {
                  Row: {
                    "activated_at": string | null,"created_at": string,"created_by": string | null,"effective_from": string,"id": string,"is_active": boolean,"notes": string | null,"version": number
                  }
                  ComputedFields: never
                  Insert: {
                    "activated_at"?: string | null,"created_at"?: string,"created_by"?: string | null,"effective_from": string,"id"?: string,"is_active"?: boolean,"notes"?: string | null,"version": number
                  }
                  Update: {
                    "activated_at"?: string | null,"created_at"?: string,"created_by"?: string | null,"effective_from"?: string,"id"?: string,"is_active"?: boolean,"notes"?: string | null,"version"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "rate_cards_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"referral_codes": {
                  Row: {
                    "code": string,"created_at": string,"customer_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "code": string,"created_at"?: string,"customer_id": string
                  }
                  Update: {
                    "code"?: string,"created_at"?: string,"customer_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "referral_codes_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: true
      referencedRelation: "customers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "referral_codes_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: true
      referencedRelation: "v_account_summary"
      referencedColumns: ["customer_id"]
    }
                  ]
                },"referrals": {
                  Row: {
                    "channel": string,"converted_at": string | null,"created_at": string,"created_by": string | null,"first_order_value": number | null,"first_quote_id": string | null,"id": string,"referred_customer_id": string | null,"referred_lead_id": string | null,"referrer_customer_id": string,"rejected_reason": string | null,"status": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "channel": string,"converted_at"?: string | null,"created_at"?: string,"created_by"?: string | null,"first_order_value"?: number | null,"first_quote_id"?: string | null,"id"?: string,"referred_customer_id"?: string | null,"referred_lead_id"?: string | null,"referrer_customer_id": string,"rejected_reason"?: string | null,"status"?: string,"updated_at"?: string
                  }
                  Update: {
                    "channel"?: string,"converted_at"?: string | null,"created_at"?: string,"created_by"?: string | null,"first_order_value"?: number | null,"first_quote_id"?: string | null,"id"?: string,"referred_customer_id"?: string | null,"referred_lead_id"?: string | null,"referrer_customer_id"?: string,"rejected_reason"?: string | null,"status"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "referrals_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "referrals_first_quote_id_fkey"
      columns: ["first_quote_id"]
isOneToOne: false
      referencedRelation: "quotations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "referrals_referred_customer_id_fkey"
      columns: ["referred_customer_id"]
isOneToOne: false
      referencedRelation: "customers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "referrals_referred_customer_id_fkey"
      columns: ["referred_customer_id"]
isOneToOne: false
      referencedRelation: "v_account_summary"
      referencedColumns: ["customer_id"]
    },{
      foreignKeyName: "referrals_referred_lead_id_fkey"
      columns: ["referred_lead_id"]
isOneToOne: false
      referencedRelation: "leads"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "referrals_referrer_customer_id_fkey"
      columns: ["referrer_customer_id"]
isOneToOne: false
      referencedRelation: "customers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "referrals_referrer_customer_id_fkey"
      columns: ["referrer_customer_id"]
isOneToOne: false
      referencedRelation: "v_account_summary"
      referencedColumns: ["customer_id"]
    }
                  ]
                },"reward_redemptions": {
                  Row: {
                    "amount": number | null,"id": string,"invoice_id": string | null,"note": string | null,"payment_id": string | null,"quotation_id": string | null,"redeemed_at": string,"redeemed_by": string | null,"reward_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount"?: number | null,"id"?: string,"invoice_id"?: string | null,"note"?: string | null,"payment_id"?: string | null,"quotation_id"?: string | null,"redeemed_at"?: string,"redeemed_by"?: string | null,"reward_id": string
                  }
                  Update: {
                    "amount"?: number | null,"id"?: string,"invoice_id"?: string | null,"note"?: string | null,"payment_id"?: string | null,"quotation_id"?: string | null,"redeemed_at"?: string,"redeemed_by"?: string | null,"reward_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "reward_redemptions_invoice_id_fkey"
      columns: ["invoice_id"]
isOneToOne: false
      referencedRelation: "invoices"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "reward_redemptions_payment_id_fkey"
      columns: ["payment_id"]
isOneToOne: false
      referencedRelation: "payments"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "reward_redemptions_quotation_id_fkey"
      columns: ["quotation_id"]
isOneToOne: false
      referencedRelation: "quotations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "reward_redemptions_redeemed_by_fkey"
      columns: ["redeemed_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "reward_redemptions_reward_id_fkey"
      columns: ["reward_id"]
isOneToOne: true
      referencedRelation: "rewards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "reward_redemptions_reward_id_fkey"
      columns: ["reward_id"]
isOneToOne: true
      referencedRelation: "v_rewards"
      referencedColumns: ["id"]
    }
                  ]
                },"rewards": {
                  Row: {
                    "amount": number | null,"customer_id": string,"description": string,"expires_at": string,"id": string,"issued_at": string,"kind": string,"milestone": number | null,"referral_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "amount"?: number | null,"customer_id": string,"description": string,"expires_at": string,"id"?: string,"issued_at"?: string,"kind": string,"milestone"?: number | null,"referral_id"?: string | null
                  }
                  Update: {
                    "amount"?: number | null,"customer_id"?: string,"description"?: string,"expires_at"?: string,"id"?: string,"issued_at"?: string,"kind"?: string,"milestone"?: number | null,"referral_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "rewards_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "customers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "rewards_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "v_account_summary"
      referencedColumns: ["customer_id"]
    },{
      foreignKeyName: "rewards_referral_id_fkey"
      columns: ["referral_id"]
isOneToOne: false
      referencedRelation: "referrals"
      referencedColumns: ["id"]
    }
                  ]
                },"role_permissions": {
                  Row: {
                    "id": string,"permission": string,"role": Database["public"]['Enums']["app_role"]
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"permission": string,"role": Database["public"]['Enums']["app_role"]
                  }
                  Update: {
                    "id"?: string,"permission"?: string,"role"?: Database["public"]['Enums']["app_role"]
                  }
                  Relationships: [
                    
                  ]
                },"scoring_rules": {
                  Row: {
                    "factor": string,"id": string,"is_active": boolean,"label": string,"operator": string,"points": number,"sort_order": number,"updated_at": string,"value": NonNullable<Json>
                  }
                  ComputedFields: never
                  Insert: {
                    "factor": string,"id"?: string,"is_active"?: boolean,"label": string,"operator": string,"points": number,"sort_order"?: number,"updated_at"?: string,"value"?: NonNullable<Json>
                  }
                  Update: {
                    "factor"?: string,"id"?: string,"is_active"?: boolean,"label"?: string,"operator"?: string,"points"?: number,"sort_order"?: number,"updated_at"?: string,"value"?: NonNullable<Json>
                  }
                  Relationships: [
                    
                  ]
                },"segments": {
                  Row: {
                    "code": string,"id": string,"is_active": boolean,"is_b2c": boolean,"name": string,"sort_order": number
                  }
                  ComputedFields: never
                  Insert: {
                    "code": string,"id"?: string,"is_active"?: boolean,"is_b2c"?: boolean,"name": string,"sort_order"?: number
                  }
                  Update: {
                    "code"?: string,"id"?: string,"is_active"?: boolean,"is_b2c"?: boolean,"name"?: string,"sort_order"?: number
                  }
                  Relationships: [
                    
                  ]
                },"service_areas": {
                  Row: {
                    "id": string,"is_active": boolean,"lat": number,"lng": number,"name": string,"near_km": number
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"is_active"?: boolean,"lat": number,"lng": number,"name": string,"near_km": number
                  }
                  Update: {
                    "id"?: string,"is_active"?: boolean,"lat"?: number,"lng"?: number,"name"?: string,"near_km"?: number
                  }
                  Relationships: [
                    
                  ]
                },"service_requests": {
                  Row: {
                    "ack_due_at": string,"acknowledged_at": string | null,"assigned_to": string | null,"body": string | null,"created_at": string,"customer_id": string,"id": string,"job_unit_id": string | null,"property_id": string | null,"raised_by": string | null,"request_no": string,"resolution_note": string | null,"resolve_due_at": string,"resolved_at": string | null,"status": string,"subject": string,"updated_at": string,"warranty_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "ack_due_at": string,"acknowledged_at"?: string | null,"assigned_to"?: string | null,"body"?: string | null,"created_at"?: string,"customer_id": string,"id"?: string,"job_unit_id"?: string | null,"property_id"?: string | null,"raised_by"?: string | null,"request_no": string,"resolution_note"?: string | null,"resolve_due_at": string,"resolved_at"?: string | null,"status"?: string,"subject": string,"updated_at"?: string,"warranty_id"?: string | null
                  }
                  Update: {
                    "ack_due_at"?: string,"acknowledged_at"?: string | null,"assigned_to"?: string | null,"body"?: string | null,"created_at"?: string,"customer_id"?: string,"id"?: string,"job_unit_id"?: string | null,"property_id"?: string | null,"raised_by"?: string | null,"request_no"?: string,"resolution_note"?: string | null,"resolve_due_at"?: string,"resolved_at"?: string | null,"status"?: string,"subject"?: string,"updated_at"?: string,"warranty_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "service_requests_assigned_to_fkey"
      columns: ["assigned_to"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "service_requests_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "customers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "service_requests_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "v_account_summary"
      referencedColumns: ["customer_id"]
    },{
      foreignKeyName: "service_requests_job_unit_id_fkey"
      columns: ["job_unit_id"]
isOneToOne: false
      referencedRelation: "job_units"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "service_requests_job_unit_id_fkey"
      columns: ["job_unit_id"]
isOneToOne: false
      referencedRelation: "v_delayed_units"
      referencedColumns: ["job_unit_id"]
    },{
      foreignKeyName: "service_requests_property_id_fkey"
      columns: ["property_id"]
isOneToOne: false
      referencedRelation: "properties"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "service_requests_warranty_id_fkey"
      columns: ["warranty_id"]
isOneToOne: false
      referencedRelation: "warranties"
      referencedColumns: ["id"]
    }
                  ]
                },"settings": {
                  Row: {
                    "description": string | null,"key": string,"updated_at": string,"updated_by": string | null,"value": NonNullable<Json>
                  }
                  ComputedFields: never
                  Insert: {
                    "description"?: string | null,"key": string,"updated_at"?: string,"updated_by"?: string | null,"value": NonNullable<Json>
                  }
                  Update: {
                    "description"?: string | null,"key"?: string,"updated_at"?: string,"updated_by"?: string | null,"value"?: NonNullable<Json>
                  }
                  Relationships: [
                    {
      foreignKeyName: "settings_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"stock_alerts": {
                  Row: {
                    "id": string,"item_id": string,"min_level": number,"notified_at": string | null,"quantity": number,"raised_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"item_id": string,"min_level": number,"notified_at"?: string | null,"quantity": number,"raised_at"?: string
                  }
                  Update: {
                    "id"?: string,"item_id"?: string,"min_level"?: number,"notified_at"?: string | null,"quantity"?: number,"raised_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "stock_alerts_item_id_fkey"
      columns: ["item_id"]
isOneToOne: false
      referencedRelation: "stock_items"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "stock_alerts_item_id_fkey"
      columns: ["item_id"]
isOneToOne: false
      referencedRelation: "v_low_stock"
      referencedColumns: ["id"]
    }
                  ]
                },"stock_items": {
                  Row: {
                    "below_min_since": string | null,"category": string | null,"created_at": string,"id": string,"is_active": boolean,"last_alert_at": string | null,"min_level": number,"name": string,"product_id": string | null,"quantity": number,"sku": string,"uom": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "below_min_since"?: string | null,"category"?: string | null,"created_at"?: string,"id"?: string,"is_active"?: boolean,"last_alert_at"?: string | null,"min_level"?: number,"name": string,"product_id"?: string | null,"quantity"?: number,"sku": string,"uom"?: string,"updated_at"?: string
                  }
                  Update: {
                    "below_min_since"?: string | null,"category"?: string | null,"created_at"?: string,"id"?: string,"is_active"?: boolean,"last_alert_at"?: string | null,"min_level"?: number,"name"?: string,"product_id"?: string | null,"quantity"?: number,"sku"?: string,"uom"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "stock_items_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"stock_movements": {
                  Row: {
                    "actor_id": string,"id": string,"item_id": string,"job_id": string | null,"occurred_at": string,"quantity": number,"reason": string | null,"type": Database["public"]['Enums']["stock_move_type"]
                  }
                  ComputedFields: never
                  Insert: {
                    "actor_id": string,"id"?: string,"item_id": string,"job_id"?: string | null,"occurred_at"?: string,"quantity": number,"reason"?: string | null,"type": Database["public"]['Enums']["stock_move_type"]
                  }
                  Update: {
                    "actor_id"?: string,"id"?: string,"item_id"?: string,"job_id"?: string | null,"occurred_at"?: string,"quantity"?: number,"reason"?: string | null,"type"?: Database["public"]['Enums']["stock_move_type"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "stock_movements_item_id_fkey"
      columns: ["item_id"]
isOneToOne: false
      referencedRelation: "stock_items"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "stock_movements_item_id_fkey"
      columns: ["item_id"]
isOneToOne: false
      referencedRelation: "v_low_stock"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "stock_movements_job_id_fkey"
      columns: ["job_id"]
isOneToOne: false
      referencedRelation: "jobs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "stock_movements_job_id_fkey"
      columns: ["job_id"]
isOneToOne: false
      referencedRelation: "v_invoices_due"
      referencedColumns: ["job_id"]
    }
                  ]
                },"storage_deletions": {
                  Row: {
                    "bucket": string,"deleted_at": string | null,"entity_id": string | null,"entity_type": string | null,"id": string,"path": string,"queued_at": string,"reason": string
                  }
                  ComputedFields: never
                  Insert: {
                    "bucket": string,"deleted_at"?: string | null,"entity_id"?: string | null,"entity_type"?: string | null,"id"?: string,"path": string,"queued_at"?: string,"reason": string
                  }
                  Update: {
                    "bucket"?: string,"deleted_at"?: string | null,"entity_id"?: string | null,"entity_type"?: string | null,"id"?: string,"path"?: string,"queued_at"?: string,"reason"?: string
                  }
                  Relationships: [
                    
                  ]
                },"survey_checkins": {
                  Row: {
                    "accuracy_m": number | null,"checked_in_at": string,"device_id": string | null,"distance_m": number | null,"flag_reason": string | null,"flagged": boolean,"geofence_ok": boolean | null,"id": string,"idem_key": string,"is_mocked": boolean,"lat": number,"lng": number,"received_at": string,"survey_id": string,"surveyor_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "accuracy_m"?: number | null,"checked_in_at": string,"device_id"?: string | null,"distance_m"?: number | null,"flag_reason"?: string | null,"flagged"?: boolean,"geofence_ok"?: boolean | null,"id"?: string,"idem_key": string,"is_mocked"?: boolean,"lat": number,"lng": number,"received_at"?: string,"survey_id": string,"surveyor_id": string
                  }
                  Update: {
                    "accuracy_m"?: number | null,"checked_in_at"?: string,"device_id"?: string | null,"distance_m"?: number | null,"flag_reason"?: string | null,"flagged"?: boolean,"geofence_ok"?: boolean | null,"id"?: string,"idem_key"?: string,"is_mocked"?: boolean,"lat"?: number,"lng"?: number,"received_at"?: string,"survey_id"?: string,"surveyor_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "survey_checkins_survey_id_fkey"
      columns: ["survey_id"]
isOneToOne: false
      referencedRelation: "surveys"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "survey_checkins_surveyor_id_fkey"
      columns: ["surveyor_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"surveys": {
                  Row: {
                    "approval_at": string | null,"approval_by": string | null,"approval_note": string | null,"approval_status": string | null,"booked_by": string | null,"cancel_reason": string | null,"created_at": string,"id": string,"info_request": string | null,"lead_id": string | null,"mode": string,"property_id": string,"review_due_at": string | null,"review_status": string | null,"reviewer_id": string | null,"scheduled_at": string,"sla_alerted_at": string | null,"slot_end_at": string,"status": Database["public"]['Enums']["survey_status"],"submitted_at": string | null,"surveyor_id": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "approval_at"?: string | null,"approval_by"?: string | null,"approval_note"?: string | null,"approval_status"?: string | null,"booked_by"?: string | null,"cancel_reason"?: string | null,"created_at"?: string,"id"?: string,"info_request"?: string | null,"lead_id"?: string | null,"mode"?: string,"property_id": string,"review_due_at"?: string | null,"review_status"?: string | null,"reviewer_id"?: string | null,"scheduled_at": string,"sla_alerted_at"?: string | null,"slot_end_at": string,"status"?: Database["public"]['Enums']["survey_status"],"submitted_at"?: string | null,"surveyor_id"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "approval_at"?: string | null,"approval_by"?: string | null,"approval_note"?: string | null,"approval_status"?: string | null,"booked_by"?: string | null,"cancel_reason"?: string | null,"created_at"?: string,"id"?: string,"info_request"?: string | null,"lead_id"?: string | null,"mode"?: string,"property_id"?: string,"review_due_at"?: string | null,"review_status"?: string | null,"reviewer_id"?: string | null,"scheduled_at"?: string,"sla_alerted_at"?: string | null,"slot_end_at"?: string,"status"?: Database["public"]['Enums']["survey_status"],"submitted_at"?: string | null,"surveyor_id"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "surveys_approval_by_fkey"
      columns: ["approval_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "surveys_booked_by_fkey"
      columns: ["booked_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "surveys_lead_id_fkey"
      columns: ["lead_id"]
isOneToOne: false
      referencedRelation: "leads"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "surveys_property_id_fkey"
      columns: ["property_id"]
isOneToOne: false
      referencedRelation: "properties"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "surveys_reviewer_id_fkey"
      columns: ["reviewer_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "surveys_surveyor_id_fkey"
      columns: ["surveyor_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"team_notifications": {
                  Row: {
                    "body": string | null,"created_at": string,"dedup_key": string | null,"entity_id": string | null,"entity_type": string | null,"id": string,"read_at": string | null,"rule_code": string,"title": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body"?: string | null,"created_at"?: string,"dedup_key"?: string | null,"entity_id"?: string | null,"entity_type"?: string | null,"id"?: string,"read_at"?: string | null,"rule_code": string,"title": string,"user_id": string
                  }
                  Update: {
                    "body"?: string | null,"created_at"?: string,"dedup_key"?: string | null,"entity_id"?: string | null,"entity_type"?: string | null,"id"?: string,"read_at"?: string | null,"rule_code"?: string,"title"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"unit_blocks": {
                  Row: {
                    "blocked_from": string,"blocked_to": string | null,"created_by": string | null,"id": string,"job_unit_id": string,"note": string | null,"reason": string
                  }
                  ComputedFields: never
                  Insert: {
                    "blocked_from"?: string,"blocked_to"?: string | null,"created_by"?: string | null,"id"?: string,"job_unit_id": string,"note"?: string | null,"reason": string
                  }
                  Update: {
                    "blocked_from"?: string,"blocked_to"?: string | null,"created_by"?: string | null,"id"?: string,"job_unit_id"?: string,"note"?: string | null,"reason"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "unit_blocks_job_unit_id_fkey"
      columns: ["job_unit_id"]
isOneToOne: false
      referencedRelation: "job_units"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "unit_blocks_job_unit_id_fkey"
      columns: ["job_unit_id"]
isOneToOne: false
      referencedRelation: "v_delayed_units"
      referencedColumns: ["job_unit_id"]
    }
                  ]
                },"user_roles": {
                  Row: {
                    "id": string,"role": Database["public"]['Enums']["app_role"],"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"role": Database["public"]['Enums']["app_role"],"user_id": string
                  }
                  Update: {
                    "id"?: string,"role"?: Database["public"]['Enums']["app_role"],"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"warranties": {
                  Row: {
                    "card_no": string,"created_at": string,"fitting_id": string,"id": string,"job_id": string,"job_unit_id": string,"kind": string,"terms_text": string,"valid_from": string,"valid_until": string
                  }
                  ComputedFields: never
                  Insert: {
                    "card_no": string,"created_at"?: string,"fitting_id": string,"id"?: string,"job_id": string,"job_unit_id": string,"kind": string,"terms_text": string,"valid_from": string,"valid_until": string
                  }
                  Update: {
                    "card_no"?: string,"created_at"?: string,"fitting_id"?: string,"id"?: string,"job_id"?: string,"job_unit_id"?: string,"kind"?: string,"terms_text"?: string,"valid_from"?: string,"valid_until"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "warranties_fitting_id_fkey"
      columns: ["fitting_id"]
isOneToOne: false
      referencedRelation: "fittings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "warranties_fitting_id_fkey"
      columns: ["fitting_id"]
isOneToOne: false
      referencedRelation: "v_incomplete_fittings"
      referencedColumns: ["fitting_id"]
    },{
      foreignKeyName: "warranties_job_id_fkey"
      columns: ["job_id"]
isOneToOne: false
      referencedRelation: "jobs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "warranties_job_id_fkey"
      columns: ["job_id"]
isOneToOne: false
      referencedRelation: "v_invoices_due"
      referencedColumns: ["job_id"]
    },{
      foreignKeyName: "warranties_job_unit_id_fkey"
      columns: ["job_unit_id"]
isOneToOne: false
      referencedRelation: "job_units"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "warranties_job_unit_id_fkey"
      columns: ["job_unit_id"]
isOneToOne: false
      referencedRelation: "v_delayed_units"
      referencedColumns: ["job_unit_id"]
    }
                  ]
                },"webhook_events": {
                  Row: {
                    "event_type": string | null,"external_id": string,"id": string,"last_error": string | null,"payload": NonNullable<Json>,"processed_at": string | null,"received_at": string,"retry_count": number,"signature_ok": boolean,"source": Database["public"]['Enums']["webhook_source"],"status": Database["public"]['Enums']["webhook_status"]
                  }
                  ComputedFields: never
                  Insert: {
                    "event_type"?: string | null,"external_id": string,"id"?: string,"last_error"?: string | null,"payload": NonNullable<Json>,"processed_at"?: string | null,"received_at"?: string,"retry_count"?: number,"signature_ok": boolean,"source": Database["public"]['Enums']["webhook_source"],"status"?: Database["public"]['Enums']["webhook_status"]
                  }
                  Update: {
                    "event_type"?: string | null,"external_id"?: string,"id"?: string,"last_error"?: string | null,"payload"?: NonNullable<Json>,"processed_at"?: string | null,"received_at"?: string,"retry_count"?: number,"signature_ok"?: boolean,"source"?: Database["public"]['Enums']["webhook_source"],"status"?: Database["public"]['Enums']["webhook_status"]
                  }
                  Relationships: [
                    
                  ]
                },"whatsapp_conversations": {
                  Row: {
                    "created_at": string,"ctwa_clid": string | null,"customer_id": string | null,"id": string,"last_message_at": string | null,"lead_id": string | null,"profile_name": string | null,"referral_source_id": string | null,"referral_source_type": string | null,"wa_id": string,"window_expires_at": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"ctwa_clid"?: string | null,"customer_id"?: string | null,"id"?: string,"last_message_at"?: string | null,"lead_id"?: string | null,"profile_name"?: string | null,"referral_source_id"?: string | null,"referral_source_type"?: string | null,"wa_id": string,"window_expires_at"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"ctwa_clid"?: string | null,"customer_id"?: string | null,"id"?: string,"last_message_at"?: string | null,"lead_id"?: string | null,"profile_name"?: string | null,"referral_source_id"?: string | null,"referral_source_type"?: string | null,"wa_id"?: string,"window_expires_at"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "whatsapp_conversations_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "customers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "whatsapp_conversations_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "v_account_summary"
      referencedColumns: ["customer_id"]
    },{
      foreignKeyName: "whatsapp_conversations_lead_id_fkey"
      columns: ["lead_id"]
isOneToOne: false
      referencedRelation: "leads"
      referencedColumns: ["id"]
    }
                  ]
                },"whatsapp_messages": {
                  Row: {
                    "body": string | null,"conversation_id": string,"direction": string,"id": string,"kind": string,"media": Json | null,"occurred_at": string,"sent_by": string | null,"status": string | null,"template_code": string | null,"wamid": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "body"?: string | null,"conversation_id": string,"direction": string,"id"?: string,"kind"?: string,"media"?: Json | null,"occurred_at"?: string,"sent_by"?: string | null,"status"?: string | null,"template_code"?: string | null,"wamid"?: string | null
                  }
                  Update: {
                    "body"?: string | null,"conversation_id"?: string,"direction"?: string,"id"?: string,"kind"?: string,"media"?: Json | null,"occurred_at"?: string,"sent_by"?: string | null,"status"?: string | null,"template_code"?: string | null,"wamid"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "whatsapp_messages_conversation_id_fkey"
      columns: ["conversation_id"]
isOneToOne: false
      referencedRelation: "whatsapp_conversations"
      referencedColumns: ["id"]
    }
                  ]
                },"work_types": {
                  Row: {
                    "code": string,"id": string,"is_active": boolean,"name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "code": string,"id"?: string,"is_active"?: boolean,"name": string
                  }
                  Update: {
                    "code"?: string,"id"?: string,"is_active"?: boolean,"name"?: string
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            "v_account_summary": {
                  Row: {
                    "approved_value": number,"assessments_done": number | null,"customer_id": string,"discount_total": number,"first_enquiry_at": string | null,"first_source": string | null,"fittings_ordered": number | null,"jobs_done": number | null,"jobs_total": number | null,"last_work_on": string | null,"lifetime_billed": number,"lifetime_paid": number,"open_proposal_value": number,"open_service_requests": number | null,"rooms_restored": number | null
                  }
                  ComputedFields: never
                  Insert: {
                           "approved_value"?: never,"assessments_done"?: never,"customer_id"?: string | null,"discount_total"?: never,"first_enquiry_at"?: never,"first_source"?: never,"fittings_ordered"?: never,"jobs_done"?: never,"jobs_total"?: never,"last_work_on"?: never,"lifetime_billed"?: never,"lifetime_paid"?: never,"open_proposal_value"?: never,"open_service_requests"?: never,"rooms_restored"?: never
                         }
                        Update: {
                           "approved_value"?: never,"assessments_done"?: never,"customer_id"?: string | null,"discount_total"?: never,"first_enquiry_at"?: never,"first_source"?: never,"fittings_ordered"?: never,"jobs_done"?: never,"jobs_total"?: never,"last_work_on"?: never,"lifetime_billed"?: never,"lifetime_paid"?: never,"open_proposal_value"?: never,"open_service_requests"?: never,"rooms_restored"?: never
                         }
                        Relationships: [
                    
                  ]
                },"v_account_timeline": {
                  Row: {
                    "actor_id": string | null,"customer_id": string | null,"detail": string | null,"entity_id": string | null,"entity_type": string | null,"kind": string | null,"lead_id": string | null,"occurred_at": string | null,"title": string | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_delayed_units": {
                  Row: {
                    "effective_downtime_hours": number | null,"job_id": string,"job_unit_id": string,"planned_downtime_hours": number | null
                  }
                  ComputedFields: never
                  Insert: {
                           "effective_downtime_hours"?: never,"job_id"?: string | null,"job_unit_id"?: string | null,"planned_downtime_hours"?: number | null
                         }
                        Update: {
                           "effective_downtime_hours"?: never,"job_id"?: string | null,"job_unit_id"?: string | null,"planned_downtime_hours"?: number | null
                         }
                        Relationships: [
                    {
      foreignKeyName: "job_units_job_id_fkey"
      columns: ["job_id"]
isOneToOne: false
      referencedRelation: "jobs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "job_units_job_id_fkey"
      columns: ["job_id"]
isOneToOne: false
      referencedRelation: "v_invoices_due"
      referencedColumns: ["job_id"]
    }
                  ]
                },"v_incomplete_fittings": {
                  Row: {
                    "fitting_id": string,"slots_filled": number,"survey_id": string
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "fittings_survey_id_fkey"
      columns: ["survey_id"]
isOneToOne: false
      referencedRelation: "surveys"
      referencedColumns: ["id"]
    }
                  ]
                },"v_invoices_due": {
                  Row: {
                    "customer_id": string,"days_since_supply": number | null,"job_id": string,"job_no": string,"supply_date": string | null
                  }
                  ComputedFields: never
                  Insert: {
                           "customer_id"?: string | null,"days_since_supply"?: never,"job_id"?: string | null,"job_no"?: string | null,"supply_date"?: string | null
                         }
                        Update: {
                           "customer_id"?: string | null,"days_since_supply"?: never,"job_id"?: string | null,"job_no"?: string | null,"supply_date"?: string | null
                         }
                        Relationships: [
                    {
      foreignKeyName: "jobs_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "customers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "jobs_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "v_account_summary"
      referencedColumns: ["customer_id"]
    }
                  ]
                },"v_low_stock": {
                  Row: {
                    "below_min_since": string | null,"category": string | null,"id": string,"min_level": number,"name": string,"quantity": number,"sku": string,"uom": string
                  }
                  ComputedFields: never
                  Insert: {
                           "below_min_since"?: string | null,"category"?: string | null,"id"?: string | null,"min_level"?: number | null,"name"?: string | null,"quantity"?: number | null,"sku"?: string | null,"uom"?: string | null
                         }
                        Update: {
                           "below_min_since"?: string | null,"category"?: string | null,"id"?: string | null,"min_level"?: number | null,"name"?: string | null,"quantity"?: number | null,"sku"?: string | null,"uom"?: string | null
                         }
                        Relationships: [
                    
                  ]
                },"v_marketing_photos": {
                  Row: {
                    "customer_id": string,"fitting_id": string,"id": string,"slot": string,"storage_path": string
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "fitting_photos_fitting_id_fkey"
      columns: ["fitting_id"]
isOneToOne: false
      referencedRelation: "fittings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "fitting_photos_fitting_id_fkey"
      columns: ["fitting_id"]
isOneToOne: false
      referencedRelation: "v_incomplete_fittings"
      referencedColumns: ["fitting_id"]
    },{
      foreignKeyName: "properties_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "customers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "properties_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "v_account_summary"
      referencedColumns: ["customer_id"]
    }
                  ]
                },"v_rewards": {
                  Row: {
                    "amount": number | null,"customer_id": string,"description": string,"expires_at": string,"id": string,"invoice_id": string | null,"issued_at": string,"kind": string,"milestone": number | null,"quotation_id": string | null,"redeemed_at": string | null,"referral_id": string | null,"status": string | null
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "reward_redemptions_invoice_id_fkey"
      columns: ["invoice_id"]
isOneToOne: false
      referencedRelation: "invoices"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "reward_redemptions_quotation_id_fkey"
      columns: ["quotation_id"]
isOneToOne: false
      referencedRelation: "quotations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "rewards_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "customers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "rewards_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "v_account_summary"
      referencedColumns: ["customer_id"]
    },{
      foreignKeyName: "rewards_referral_id_fkey"
      columns: ["referral_id"]
isOneToOne: false
      referencedRelation: "referrals"
      referencedColumns: ["id"]
    }
                  ]
                },"v_service_requests_overdue": {
                  Row: {
                    "ack_due_at": string,"ack_overdue": boolean | null,"customer_id": string,"id": string,"request_no": string,"resolve_due_at": string,"resolve_overdue": boolean | null,"status": string
                  }
                  ComputedFields: never
                  Insert: {
                           "ack_due_at"?: string | null,"ack_overdue"?: never,"customer_id"?: string | null,"id"?: string | null,"request_no"?: string | null,"resolve_due_at"?: string | null,"resolve_overdue"?: never,"status"?: string | null
                         }
                        Update: {
                           "ack_due_at"?: string | null,"ack_overdue"?: never,"customer_id"?: string | null,"id"?: string | null,"request_no"?: string | null,"resolve_due_at"?: string | null,"resolve_overdue"?: never,"status"?: string | null
                         }
                        Relationships: [
                    {
      foreignKeyName: "service_requests_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "customers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "service_requests_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "v_account_summary"
      referencedColumns: ["customer_id"]
    }
                  ]
                }
          }
          Functions: {
            "_decide_assessment":
{ Args: { "p_lead": string }; Returns: undefined
                           },
"_lead_won_value":
{ Args: { "p_lead": string }; Returns: number
                           },
"_my_open_self_survey":
{ Args: { "p_survey": string }; Returns: {
              "approval_at": string | null,
"approval_by": string | null,
"approval_note": string | null,
"approval_status": string | null,
"booked_by": string | null,
"cancel_reason": string | null,
"created_at": string,
"id": string,
"info_request": string | null,
"lead_id": string | null,
"mode": string,
"property_id": string,
"review_due_at": string | null,
"review_status": string | null,
"reviewer_id": string | null,
"scheduled_at": string,
"sla_alerted_at": string | null,
"slot_end_at": string,
"status": Database["public"]['Enums']["survey_status"],
"submitted_at": string | null,
"surveyor_id": string | null,
"updated_at": string
            }
                          SetofOptions: {
        from: "*"
        to: "surveys"
        isOneToOne: true
        isSetofReturn: false
      } },
"_record_referral":
{ Args: { "p_actor": string,"p_channel": string,"p_customer": string,"p_lead": string,"p_referrer": string }; Returns: string
                           },
"_report_guard":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"_score_lead":
{ Args: { "p_actor"?: string,"p_force"?: boolean,"p_lead": string }; Returns: Json
                           },
"_start_cadence":
{ Args: { "p_lead": string }; Returns: number
                           },
"activate_rate_card":
{ Args: { "p_id": string }; Returns: undefined
                           },
"allocate_document_no":
{ Args: { "p_code": string,"p_date": string }; Returns: Json
                           },
"answer_buyback":
{ Args: { "p_accept": boolean,"p_expected_total": number,"p_id": string,"p_note"?: string }; Returns: undefined
                           },
"apply_offer":
{ Args: { "p_code": string,"p_quote": string }; Returns: Json
                           },
"area_service_overview":
{ Args: Record<PropertyKey, never>; Returns: {
              "active_contractors": number,"city_id": string,"full_service_enabled": boolean,"name": string,"won_customers": number
            }[]
                           },
"assign_lead":
{ Args: { "p_city_id": string }; Returns: string
                           },
"assign_self_assessment_reviewer":
{ Args: { "p_reviewer": string,"p_survey": string }; Returns: undefined
                           },
"authorise_partner":
{ Args: { "p_contractor": string,"p_since": string,"p_user"?: string }; Returns: undefined
                           },
"authorize":
{ Args: { "requested": string }; Returns: boolean
                           },
"available_surveyors":
{ Args: { "p_property_id": string,"p_start": string }; Returns: {
              "full_name": string,"same_city": boolean,"surveyor_id": string,"surveys_that_day": number
            }[]
                           },
"block_unit":
{ Args: { "p_note"?: string,"p_reason": string,"p_unit": string }; Returns: undefined
                           },
"book_survey":
{ Args: { "p": Json }; Returns: Json
                           },
"buyback_to_collect":
{ Args: { "p_job": string }; Returns: {
              "description": string,"qty": number,"unit_label": string
            }[]
                           },
"buyback_total":
{ Args: { "p_id": string }; Returns: number
                           },
"can_edit_quote":
{ Args: { "p_quote": string }; Returns: boolean
                           },
"can_run_job":
{ Args: { "p_job": string }; Returns: boolean
                           },
"can_work_account":
{ Args: { "p_customer": string }; Returns: boolean
                           },
"cancel_assignment":
{ Args: { "p_id": string,"p_reason": string }; Returns: undefined
                           },
"cancel_buyback":
{ Args: { "p_id": string,"p_reason": string }; Returns: undefined
                           },
"cancel_invoice":
{ Args: { "p_invoice": string,"p_reason": string }; Returns: string
                           },
"check_integration_health":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"close_demo":
{ Args: { "p_demo": string,"p_note": string,"p_outcome": string }; Returns: undefined
                           },
"collect_buyback":
{ Args: { "p_id": string,"p_items": Json,"p_on": string,"p_stock_item"?: string }; Returns: undefined
                           },
"complete_assignment":
{ Args: { "p_at"?: string,"p_id": string }; Returns: undefined
                           },
"create_dsr_request":
{ Args: { "p_customer": string,"p_details": string,"p_phone": string,"p_type": Database["public"]['Enums']["dsr_type"] }; Returns: string
                           },
"create_invoice_from_job":
{ Args: { "p_job": string }; Returns: string
                           },
"create_quote_from_survey":
{ Args: { "p_survey": string }; Returns: string
                           },
"create_quote_version":
{ Args: { "p_quote": string }; Returns: string
                           },
"current_role_is":
{ Args: { "target": Database["public"]['Enums']["app_role"] }; Returns: boolean
                           },
"custom_access_token_hook":
{ Args: { "event": Json }; Returns: Json
                           },
"customer_contact":
{ Args: { "p_customer": string }; Returns: Record<string, unknown>
                           },
"deactivate_contact":
{ Args: { "p_contact": string }; Returns: undefined
                           },
"decide_demo":
{ Args: { "p_approve": boolean,"p_demo": string,"p_note"?: string }; Returns: undefined
                           },
"decide_discount":
{ Args: { "p_approval": string,"p_approve": boolean,"p_note"?: string }; Returns: undefined
                           },
"decide_survey":
{ Args: { "p_approve": boolean,"p_note"?: string,"p_survey": string }; Returns: undefined
                           },
"delete_blog_post":
{ Args: { "p_id": string }; Returns: undefined
                           },
"distance_m":
{ Args: { "lat1": number,"lat2": number,"lng1": number,"lng2": number }; Returns: number
                           },
"end_partner":
{ Args: { "p_contractor": string }; Returns: undefined
                           },
"enqueue_capi":
{ Args: { "p_event": string,"p_lead": string,"p_value"?: number }; Returns: undefined
                           },
"enqueue_meta_reconcile":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"ensure_prospect":
{ Args: { "p_lead_id": string,"p_property": Json }; Returns: Json
                           },
"erasure_blockers":
{ Args: { "p_customer": string }; Returns: Json
                           },
"evaluate_score":
{ Args: { "p": Json }; Returns: Json
                           },
"expire_quotes":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"fill_quote_lines":
{ Args: { "p_quote": string }; Returns: undefined
                           },
"freeze_quote_for_issue":
{ Args: { "p_quote": string }; Returns: Json
                           },
"full_service_city_ids":
{ Args: Record<PropertyKey, never>; Returns: (string)[]
                           },
"full_service_gap":
{ Args: { "p_quote": string }; Returns: string
                           },
"full_service_open":
{ Args: { "p_city": string }; Returns: boolean
                           },
"fy_start_of":
{ Args: { "p_date": string }; Returns: string
                           },
"has_consent":
{ Args: { "p_customer": string,"p_phone": string,"p_purpose": Database["public"]['Enums']["consent_purpose"] }; Returns: boolean
                           },
"import_products":
{ Args: { "p": Json }; Returns: Json
                           },
"ingest_lead":
{ Args: { "p_lead": Json }; Returns: Json
                           },
"ingest_lead_with_consent":
{ Args: { "p_consent": Json,"p_lead": Json }; Returns: Json
                           },
"inr":
{ Args: { "p": number }; Returns: string
                           },
"install_schedules":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"interest":
{ Args: { "l": Omit<Database["public"]['Tables']["leads"]['Row'], Database["public"]['Tables']["leads"]['ComputedFields']> }; Returns: string
                           },
"invite_contact":
{ Args: { "p_admin"?: boolean,"p_customer": string,"p_name": string,"p_phone": string,"p_role"?: string }; Returns: string
                           },
"is_account_admin":
{ Args: { "p_customer": string }; Returns: boolean
                           },
"is_full_service_job":
{ Args: { "p_job": string }; Returns: boolean
                           },
"is_my_survey_lead":
{ Args: { "p_lead_id": string }; Returns: boolean
                           },
"is_staff":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"is_system_caller":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"issue_invoice":
{ Args: { "p_invoice": string }; Returns: string
                           },
"job_contractor_visits":
{ Args: { "p_job": string }; Returns: {
              "cancel_reason": string,"contractor": string,"done_at": string,"id": string,"kind": string,"note": string,"phone": string,"planned_date": string,"status": string,"unit_ids": (string)[]
            }[]
                           },
"job_installation_margin":
{ Args: { "p_job": string }; Returns: {
              "agreed": number,"charged": number,"margin": number,"paid": number
            }[]
                           },
"job_visit_needs":
{ Args: { "p_job": string }; Returns: {
              "job_unit_id": string,"plan_dismantle": boolean,"plan_install": boolean,"waiting_for": string
            }[]
                           },
"launch_campaign":
{ Args: { "p_campaign": string }; Returns: Json
                           },
"launch_due_campaigns":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"link_to_pilot":
{ Args: { "p_job": string,"p_pilot": string }; Returns: undefined
                           },
"locate":
{ Args: { "p_city": string,"p_pincode": string }; Returns: Json
                           },
"log_call":
{ Args: { "p_call": Json }; Returns: string
                           },
"mark_quote_sent":
{ Args: { "p_pdf_path": string,"p_pdf_sha256": string,"p_quote": string }; Returns: undefined
                           },
"market_price":
{ Args: { "p_finish": string,"p_fitting_type": string,"p_rate_card": string }; Returns: number
                           },
"move_unit_stage":
{ Args: { "p_note"?: string,"p_reason"?: string,"p_to": Database["public"]['Enums']["job_stage"],"p_unit": string }; Returns: undefined
                           },
"my_customer_ids":
{ Args: Record<PropertyKey, never>; Returns: (string)[]
                           },
"my_demos":
{ Args: Record<PropertyKey, never>; Returns: {
              "customer_rating": number,"demo_no": string,"fittings": number,"id": string,"job_id": string,"property_name": string,"scheduled_for": string,"status": string,"type_name": string
            }[]
                           },
"my_referrals":
{ Args: Record<PropertyKey, never>; Returns: {
              "business": string,"converted_at": string,"created_at": string,"credit": number,"id": string,"status": string
            }[]
                           },
"my_rewards":
{ Args: Record<PropertyKey, never>; Returns: {
              "amount": number,"description": string,"expires_at": string,"id": string,"issued_at": string,"kind": string,"redeemed_at": string,"status": string
            }[]
                           },
"my_self_assessment_offers":
{ Args: Record<PropertyKey, never>; Returns: {
              "customer_name": string,"lead_id": string,"mode": string
            }[]
                           },
"new_rate_card_version":
{ Args: { "p_effective_from": string,"p_from"?: string,"p_notes"?: string }; Returns: string
                           },
"next_send_time":
{ Args: { "p_at": string }; Returns: string
                           },
"notify_customer":
{ Args: { "p_customer": string,"p_dedup": string,"p_entity_id": string,"p_entity_type": string,"p_lead": string,"p_rule": string,"p_to": string,"p_variables": Json }; Returns: string
                           },
"notify_team":
{ Args: { "p_body": string,"p_dedup": string,"p_entity_id": string,"p_entity_type": string,"p_rule": string,"p_title": string,"p_user"?: string }; Returns: number
                           },
"override_assessment":
{ Args: { "p_demo_offer": string,"p_lead": string,"p_mode": string,"p_reason": string }; Returns: undefined
                           },
"override_lead_tier":
{ Args: { "p_lead": string,"p_reason": string,"p_tier": string }; Returns: Json
                           },
"partner_overview":
{ Args: Record<PropertyKey, never>; Returns: {
              "contractor_id": string,"due": number,"earned": number,"fittings_done": number,"surveys_done": number,"visits_done": number
            }[]
                           },
"partner_surveyor_ids":
{ Args: { "p_city": string }; Returns: (string)[]
                           },
"portal_url":
{ Args: { "p_path": string }; Returns: string
                           },
"preview_audience":
{ Args: { "p": Json,"p_channel": Database["public"]['Enums']["msg_channel"] }; Returns: Json
                           },
"progress_service_request":
{ Args: { "p_id": string,"p_note"?: string,"p_to": string }; Returns: undefined
                           },
"propose_demo":
{ Args: { "p": Json }; Returns: string
                           },
"purge_expired_recordings":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"quote_full_service_gap":
{ Args: { "p_quote": string }; Returns: string
                           },
"quote_other_total":
{ Args: { "p_quote": string }; Returns: number
                           },
"raise_service_request":
{ Args: { "p": Json }; Returns: Json
                           },
"rate_card_price":
{ Args: { "p_finish": string,"p_fitting_type": string,"p_rate_card": string,"p_work_type_code": string }; Returns: number
                           },
"rate_my_demo":
{ Args: { "p_comment": string,"p_demo": string,"p_rating": number }; Returns: undefined
                           },
"recompute_quote":
{ Args: { "p_quote": string }; Returns: undefined
                           },
"record_consent":
{ Args: { "p": Json }; Returns: number
                           },
"record_demo_outcome":
{ Args: { "p": Json,"p_demo": string }; Returns: undefined
                           },
"record_handover":
{ Args: { "p": Json }; Returns: string
                           },
"record_otp_delivery":
{ Args: { "p_dlt_template_id"?: string,"p_gateway_message_id": string,"p_otp": string }; Returns: undefined
                           },
"record_payment":
{ Args: { "p": Json }; Returns: Json
                           },
"record_referral":
{ Args: { "p_customer"?: string,"p_lead"?: string,"p_referrer": string }; Returns: string
                           },
"record_stock_movement":
{ Args: { "p": Json }; Returns: number
                           },
"record_webhook":
{ Args: { "p_event_type": string,"p_external_id": string,"p_payload": Json,"p_signature_ok": boolean,"p_source": Database["public"]['Enums']["webhook_source"] }; Returns: Json
                           },
"redeem_reward":
{ Args: { "p_invoice": string,"p_note"?: string,"p_quotation": string,"p_reward": string }; Returns: string
                           },
"referral_code_for":
{ Args: { "p_customer": string }; Returns: string
                           },
"referral_programme_terms":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"referral_setting":
{ Args: { "p_key": string }; Returns: number
                           },
"register_business":
{ Args: { "p": Json,"p_consent": Json }; Returns: Json
                           },
"reject_referral":
{ Args: { "p_reason": string,"p_referral": string }; Returns: undefined
                           },
"report_accounts":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"report_assessments":
{ Args: { "p_since": string }; Returns: Json
                           },
"report_campaigns":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"report_demos":
{ Args: { "p_since": string }; Returns: Json
                           },
"report_people":
{ Args: { "p_since": string }; Returns: Json
                           },
"report_products":
{ Args: { "p_since": string }; Returns: Json
                           },
"report_referrals":
{ Args: { "p_since": string }; Returns: Json
                           },
"report_tiers":
{ Args: { "p_since": string }; Returns: Json
                           },
"request_other_package":
{ Args: { "p_quote": string }; Returns: string
                           },
"request_quote_otp":
{ Args: { "p_channel": Database["public"]['Enums']["msg_channel"],"p_phone": string,"p_quote": string }; Returns: Json
                           },
"request_self_assessment_info":
{ Args: { "p_request": string,"p_survey": string }; Returns: undefined
                           },
"rescore_open_leads":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"resolve_audience":
{ Args: { "p": Json,"p_channel": Database["public"]['Enums']["msg_channel"] }; Returns: {
              "address": string,"customer_id": string,"eligible": boolean,"lead_id": string,"name": string,"skip_reason": string
            }[]
                           },
"rollup_job":
{ Args: { "p_job": string }; Returns: undefined
                           },
"save_assignment":
{ Args: { "p": Json }; Returns: string
                           },
"save_blog_post":
{ Args: { "p": Json }; Returns: string
                           },
"save_buyback":
{ Args: { "p": Json }; Returns: string
                           },
"save_contractor":
{ Args: { "p": Json }; Returns: string
                           },
"save_payout":
{ Args: { "p_agreed": number,"p_id": string,"p_paid_on"?: string,"p_reference"?: string }; Returns: undefined
                           },
"schedule_demo":
{ Args: { "p_date": string,"p_demo": string }; Returns: string
                           },
"score_lead":
{ Args: { "p_lead": string }; Returns: Json
                           },
"self_assessment_add_photo":
{ Args: { "p_bytes": number,"p_fitting": string,"p_height": number,"p_path": string,"p_sha256": string,"p_slot": string,"p_width": number }; Returns: string
                           },
"self_assessment_photo_path":
{ Args: { "p_fitting": string,"p_slot": string }; Returns: string
                           },
"self_assessment_remove_fitting":
{ Args: { "p_fitting": string }; Returns: undefined
                           },
"self_assessment_save_fitting":
{ Args: { "p": Json,"p_fitting"?: string,"p_survey": string }; Returns: string
                           },
"self_assessment_turnaround_hours":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"set_invoice_pdf":
{ Args: { "p_invoice": string,"p_path": string,"p_sha256": string }; Returns: undefined
                           },
"set_photo_marketing_use":
{ Args: { "p_photo": string,"p_use": boolean }; Returns: undefined
                           },
"set_quote_discount":
{ Args: { "p_pct": number,"p_quote": string,"p_reason"?: string }; Returns: Database["public"]['Enums']["quote_status"]
                           },
"set_quote_package":
{ Args: { "p_package": string,"p_quote": string }; Returns: undefined
                           },
"settle_buyback":
{ Args: { "p_id": string,"p_on": string,"p_reference": string }; Returns: undefined
                           },
"staff_can_see_customer":
{ Args: { "p_customer_id": string }; Returns: boolean
                           },
"stage_words":
{ Args: { "p": Database["public"]['Enums']["job_stage"] }; Returns: string
                           } |
{ Args: { "p": Database["public"]['Enums']["job_stage"],"p_package": string }; Returns: string
                           },
"start_self_assessment":
{ Args: { "p_lead": string,"p_mode"?: string }; Returns: string
                           },
"submit_self_assessment":
{ Args: { "p_survey": string }; Returns: undefined
                           },
"submit_survey":
{ Args: { "p_survey_id": string }; Returns: undefined
                           },
"survey_approval_required":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"sweep_job_delays":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"sweep_self_assessment_sla":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"sweep_sla":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"sync_installation_lines":
{ Args: { "p_quote": string }; Returns: undefined
                           },
"unblock_unit":
{ Args: { "p_unit": string }; Returns: undefined
                           },
"unit_effective_downtime_hours":
{ Args: { "p_unit": string }; Returns: number
                           },
"unit_noun":
{ Args: { "p_customer": string }; Returns: string
                           },
"unit_visit_done":
{ Args: { "p_kind": string,"p_unit": string }; Returns: boolean
                           },
"update_account_requirements":
{ Args: { "p": Json,"p_customer": string }; Returns: undefined
                           },
"upsert_assessment":
{ Args: { "p": Json }; Returns: string
                           },
"verify_quote_otp":
{ Args: { "p"?: Json,"p_code": string,"p_otp": string }; Returns: Json
                           },
"webhook_failed":
{ Args: { "p_error": string,"p_id": string }; Returns: Database["public"]['Enums']["webhook_status"]
                           },
"webhook_processed":
{ Args: { "p_id": string }; Returns: undefined
                           },
"withdraw_consent":
{ Args: { "p_customer": string,"p_phone": string,"p_purpose": Database["public"]['Enums']["consent_purpose"] }; Returns: number
                           }
          }
          Enums: {
            "app_role": "super_admin"|"cc_exec"|"surveyor"|"customer","consent_purpose": "service"|"marketing"|"call_recording"|"photo_marketing","dsr_status": "received"|"in_progress"|"completed"|"rejected","dsr_type": "access"|"correction"|"erasure"|"nomination"|"withdraw_consent","invoice_status": "draft"|"issued"|"part_paid"|"paid"|"cancelled","job_stage": "dates_confirmed"|"removal_pickup"|"at_eurobrass"|"quality_check"|"refit_test"|"handover"|"warranty_active","job_status": "planned"|"in_progress"|"completed"|"cancelled","lead_status": "new"|"contacted"|"survey_booked"|"surveyed"|"quoted"|"won"|"lost","msg_category": "utility"|"marketing"|"authentication"|"service","msg_channel": "whatsapp"|"sms"|"email"|"in_app"|"push","msg_status": "queued"|"sent"|"delivered"|"read"|"failed","payment_status": "created"|"captured"|"failed"|"refunded","quote_status": "draft"|"pending_approval"|"sent"|"approved"|"rejected"|"expired"|"superseded","stock_move_type": "in"|"out"|"consumed"|"adjusted","survey_status": "scheduled"|"checked_in"|"in_progress"|"submitted"|"cancelled","treatment": "restore_finish"|"repair_function"|"replace_eurobrass"|"no_action","unit_status": "scheduled"|"in_progress"|"blocked"|"back_in_service","webhook_source": "meta_leadgen"|"whatsapp"|"google_ads"|"razorpay","webhook_status": "pending"|"processing"|"done"|"failed"|"dead"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            "app_role": ["super_admin", "cc_exec", "surveyor", "customer"],"consent_purpose": ["service", "marketing", "call_recording", "photo_marketing"],"dsr_status": ["received", "in_progress", "completed", "rejected"],"dsr_type": ["access", "correction", "erasure", "nomination", "withdraw_consent"],"invoice_status": ["draft", "issued", "part_paid", "paid", "cancelled"],"job_stage": ["dates_confirmed", "removal_pickup", "at_eurobrass", "quality_check", "refit_test", "handover", "warranty_active"],"job_status": ["planned", "in_progress", "completed", "cancelled"],"lead_status": ["new", "contacted", "survey_booked", "surveyed", "quoted", "won", "lost"],"msg_category": ["utility", "marketing", "authentication", "service"],"msg_channel": ["whatsapp", "sms", "email", "in_app", "push"],"msg_status": ["queued", "sent", "delivered", "read", "failed"],"payment_status": ["created", "captured", "failed", "refunded"],"quote_status": ["draft", "pending_approval", "sent", "approved", "rejected", "expired", "superseded"],"stock_move_type": ["in", "out", "consumed", "adjusted"],"survey_status": ["scheduled", "checked_in", "in_progress", "submitted", "cancelled"],"treatment": ["restore_finish", "repair_function", "replace_eurobrass", "no_action"],"unit_status": ["scheduled", "in_progress", "blocked", "back_in_service"],"webhook_source": ["meta_leadgen", "whatsapp", "google_ads", "razorpay"],"webhook_status": ["pending", "processing", "done", "failed", "dead"]
          }
        }
} as const
