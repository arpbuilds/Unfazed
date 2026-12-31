const Razorpay = require("razorpay");

let razorpayInstance = null;

if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
  razorpayInstance = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
} else {
  console.warn(
    "[Razorpay] RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET not set. Running in stub/manual mode.",
  );
}

module.exports = razorpayInstance;
