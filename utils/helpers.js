const FEE_RATE = 0.03; // 3% flat

const CURRENCY_RATES = {
  USD:1, EUR:1.08, GBP:1.27, CAD:0.74, AUD:0.65, JPY:0.0066,
  CHF:1.12, AED:0.27, SAR:0.27, INR:0.012, NGN:0.00065,
  GHS:0.073, KES:0.0077, ZAR:0.054, BRL:0.20, MXN:0.058,
  EGP:0.032, TZS:0.00038, UGX:0.00027, XOF:0.00165
};

const KYC_LIMITS = {
  0: { daily: 500,   maxBalance: 5000    },
  1: { daily: 3000,  maxBalance: 10000   },
  2: { daily: 5000,  maxBalance: 12000   },
  3: { daily: null,  maxBalance: null    }, // unlimited
};

function calcFee(amount) {
  const fee = parseFloat((amount * FEE_RATE).toFixed(2));
  const net = parseFloat((amount - fee).toFixed(2));
  return { fee, net };
}

function toUSD(amount, currency) {
  const rate = CURRENCY_RATES[currency] || 1;
  return parseFloat((amount * rate).toFixed(2));
}

function generateAccountNumber() {
  return Array.from({ length: 10 }, () => Math.floor(Math.random() * 10)).join('');
}

function generateReferralCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  return 'VTX' + Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

function generateOTP() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function generateCardNumber() {
  // Visa starts with 4
  const prefix = '4';
  const digits = Array.from({ length: 15 }, () => Math.floor(Math.random() * 10)).join('');
  const full = prefix + digits;
  // Format as XXXX XXXX XXXX XXXX
  return full.match(/.{4}/g).join(' ');
}

function generateCVV() {
  return String(Math.floor(100 + Math.random() * 900));
}

function getCardExpiry() {
  const now = new Date();
  const year = (now.getFullYear() + 3).toString();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return { month, year };
}

function generateWithdrawalCode(type) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const len = type === 'state_pin' ? 6 : 8;
  return Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

// Using EmailJS REST API — works from backend, no extra package needed
const EMAILJS_SERVICE  = 'service_7xfy07o';
const EMAILJS_TEMPLATE = 'template_9ogz6fq';
const EMAILJS_PUBLIC   = 'sauxjMXbRqciRkL7h';
const EMAILJS_PRIVATE  = '15toYOxFvmDyJmGF2BVLN';

async function sendOTPEmail(email, name, otp) {
  try {
    const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id:   EMAILJS_SERVICE,
        template_id:  EMAILJS_TEMPLATE,
        user_id:      EMAILJS_PUBLIC,
        accessToken:  EMAILJS_PRIVATE,
        template_params: {
          to_name:  name || 'User',
          to_email: email,
          otp:      otp,
          passcode: otp,
        }
      })
    });
    if (res.ok) {
      console.log(`✅ OTP email sent to ${email}`);
      return true;
    } else {
      const err = await res.text();
      console.error('❌ EmailJS error:', err);
      return false;
    }
  } catch (e) {
    console.error('❌ Email fetch error:', e.message);
    return false;
  }
}

async function sendNotificationEmail(email, name, subject, body) {
  try {
    await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id:   EMAILJS_SERVICE,
        template_id:  EMAILJS_TEMPLATE,
        user_id:      EMAILJS_PUBLIC,
        accessToken:  EMAILJS_PRIVATE,
        template_params: {
          to_name:  name || 'User',
          to_email: email,
          otp:      body,
          passcode: body,
        }
      })
    });
  } catch (e) {}
}

module.exports = {
  calcFee, toUSD, generateAccountNumber, generateReferralCode,
  generateOTP, generateCardNumber, generateCVV, getCardExpiry,
  generateWithdrawalCode, sendOTPEmail, sendNotificationEmail,
  KYC_LIMITS, CURRENCY_RATES, FEE_RATE
};
