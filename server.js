// server.js
const express = require('express');
const path = require('path');
const app = express();

// Middlewares to handle secure data transfers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// Serve static files from ./public
app.use(express.static(path.join(__dirname, 'public')));

/*
SECURE ONLINE DATABASE LAYER (SIMULATED)
Voucher data is stored securely on the server side (in-memory for demo).
In production, replace with a real DB and strong authentication/authorization.
*/
let secureVoucherDatabase = [
  { code: "KINA50_PROMO", amount: 50.00, status: "unused" },
  { code: "PGK100_CASH", amount: 100.00, status: "unused" },
  { code: "WELCOME10", amount: 10.00, status: "unused" }
];

function sanitizeString(s) {
  return String(s || '').trim();
}

// Secure API endpoint for checking and transferring voucher balances
app.post('/api/v1/redeem', async (req, res) => {
  const voucher = sanitizeString(req.body.voucher).toUpperCase();
  const bank = sanitizeString(req.body.bank);
  const accNum = sanitizeString(req.body.accNum);
  const accName = sanitizeString(req.body.accName);

  // 1. Basic input validation
  if (!voucher || !bank || !accNum || !accName) {
    return res.status(400).json({ success: false, message: "Missing required information. Please fill all fields." });
  }

  // 1.a Additional basic format checks
  if (!/^[A-Z0-9_\- ]{3,50}$/.test(voucher)) {
    return res.status(400).json({ success: false, message: "Invalid voucher format." });
  }
  if (!/^[0-9]{6,20}$/.test(accNum)) {
    return res.status(400).json({ success: false, message: "Invalid account number format." });
  }
  if (accName.length < 2 || accName.length > 100) {
    return res.status(400).json({ success: false, message: "Invalid account holder name." });
  }

  // 2. Locate the requested voucher code
  const foundVoucher = secureVoucherDatabase.find(v => v.code === voucher);
  if (!foundVoucher) {
    return res.status(404).json({ success: false, message: "Security Validation Failed: Voucher code not found." });
  }

  // 3. Multi-use fraud check
  if (foundVoucher.status === "used") {
    return res.status(400).json({ success: false, message: "Fraud Prevention: This voucher code has already been redeemed." });
  }

  try {
    /*
    4. FINANCIAL GATEWAY SETTLEMENT
    In production, this routes to your registered merchant account API.
    */
    const executionSuccess = await sendFundsToBankNetwork(bank, accNum, accName, foundVoucher.amount);
    if (executionSuccess) {
      // Instantly invalidate voucher code to block double-spending attacks
      foundVoucher.status = "used";
      return res.status(200).json({
        success: true,
        amount: foundVoucher.amount,
        message: `Transaction successful! K${foundVoucher.amount.toFixed(2)} routed to ${bank}.`
      });
    } else {
      throw new Error("Target bank settlement clearing network rejected the transaction.");
    }
  } catch (error) {
    console.error('Settlement error:', error);
    return res.status(502).json({ success: false, message: error.message || "Interbank network timeout." });
  }
});

// Mocking the bank network interface integration
async function sendFundsToBankNetwork(bank, account, name, amount) {
  // Simulate asynchronous settlement and logging
  console.log(`[NET ROUTING] Initializing direct clearing of K${amount} to ${bank} | Acc: ${account} (${name})`);
  await new Promise(resolve => setTimeout(resolve, 800)); // simulate network latency
  // For demo purposes we return true; implement real API call + error handling in production.
  return true;
}

// Start the web application
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log('====================================================');
  console.log(`🚀 Online PGK Payout Hub is running live on Port ${PORT}`);
  console.log('====================================================');
});
