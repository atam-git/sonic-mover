// Mock API. Resolves after a simulated delay, can fail on demand (demo panel). Shapes mirror the real backend.
const demo = { latency: 450, failNext: false, offline: false, idFail: null, faceFail: null, autoApprove: true, autoRequests: true };
export const demoNet = demo;

export class ApiError extends Error {
  constructor(code, message, extra = {}) {
    super(message);
    this.code = code;
    Object.assign(this, extra);
  }
}

export async function call(fn, { ms } = {}) {
  await new Promise((r) => setTimeout(r, ms ?? demo.latency));
  if (demo.offline) throw new ApiError("NETWORK", "You are offline. Check your connection.");
  if (demo.failNext) {
    demo.failNext = false;
    throw new ApiError("SERVER", "Something went wrong on our side. Please try again.");
  }
  return fn();
}

export const friendly = (e) => (e instanceof ApiError ? e.message : "Something went wrong. Please try again.");

// Validators shared by forms (same rules as the real app's form_validation.dart, tightened).
export const rules = {
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Enter a valid email address"),
  phone: (v) => (/^0[789][01]\d{8}$/.test(v.replace(/\s/g, "")) ? "" : "Enter an 11 digit Nigerian number, like 0803 123 4567"),
  // Backend: letters, spaces, apostrophe and hyphen only, max 50.
  name: (label) => (v) => (!v.trim() ? `${label} is required` : /^[A-Za-z][A-Za-z '\-]*$/.test(v.trim()) && v.trim().length <= 50 ? "" : `${label} can only use letters, spaces, ' and -`),
  required: (label) => (v) => (v.trim() ? "" : `${label} is required`),
  password: (v) => {
    const ok = v.length >= 8 && /[A-Z]/.test(v) && /[a-z]/.test(v) && /\d/.test(v);
    return ok ? "" : "Use 8+ characters with upper case, lower case and a number";
  },
  plate: (v) => (/^[A-Z]{3}[-\s]?\d{3}[-\s]?[A-Z]{2}$/i.test(v.trim()) ? "" : "Format like KJA-482-XY"),
  account: (v) => (/^\d{10}$/.test(v) ? "" : "Account number is 10 digits"),
  year: (v) => (/^(19|20)\d{2}$/.test(v) && +v <= new Date().getFullYear() + 1 ? "" : "Enter a valid year"),
};

export const passwordChecks = (v) => [
  { label: "8 or more characters", ok: v.length >= 8 },
  { label: "Upper and lower case", ok: /[A-Z]/.test(v) && /[a-z]/.test(v) },
  { label: "A number", ok: /\d/.test(v) },
];

// Account-name lookup (POST /api/lookup/verify-account). Advisory: the backend repeats the check on save.
// Demo: account numbers ending 000 / 111 / 222 / 333 trigger the four documented error codes.
export const BANK_ERRORS = {
  BANK_ACCOUNT_NOT_FOUND: ["We could not confirm this account", "Check the account number and the bank."],
  BANK_NOT_SUPPORTED: ["This bank is not supported yet", "Choose another bank, or use an account from a supported bank."],
  BANK_LOOKUP_UNAVAILABLE: ["We could not check the account right now", "You can still tap Save. We check it again when you save."],
  BANK_ACCOUNT_REVOKED: ["This account was removed", "Your bank account was flagged for review. Contact support or use a different account."],
};
export const resolveAccount = (bank_code, account_number) =>
  call(() => {
    const code = { "000": "BANK_ACCOUNT_NOT_FOUND", "111": "BANK_LOOKUP_UNAVAILABLE", "222": "BANK_NOT_SUPPORTED", "333": "BANK_ACCOUNT_REVOKED" }[account_number.slice(-3)];
    if (code) throw new ApiError(code, BANK_ERRORS[code][1]);
    return { account_name: "CHINEDU OKAFOR" };
  }, { ms: 700 });
