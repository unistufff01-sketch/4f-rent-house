export type UserRole = 'owner' | 'manager' | 'tenant' | 'vendor';

export interface Property {
  id: string;
  owner_id: string;
  name: string; // Roman Urdu
  address: string;
  base_rent: number;
  currency: string;
  logo_url?: string;
  primary_color: string;
  payment_mode: 'cash' | 'manual_photo' | 'both';
  auto_increment: boolean;
  rent_increment_percentage: number; // e.g., 10 for 10%
  ai_damage: boolean;
  legal_notice: boolean;
  vendor_marketplace: boolean;
  whatsapp_bot: boolean;
  owner_jazzcash?: string;
  owner_easypaisa?: string;
  owner_bank_details?: string;
  late_fee_fixed?: number; // Fixed late fee amount
  late_fee_percentage?: number; // Or percentage based
  owner_display_name?: string; // e.g., "Ifthikhar Uddin Farooqui"
  rules_and_protocols?: string; // Custom rules for tenants
  created_at: string;
}

export interface User {
  id: string;
  email?: string;
  phone?: string;
  whatsapp_number?: string; // For WhatsApp OTP
  cnic: string;
  role: UserRole;
  full_name: string;
  hashed_pin: string;
  property_id?: string; // assigned property
  security_deposit?: number; // Security deposit amount
  agreement_start_date?: string; // YYYY-MM-DD
  agreement_end_date?: string; // YYYY-MM-DD
  rent_increment_override?: number; // Override property default
  current_rent?: number; // Current rent (may differ from base_rent after increments)
}

export interface Payment {
  id: string;
  tenant_id: string;
  property_id: string;
  amount: number;
  month: string; // YYYY-MM
  due_date: string; // YYYY-MM-DD
  paid_date?: string; // YYYY-MM-DD
  status: 'pending' | 'approved' | 'rejected';
  payment_method: 'cash' | 'manual_photo';
  proof_photo_url?: string;
  approved_by?: string;
  approved_at?: string;
  receipt_pdf_url?: string;
  late_fee?: number; // Late fee applied
  total_paid?: number; // amount + late_fee
}

export interface Expense {
  id: string;
  property_id: string;
  category: string; // 'maintenance', 'utility', 'repair', 'other'
  amount: number;
  description: string;
  date: string; // YYYY-MM-DD
  receipt_url?: string;
  created_by: string;
  created_at: string;
}

export interface Handover {
  id: string;
  property_id: string;
  tenant_id: string;
  photo_urls: string[];
  items_condition: Record<string, 'theek' | 'kharab'>;
  signed_agreement_url?: string;
  is_signed: boolean;
  created_at: string;
}

export interface Ticket {
  id: string;
  tenant_id: string;
  property_id: string;
  category: string;
  urgency: 'high' | 'medium' | 'low';
  description: string;
  photo_before: string[];
  photo_after: string[];
  assigned_vendor_id?: string;
  status: 'open' | 'assigned' | 'resolved' | 'closed';
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  is_read: boolean;
  sent_at: string;
}
