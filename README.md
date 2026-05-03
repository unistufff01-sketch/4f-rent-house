# 4F Rent House - 4F Kiraya Ghar

**Mera apna karayedar management system** - Private property management for Muhammad Ali's rental properties.

## Features (Khaas Baatein)

- ✅ **Roman Urdu UI** - Saara interface Roman Urdu mein
- ✅ **Rent Management** - Manual photo proof aur cash payments
- ✅ **Rent Increment** - Agreement ke baad automatic % increase
- ✅ **Security Deposit Tracking** - Deposit, deductions, refund status
- ✅ **Late Fee Calculation** - 5 tareekh ke baad automatic late fee
- ✅ **Digital Agreement Signing** - WhatsApp OTP se sign
- ✅ **Maintenance Tickets** - Tenant issues, vendor assignment
- ✅ **PDF Receipts** - Roman Urdu receipts
- ✅ **CSV Export** - Monthly aur yearly reports
- ✅ **AI Damage Detection** - Move-out photos comparison
- ✅ **Personalized Branding** - Sirf aap ki property ke liye

## Tech Stack

- **Frontend**: React 19 + Vite + TypeScript + Tailwind CSS 4
- **Database**: Supabase PostgreSQL (Free Tier - 500MB)
- **Storage**: Supabase Storage (Free Tier - 1GB)
- **WhatsApp OTP**: Green API (Free Tier)
- **Hosting**: Vercel (Free)

## Deployment Guide (Vercel pe kaise lagayein)

### Step 1: Supabase Setup

1. [Supabase](https://supabase.com) pe jayein aur naya project banayein
2. SQL Editor mein jayein aur neeche di gayi SQL run karein
3. Project Settings → API se URL aur Anon Key copy karein

### Step 2: Environment Variables

Project root mein `.env` file banayein:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
VITE_GREEN_API_INSTANCE=your-instance-id
VITE_GREEN_API_TOKEN=your-token
```

### Step 3: GitHub pe Push

```bash
git init
git add .
git commit -m "4F Rent House initial commit"
git branch -M main
git remote add origin https://github.com/yourusername/4f-rent-house.git
git push -u origin main
```

### Step 4: Vercel Deploy

1. [Vercel](https://vercel.com) pe jayein
2. "Add New Project" → GitHub repo select karein
3. Environment variables add karein (same as .env)
4. Deploy karein

### Step 5: Database Migrations

Supabase SQL Editor mein yeh SQL run karein:

```sql
-- Properties Table
CREATE TABLE IF NOT EXISTS properties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL,
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  base_rent DECIMAL NOT NULL,
  currency TEXT DEFAULT 'PKR',
  logo_url TEXT,
  primary_color TEXT DEFAULT '#1d4ed8',
  payment_mode TEXT DEFAULT 'both',
  auto_increment BOOLEAN DEFAULT true,
  rent_increment_percentage INTEGER DEFAULT 10,
  ai_damage BOOLEAN DEFAULT false,
  legal_notice BOOLEAN DEFAULT false,
  vendor_marketplace BOOLEAN DEFAULT false,
  whatsapp_bot BOOLEAN DEFAULT false,
  owner_jazzcash TEXT,
  owner_easypaisa TEXT,
  owner_bank_details TEXT,
  late_fee_fixed DECIMAL DEFAULT 500,
  late_fee_percentage DECIMAL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Users Table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT,
  phone TEXT,
  whatsapp_number TEXT,
  cnic TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL,
  full_name TEXT NOT NULL,
  hashed_pin TEXT NOT NULL,
  property_id UUID REFERENCES properties(id),
  security_deposit DECIMAL DEFAULT 0,
  agreement_start_date DATE,
  agreement_end_date DATE,
  rent_increment_override INTEGER,
  current_rent DECIMAL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Payments Table
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES users(id),
  property_id UUID REFERENCES properties(id),
  amount DECIMAL NOT NULL,
  month TEXT NOT NULL,
  due_date DATE NOT NULL,
  paid_date DATE,
  status TEXT DEFAULT 'pending',
  payment_method TEXT DEFAULT 'manual_photo',
  proof_photo_url TEXT,
  approved_by UUID REFERENCES users(id),
  approved_at TIMESTAMP WITH TIME ZONE,
  receipt_pdf_url TEXT,
  late_fee DECIMAL DEFAULT 0,
  total_paid DECIMAL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Handover Table
CREATE TABLE IF NOT EXISTS handover (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID REFERENCES properties(id),
  tenant_id UUID REFERENCES users(id),
  photo_urls TEXT[],
  items_condition JSONB,
  signed_agreement_url TEXT,
  is_signed BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tickets Table
CREATE TABLE IF NOT EXISTS tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES users(id),
  property_id UUID REFERENCES properties(id),
  category TEXT NOT NULL,
  urgency TEXT DEFAULT 'medium',
  description TEXT,
  photo_before TEXT[],
  photo_after TEXT[],
  assigned_vendor_id UUID REFERENCES users(id),
  status TEXT DEFAULT 'open',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Expenses Table
CREATE TABLE IF NOT EXISTS expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID REFERENCES properties(id),
  category TEXT NOT NULL,
  amount DECIMAL NOT NULL,
  description TEXT,
  date DATE NOT NULL,
  receipt_url TEXT,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  title TEXT NOT NULL,
  message TEXT,
  is_read BOOLEAN DEFAULT false,
  sent_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create Indexes for Performance
CREATE INDEX idx_payments_tenant ON payments(tenant_id);
CREATE INDEX idx_payments_property ON payments(property_id);
CREATE INDEX idx_payments_month ON payments(month);
CREATE INDEX idx_users_property ON users(property_id);
CREATE INDEX idx_users_role ON users(role);
```

## Default Login Credentials (Testing ke liye)

**Owner (Malik):**
- CNIC: `61101-1111111-1`
- PIN: `1234`

**Manager:**
- CNIC: `61101-2222222-2`
- PIN: `1234`

**Tenant (Karayedar):**
- CNIC: `61101-3333333-3`
- PIN: `1234`

## Usage Guide (Istemal ka tareeqa)

### Owner (Malik)
1. Login karein apne CNIC aur PIN se
2. Properties dekhein ya nayi property add karein
3. Managers add karein
4. CSV reports download karein

### Manager
1. Login karein
2. Naye karayedar add karein (CNIC, photos, inventory)
3. Rent payments approve/reject karein
4. Maintenance tickets manage karein

### Tenant (Karayedar)
1. Login karein
2. Agreement sign karein (WhatsApp OTP se)
3. Rent bhejein (screenshot upload)
4. Issues raise karein

## WhatsApp OTP Setup (Green API)

1. [Green API](https://green-api.com) pe account banayein
2. Free instance create karein
3. Instance ID aur Token `.env` mein add karein
4. Agreement signing pe OTP automatically bheja jayega

## CSV Export Format

Monthly CSV columns:
```
Tenant Name, CNIC, Property Name, Rent Amount, Month, Due Date, Paid Date, Payment Method, Late Fee, Total Paid, Status
```

## Support

Agar koi masla ho to developer se rabta karein.

---

**© 2026 4F Rent House - Muhammad Ali ki Private Property**
