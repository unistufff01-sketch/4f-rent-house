import { Property, User, Payment, Handover, Ticket, Notification } from './types';

// Minimal seed data - Owner Muhammad Ali with his properties
const initialProperties: Property[] = [
  {
    id: 'prop-1',
    owner_id: 'owner-1',
    name: 'Ali Heights G-11',
    address: 'G-11 Markaz, Islamabad',
    base_rent: 45000,
    currency: 'PKR',
    primary_color: '#1d4ed8',
    payment_mode: 'both',
    auto_increment: true,
    rent_increment_percentage: 10, // 10% increase after agreement
    ai_damage: true,
    legal_notice: true,
    vendor_marketplace: false,
    whatsapp_bot: true,
    owner_jazzcash: '03001234567',
    owner_easypaisa: '03459876543',
    owner_bank_details: 'HBL A/C 1234-5678-9101',
    late_fee_fixed: 500,
    late_fee_percentage: 0,
    owner_display_name: 'Ifthikhar Uddin Farooqui',
    rules_and_protocols: '5 tareekh se pehle rent lazmi jama karein.',
    created_at: new Date('2025-01-01').toISOString(),
  },
  {
    id: 'prop-2',
    owner_id: 'owner-1',
    name: 'Fatima Apartments Clifton',
    address: 'Clifton Block 5, Karachi',
    base_rent: 75000,
    currency: 'PKR',
    primary_color: '#15803d',
    payment_mode: 'manual_photo',
    auto_increment: true,
    rent_increment_percentage: 15, // 15% increase
    ai_damage: false,
    legal_notice: false,
    vendor_marketplace: false,
    whatsapp_bot: false,
    owner_jazzcash: '03011112222',
    owner_easypaisa: '03214445555',
    owner_bank_details: 'Standard Chartered A/C 4555-6666-7777',
    late_fee_fixed: 1000,
    late_fee_percentage: 0,
    owner_display_name: 'Ifthikhar Uddin Farooqui',
    rules_and_protocols: 'Shor o gul se gurez karein.',
    created_at: new Date('2025-02-15').toISOString(),
  },
];

const initialUsers: User[] = [
  {
    id: 'owner-1',
    email: 'ali.owner@rentease.pk',
    phone: '03001234567',
    cnic: '61101-1111111-1',
    role: 'owner',
    full_name: 'Muhammad Ali',
    hashed_pin: '1234',
  },
  {
    id: 'manager-1',
    email: 'sajid.manager@rentease.pk',
    phone: '03451112222',
    cnic: '61101-2222222-2',
    role: 'manager',
    full_name: 'Sajid Mehmood',
    hashed_pin: '1234',
    property_id: 'prop-1',
  },
  {
    id: 'tenant-1',
    email: 'bilal.tenant@gmail.com',
    phone: '03121112222',
    cnic: '61101-3333333-3',
    role: 'tenant',
    full_name: 'Bilal Khan',
    hashed_pin: '1234',
    property_id: 'prop-1',
  },
  {
    id: 'vendor-1',
    email: 'kamran.plumber@gmail.com',
    phone: '03334445555',
    cnic: '61101-4444444-4',
    role: 'vendor',
    full_name: 'Kamran Mistri',
    hashed_pin: '1234',
    property_id: 'prop-1',
  },
];

const initialPayments: Payment[] = [
  {
    id: 'pay-1',
    tenant_id: 'tenant-1',
    property_id: 'prop-1',
    amount: 45000,
    month: '2026-02',
    due_date: '2026-02-05',
    paid_date: '2026-02-02',
    status: 'approved',
    payment_method: 'manual_photo',
    proof_photo_url: 'https://images.unsplash.com/photo-1554224155-6726b3fc858f?auto=format&fit=crop&w=400&q=80',
    approved_by: 'manager-1',
    approved_at: new Date('2026-02-02').toISOString(),
    late_fee: 0,
    total_paid: 45000,
  },
  {
    id: 'pay-2',
    tenant_id: 'tenant-1',
    property_id: 'prop-1',
    amount: 45000,
    month: '2026-03',
    due_date: '2026-03-05',
    status: 'pending',
    payment_method: 'manual_photo',
    proof_photo_url: 'https://images.unsplash.com/photo-1554224155-6726b3fc858f?auto=format&fit=crop&w=400&q=80',
    late_fee: 0,
    total_paid: 0,
  },
];

const initialHandover: Handover[] = [
  {
    id: 'hand-1',
    property_id: 'prop-1',
    tenant_id: 'tenant-1',
    photo_urls: [
      'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=400&q=80',
    ],
    items_condition: {
      'pankha': 'theek',
      'geyser': 'theek',
      'bijli': 'theek',
      'deewarein': 'theek',
    },
    is_signed: true,
    created_at: new Date('2025-01-10').toISOString(),
  },
];

const initialTickets: Ticket[] = [
  {
    id: 'tick-1',
    tenant_id: 'tenant-1',
    property_id: 'prop-1',
    category: 'Bijli ka kaam (Electrical)',
    urgency: 'high',
    description: 'Bahar ka meter baar baar trip kar raha hai.',
    photo_before: [
      'https://images.unsplash.com/photo-1558227691-41ea78d1f631?auto=format&fit=crop&w=400&q=80',
    ],
    photo_after: [],
    assigned_vendor_id: undefined,
    status: 'open',
    created_at: new Date('2026-03-01').toISOString(),
  },
];

const initialNotifications: Notification[] = [
  {
    id: 'notif-1',
    user_id: 'tenant-1',
    title: 'Naya Rent Bhejo!',
    message: 'Maaf kijiye ga lekin March ka rent abhi tak nahi aaya. Meherbani karke jald az jald screenshot bhejain.',
    is_read: false,
    sent_at: new Date('2026-03-01').toISOString(),
  },
];

class DB {
  properties: Property[] = [];
  users: User[] = [];
  payments: Payment[] = [];
  handover: Handover[] = [];
  tickets: Ticket[] = [];
  notifications: Notification[] = [];

  constructor() {
    this.load();
  }

  private load() {
    try {
      const storedProps = localStorage.getItem('rentease_properties');
      const storedUsers = localStorage.getItem('rentease_users');
      const storedPayments = localStorage.getItem('rentease_payments');
      const storedHandover = localStorage.getItem('rentease_handover');
      const storedTickets = localStorage.getItem('rentease_tickets');
      const storedNotifs = localStorage.getItem('rentease_notifications');

      this.properties = storedProps ? JSON.parse(storedProps) : initialProperties;
      this.users = storedUsers ? JSON.parse(storedUsers) : initialUsers;
      this.payments = storedPayments ? JSON.parse(storedPayments) : initialPayments;
      this.handover = storedHandover ? JSON.parse(storedHandover) : initialHandover;
      this.tickets = storedTickets ? JSON.parse(storedTickets) : initialTickets;
      this.notifications = storedNotifs ? JSON.parse(storedNotifs) : initialNotifications;

      // Persist defaults if empty
      if (!storedProps) this.saveAll();
    } catch (e) {
      this.properties = [...initialProperties];
      this.users = [...initialUsers];
      this.payments = [...initialPayments];
      this.handover = [...initialHandover];
      this.tickets = [...initialTickets];
      this.notifications = [...initialNotifications];
    }
  }

  saveAll() {
    try {
      localStorage.setItem('rentease_properties', JSON.stringify(this.properties));
      localStorage.setItem('rentease_users', JSON.stringify(this.users));
      localStorage.setItem('rentease_payments', JSON.stringify(this.payments));
      localStorage.setItem('rentease_handover', JSON.stringify(this.handover));
      localStorage.setItem('rentease_tickets', JSON.stringify(this.tickets));
      localStorage.setItem('rentease_notifications', JSON.stringify(this.notifications));
    } catch (e) {
      console.error('Error saving to LocalStorage:', e);
    }
  }

  // Properties CRUD
  getProperties() { return this.properties; }
  getPropertyById(id: string) { return this.properties.find((p) => p.id === id); }
  addProperty(property: Property) {
    this.properties.push(property);
    this.saveAll();
  }
  updateProperty(updated: Property) {
    this.properties = this.properties.map((p) => (p.id === updated.id ? updated : p));
    this.saveAll();
  }

  // Users CRUD
  getUsers() { return this.users; }
  getUserById(id: string) { return this.users.find((u) => u.id === id); }
  getUserByCNIC(cnic: string) { return this.users.find((u) => u.cnic === cnic); }
  addUser(user: User) {
    this.users.push(user);
    this.saveAll();
  }
  updateUser(updated: User) {
    this.users = this.users.map((u) => (u.id === updated.id ? updated : u));
    this.saveAll();
  }
  getTenantsByProperty(property_id: string) {
    return this.users.filter((u) => u.property_id === property_id && u.role === 'tenant');
  }
  getManagersByProperty(property_id: string) {
    return this.users.filter((u) => u.property_id === property_id && u.role === 'manager');
  }

  // Payments CRUD
  getPayments() { return this.payments; }
  getPaymentsByProperty(property_id: string) {
    return this.payments.filter((p) => p.property_id === property_id);
  }
  getPaymentsByTenant(tenant_id: string) {
    return this.payments.filter((p) => p.tenant_id === tenant_id);
  }
  addPayment(payment: Payment) {
    this.payments.push(payment);
    this.saveAll();
  }
  updatePayment(updated: Payment) {
    this.payments = this.payments.map((p) => (p.id === updated.id ? updated : p));
    this.saveAll();
  }

  // Handover CRUD
  getHandovers() { return this.handover; }
  getHandoverByTenant(tenant_id: string) {
    return this.handover.find((h) => h.tenant_id === tenant_id);
  }
  addHandover(handover: Handover) {
    this.handover.push(handover);
    this.saveAll();
  }
  updateHandover(updated: Handover) {
    this.handover = this.handover.map((h) => (h.id === updated.id ? updated : h));
    this.saveAll();
  }

  // Tickets CRUD
  getTickets() { return this.tickets; }
  getTicketsByProperty(property_id: string) {
    return this.tickets.filter((t) => t.property_id === property_id);
  }
  getTicketsByTenant(tenant_id: string) {
    return this.tickets.filter((t) => t.tenant_id === tenant_id);
  }
  getTicketsByVendor(vendor_id: string) {
    return this.tickets.filter((t) => t.assigned_vendor_id === vendor_id);
  }
  addTicket(ticket: Ticket) {
    this.tickets.push(ticket);
    this.saveAll();
  }
  updateTicket(updated: Ticket) {
    this.tickets = this.tickets.map((t) => (t.id === updated.id ? updated : t));
    this.saveAll();
  }

  // Notifications CRUD
  getNotificationsByUser(user_id: string) {
    return this.notifications.filter((n) => n.user_id === user_id);
  }
  addNotification(notif: Notification) {
    this.notifications.push(notif);
    this.saveAll();
  }
  markNotificationRead(id: string) {
    this.notifications = this.notifications.map((n) => (n.id === id ? { ...n, is_read: true } : n));
    this.saveAll();
  }
}

export const db = new DB();
