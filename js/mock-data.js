// Backend-shaped mock data and demo scenarios. Shapes follow GET /driver/account-status and /driver/me.
import { minutesAgo, daysAgo } from "./format.js";

// Backend enum VehicleType: CAR, BIKE, TRUCK, PUBLIC_TRANSPORT, BICYCLE.
// Rules mirror add-vehicle.controller.ts and the app's VehicleType helper:
//   image required unless PUBLIC_TRANSPORT; certificate required unless PUBLIC_TRANSPORT or BICYCLE;
//   plate only for CAR, BIKE, TRUCK; brand and model optional for BICYCLE; PUBLIC_TRANSPORT has no vehicle details at all.
//   identity widget: BICYCLE and PUBLIC_TRANSPORT use the no-licence Dojah flow.
export const VEHICLE_TYPES = [
  { id: "BIKE", label: "Motorbike", icon: "bike", identity: "regular", note: "Packages up to 15 kg", details: "select", plate: true, certificate: true, image: true, year: true },
  { id: "CAR", label: "Car", icon: "car", identity: "regular", note: "Packages up to 60 kg", details: "select", plate: true, certificate: true, image: true, year: true, seats: true },
  { id: "TRUCK", label: "Truck", icon: "truck", identity: "regular", note: "Bulky items", details: "text", plate: true, certificate: true, image: true, year: true },
  { id: "BICYCLE", label: "Bicycle", icon: "bicycle", identity: "no_licence", note: "Small packages, short trips", details: "optional", plate: false, certificate: false, image: true, year: false },
  { id: "PUBLIC_TRANSPORT", label: "Public transport", icon: "bus", identity: "no_licence", note: "No vehicle needed", details: "none", plate: false, certificate: false, image: false, year: false },
];

// Sample of the brand and model lists the app loads from the backend (state repositories).
export const BRANDS = {
  CAR: { Toyota: ["Corolla", "Camry", "Hilux", "Sienna"], Honda: ["Civic", "Accord", "CR-V"], Kia: ["Rio", "Picanto", "Sportage"], Hyundai: ["Elantra", "Accent", "Tucson"] },
  BIKE: { Honda: ["Ace 125", "CG 125"], Bajaj: ["Boxer", "Pulsar"], TVS: ["Apache", "Star HLX"], Yamaha: ["YBR 125"] },
};

export const BANKS = [
  { code: "044", name: "Access Bank" },
  { code: "063", name: "Access Bank (Diamond)" },
  { code: "035", name: "Wema Bank" },
  { code: "050", name: "Ecobank Nigeria" },
  { code: "070", name: "Fidelity Bank" },
  { code: "011", name: "First Bank of Nigeria" },
  { code: "214", name: "First City Monument Bank" },
  { code: "058", name: "Guaranty Trust Bank" },
  { code: "030", name: "Heritage Bank" },
  { code: "301", name: "Jaiz Bank" },
  { code: "082", name: "Keystone Bank" },
  { code: "50211", name: "Kuda Microfinance Bank" },
  { code: "999992", name: "OPay" },
  { code: "999991", name: "PalmPay" },
  { code: "076", name: "Polaris Bank" },
  { code: "221", name: "Stanbic IBTC Bank" },
  { code: "068", name: "Standard Chartered" },
  { code: "232", name: "Sterling Bank" },
  { code: "032", name: "Union Bank" },
  { code: "033", name: "United Bank for Africa" },
  { code: "215", name: "Unity Bank" },
  { code: "057", name: "Zenith Bank" },
];

export const COLORS = ["Black", "White", "Silver", "Grey", "Red", "Blue", "Green", "Yellow", "Orange", "Brown"];

export const CANCEL_REASONS = [
  "Customer not reachable",
  "Vehicle problem",
  "Package is too large",
  "Pickup location unsafe",
  "Emergency",
  "Other",
];

export const SUPPORT = { email: "support@sonic.ng", phone: "+234 700 000 7664" };

export const NOTICE_COPY = {
  setup_incomplete: { severity: "info", title: "Finish setting up to start earning", message: "Complete the 4 steps below. It takes about 10 minutes." },
  pending_review: { severity: "info", title: "We are reviewing your details", message: "Usually takes under 24 hours. You will get a notification when it is done." },
  action_required: { severity: "warning", title: "One step needs your attention", message: "Fix the item below so we can approve your account." },
  suspended: { severity: "danger", title: "Account suspended", message: "You cannot go online while suspended." },
};

// Rejections stored before reasons existed come back with a null reason. The app shows a fallback.
export const REASON_FALLBACK = "Please review and resubmit";
const sec = (status = "not_submitted", reason = null) => ({ status, reason, rejected_at: reason ? minutesAgo(180) : null });

export function defaultState() {
  return {
    session: { onboarded: false, loggedIn: false, pending: null },
    driver: {
      id: "drv_1021",
      name: "Chinedu Okafor",
      first_name: "Chinedu",
      last_name: "Okafor",
      email: "chinedu.okafor@example.com",
      phone: "08031234567",
      dob: "1994-03-12",
      photo: null,
      photo_locked: false,
      rating: 4.8,
      rating_count: 126,
      trips: 342,
      since: "2025-08-02",
    },
    account: {
      standing: "setup_incomplete",
      sections: {
        personal_info: sec(),
        documents: sec(),
        vehicle: sec(),
        id_confirmation: sec(),
        bank_account: sec(),
      },
      notice: null,
      approval: { show_modal: false },
      suspension: null,
      can_go_online: false,
      kyc_needs_retry: false,
    },
    drafts: {},
    vehicle: { type: null, brand: "", model: "", year: "", color: "", plate: "", seats: "", photo: false, certificate: null },
    bank: { bank_code: "", bank_name: "", account_number: "", account_name: "" },
    online: false,
    permissions: { location: "unknown", notifications: "unknown" },
    wallet: { balance: 48250, total_credit: 1284500, total_debit: 1230050, pending_withdrawal: 0 },
    settings: { sound: true, push: true, navApp: "maps", language: "en" },
    orders: { incoming: [], active: null, history: [] },
    notifications: [],
    transactions: TRANSACTIONS,
    seenApprovalModal: false,
    chat: {},
  };
}

const orderSeed = () => ({
  incoming: [
    {
      id: "ord_5501",
      type: "PACKAGE",
      title: "Documents envelope",
      note: "Sealed envelope, hand to receptionist.",
      pickup: { label: "Ikeja City Mall", address: "Obafemi Awolowo Way, Alausa, Ikeja", x: 22, y: 30 },
      dropoff: { label: "Lekki Phase 1", address: "14 Admiralty Way, Lekki Phase 1", x: 78, y: 70 },
      distance_km: 21.4,
      eta_min: 48,
      customer_offer: 6500,
      suggested_fee: 6200,
     
      customer: { name: "Amaka Eze", phone: "08051112233" },
      expires_in: 90,
      received_at: minutesAgo(1),
    },
    {
      id: "ord_5502",
      type: "VENDOR",
      title: "Order #FD-2291 from Mama Put Kitchen",
      note: "2 packs of jollof rice. Keep upright.",
      pickup: { label: "Mama Put Kitchen", address: "7 Allen Avenue, Ikeja", x: 30, y: 36 },
      dropoff: { label: "Maryland Estate", address: "Block C, Maryland Estate, Ikeja", x: 48, y: 28 },
      distance_km: 5.1,
      eta_min: 17,
      customer_offer: 2200,
      fixed_fee: 2200,
     
      customer: { name: "Tunde Bello", phone: "08099887766" },
      expires_in: 45,
      received_at: minutesAgo(0),
    },
  ],
  history: [
    { id: "ord_5420", type: "PACKAGE", title: "Laptop bag", status: "DELIVERED", fee: 4800, distance_km: 12.2, at: daysAgo(0, 11), pickup: "Yaba Tech", dropoff: "Surulere", rating: 5 },
    { id: "ord_5411", type: "VENDOR", title: "Order #FD-2204", status: "DELIVERED", fee: 2000, distance_km: 4.4, at: daysAgo(0, 9), pickup: "Chicken Republic, Ikeja", dropoff: "GRA Ikeja", rating: 5 },
    { id: "ord_5390", type: "PACKAGE", title: "Birthday gift", status: "DELIVERED", fee: 5400, distance_km: 16.8, at: daysAgo(1, 16), pickup: "Victoria Island", dropoff: "Ajah", rating: 4 },
    { id: "ord_5388", type: "PACKAGE", title: "Spare part", status: "CANCELLED", fee: 0, distance_km: 0, at: daysAgo(1, 13), pickup: "Ladipo Market", dropoff: "Ikeja", rating: null },
    { id: "ord_5371", type: "VENDOR", title: "Order #FD-2150", status: "DELIVERED", fee: 2600, distance_km: 6.0, at: daysAgo(2, 19), pickup: "Sweet Sensation", dropoff: "Maryland", rating: 5 },
    { id: "ord_5352", type: "PACKAGE", title: "Documents", status: "DELIVERED", fee: 3900, distance_km: 9.5, at: daysAgo(3, 10), pickup: "Marina", dropoff: "Oniru", rating: 5 },
    { id: "ord_5330", type: "PACKAGE", title: "Shoes", status: "DELIVERED", fee: 4100, distance_km: 11.0, at: daysAgo(5, 15), pickup: "Computer Village", dropoff: "Magodo", rating: 4 },
  ],
});

export const TRANSACTIONS = [
  { id: "t1", kind: "earning", label: "Delivery ord_5420", amount: 4800, at: daysAgo(0, 11), status: "completed" },
  { id: "t2", kind: "earning", label: "Delivery ord_5411", amount: 2000, at: daysAgo(0, 9), status: "completed" },
  { id: "t3", kind: "withdrawal", label: "Withdrawal to GTBank ••••4821", amount: -30000, at: daysAgo(1, 18), status: "completed" },
  { id: "t4", kind: "earning", label: "Delivery ord_5390", amount: 5400, at: daysAgo(1, 16), status: "completed" },
  { id: "t5", kind: "earning", label: "Delivery ord_5371", amount: 2600, at: daysAgo(2, 19), status: "completed" },
  { id: "t6", kind: "withdrawal", label: "Withdrawal to GTBank ••••4821", amount: -25000, at: daysAgo(4, 12), status: "failed" },
  { id: "t7", kind: "earning", label: "Delivery ord_5352", amount: 3900, at: daysAgo(3, 10), status: "completed" },
];

export const NOTIFICATIONS_SEED = [
  { id: "n1", kind: "order", title: "New delivery request nearby", body: "Ikeja City Mall to Lekki Phase 1, ₦6,500.", at: minutesAgo(2), read: false },
  { id: "n2", kind: "money", title: "Withdrawal sent", body: "₦30,000 is on its way to your GTBank account.", at: daysAgo(1, 18), read: true },
  { id: "n3", kind: "account", title: "Welcome to Sonic", body: "Finish your 4 setup steps to start earning.", at: daysAgo(2, 9), read: true },
];

// ---------- Demo scenarios (the demo panel jumps between these) ----------
const base = (s) => {
  s.session = { onboarded: true, loggedIn: true, pending: null };
  s.notifications = structuredClone(NOTIFICATIONS_SEED);
  return s;
};

const withVehicle = (s) => {
  s.vehicle = { type: "BIKE", brand: "Honda", model: "Ace 125", year: "2021", color: "Red", plate: "KJA-482-XY", seats: "", photo: true, certificate: "vehicle-papers.pdf" };
  s.account.sections.vehicle = sec("pending");
  return s;
};

export const SCENARIOS = {
  fresh: (s) => {
    s.session.onboarded = false;
    return s;
  },
  setup_new: (s) => {
    base(s);
    return s;
  },
  setup_vehicle_done: (s) => {
    base(s);
    s.account.sections.vehicle = sec("verified");
    s.vehicle = { type: "BIKE", brand: "Honda", model: "Ace 125", year: "2021", color: "Red", plate: "KJA-482-XY", seats: "", photo: true, certificate: "vehicle-papers.pdf" };
    return s;
  },
  needs_fix: (s) => {
    base(s);
    withVehicle(s);
    s.account.sections.vehicle = sec("verified");
    s.account.sections.personal_info = sec("verified");
    s.account.sections.documents = sec("rejected", "Your ID photo was blurry. Retake it in good light and fill the frame.");
    s.account.sections.id_confirmation = sec("not_submitted");
    s.account.standing = "action_required";
    s.account.kyc_needs_retry = true;
    return s;
  },
  under_review: (s) => {
    base(s);
    s.account.sections.vehicle = sec("verified");
    s.account.sections.personal_info = sec("verified");
    s.account.sections.documents = sec("verified");
    s.account.sections.id_confirmation = sec("pending");
    s.account.sections.bank_account = sec("verified");
    s.vehicle = { type: "BIKE", brand: "Honda", model: "Ace 125", year: "2021", color: "Red", plate: "KJA-482-XY", seats: "", photo: true, certificate: "vehicle-papers.pdf" };
    s.bank = { bank_code: "058", bank_name: "Guaranty Trust Bank", account_number: "0123454821", account_name: "CHINEDU OKAFOR" };
    s.account.standing = "pending_review";
    return s;
  },
  approved: (s) => {
    base(s);
    Object.keys(s.account.sections).forEach((k) => (s.account.sections[k] = sec("verified")));
    s.vehicle = { type: "BIKE", brand: "Honda", model: "Ace 125", year: "2021", color: "Red", plate: "KJA-482-XY", seats: "", photo: true, certificate: "vehicle-papers.pdf" };
    s.bank = { bank_code: "058", bank_name: "Guaranty Trust Bank", account_number: "0123454821", account_name: "CHINEDU OKAFOR" };
    s.account.standing = "active";
    s.account.can_go_online = true;
    s.account.approval = { show_modal: true };
    s.driver.photo_locked = true;
    return s;
  },
  active: (s) => {
    SCENARIOS.approved(s);
    s.account.approval = { show_modal: false };
    s.permissions = { location: "granted", notifications: "granted" };
    s.orders = { ...orderSeed(), active: null };
    return s;
  },
  suspended: (s) => {
    SCENARIOS.active(s);
    s.account.standing = "suspended";
    s.account.can_go_online = false;
    s.account.suspension = { reason: "Multiple cancelled deliveries after pickup.", suspended_at: daysAgo(1, 10) };
    s.account.notice = { severity: "error", title: "Account suspended", message: "Multiple cancelled deliveries after pickup.", action: "contact_support", sections: [], blocking: true };
    return s;
  },
};

export const freshOrders = () => orderSeed();
