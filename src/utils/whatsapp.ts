// WhatsApp OTP Service using Green API (Free Tier)
// https://green-api.com/docs/

const GREEN_API_INSTANCE = import.meta.env.VITE_GREEN_API_INSTANCE || '';
const GREEN_API_TOKEN = import.meta.env.VITE_GREEN_API_TOKEN || '';

const GREEN_API_BASE_URL = `https://api.green-api.com/waInstance${GREEN_API_INSTANCE}`;

/**
 * Generate 6-digit random OTP
 */
export const generateOTP = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * Send WhatsApp message via Green API
 */
export const sendWhatsAppMessage = async (
  phoneNumber: string,
  message: string
): Promise<boolean> => {
  if (!GREEN_API_INSTANCE || !GREEN_API_TOKEN) {
    console.warn('Green API credentials not configured. Using demo mode.');
    return true; // Demo mode - always success
  }

  try {
    // Format phone number (remove +, spaces, dashes)
    const formattedPhone = phoneNumber.replace(/[\s\-\+]/g, '');

    const response = await fetch(
      `${GREEN_API_BASE_URL}/sendMessage?token=${GREEN_API_TOKEN}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chatId: `${formattedPhone}@c.us`,
          message: message,
        }),
      }
    );

    const result = await response.json();
    return result.idMessage !== undefined;
  } catch (error) {
    console.error('WhatsApp send error:', error);
    return false;
  }
};

/**
 * Send OTP for agreement signing
 */
export const sendAgreementOTP = async (
  phoneNumber: string,
  otp: string,
  tenantName: string
): Promise<boolean> => {
  const message = `*4F Rent House - Agreement OTP*

Assalam-o-Alaikum ${tenantName},

Aap ka agreement sign karne ke liye OTP code hai:

*${otp}*

Yeh OTP 5 minute tak valid hai. Kisi ko share na karein.

Agar aap ne request nahi ki to ignore karein.

- 4F Kiraya Ghar Management`;

  return sendWhatsAppMessage(phoneNumber, message);
};

/**
 * Send rent reminder
 */
export const sendRentReminder = async (
  phoneNumber: string,
  tenantName: string,
  amount: number,
  dueDate: string
): Promise<boolean> => {
  const message = `*4F Rent House - Rent Reminder*

Assalam-o-Alaikum ${tenantName},

Yeh yaad dehani hai ke aap ka rent due hai:

*Amount:* Rs. ${amount.toLocaleString()}
*Due Date:* ${dueDate}

Meherbani karke 5 tareekh se pehle payment bhej dein aur screenshot upload kar dein.

Shukriya,
- 4F Kiraya Ghar Management`;

  return sendWhatsAppMessage(phoneNumber, message);
};

/**
 * Send payment approval notification
 */
export const sendPaymentApproved = async (
  phoneNumber: string,
  tenantName: string,
  amount: number,
  month: string
): Promise<boolean> => {
  const message = `*4F Rent House - Payment Approved*

Assalam-o-Alaikum ${tenantName},

Aap ki payment approve ho gayi hai:

*Amount:* Rs. ${amount.toLocaleString()}
*Month:* ${month}
*Status:* ✅ Approved

Aap receipt dashboard se download kar sakte hain.

Shukriya,
- 4F Kiraya Ghar Management`;

  return sendWhatsAppMessage(phoneNumber, message);
};

/**
 * Store OTP in localStorage with expiry (5 minutes)
 */
export const storeOTP = (cnic: string, otp: string): void => {
  const expiry = Date.now() + 5 * 60 * 1000; // 5 minutes
  localStorage.setItem(`otp_${cnic}`, JSON.stringify({ otp, expiry }));
};

/**
 * Verify OTP
 */
export const verifyOTP = (cnic: string, enteredOTP: string): boolean => {
  const stored = localStorage.getItem(`otp_${cnic}`);
  if (!stored) return false;

  try {
    const { otp, expiry } = JSON.parse(stored);
    if (Date.now() > expiry) {
      localStorage.removeItem(`otp_${cnic}`);
      return false;
    }
    return otp === enteredOTP;
  } catch {
    return false;
  }
};

/**
 * Clear OTP after use
 */
export const clearOTP = (cnic: string): void => {
  localStorage.removeItem(`otp_${cnic}`);
};
