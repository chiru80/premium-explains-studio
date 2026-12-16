# RESEARCH NOTES — HOW UPI PAYMENTS WORK

**Primary Official Sources:**
- NPCI — Unified Payments Interface (UPI): `https://www.npci.org.in/what-we-do/upi`
- NPCI — UPI FAQs: `https://www.npci.org.in/what-we-do/upi/faqs`
- Reserve Bank of India (RBI): `https://www.rbi.org.in/`
- Press Information Bureau (PIB): `https://www.pib.gov.in/`

---

## 1. Verified Transaction Flow (₹100 Merchant QR Payment)

1. **QR Code Scan & Identification:**
   - A UPI QR code encodes the merchant's **Virtual Payment Address (VPA / UPI ID)** and merchant name (and optionally amount). It hides sensitive underlying account numbers and IFSC details.
2. **App & Payer PSP (Payment Service Provider):**
   - The customer opens a UPI app (provided by a PSP bank or a TPAP partnered with sponsor PSP bank), enters `₹100`, selects the linked bank account, and enters their **4- or 6-digit UPI PIN**.
3. **Two-Factor Authentication (2FA) & PIN Security:**
   - Per RBI guidelines, UPI enforces 2FA: (1) Device binding/registered mobile number + (2) Secret **UPI PIN**.
   - **Critical safety fact:** The UPI PIN is encrypted on the customer's device and verified **exclusively by the customer's Remitter Bank**. Neither the app, merchant, nor NPCI stores or verifies the PIN.
   - **Safe usage fact (NPCI FAQs):** UPI PIN is required **only to debit/send money** (or check balance), **never to receive money**.
4. **NPCI Central Switch & Central Mapper:**
   - Authorized by RBI under the Payment and Settlement Systems Act, 2007, **NPCI** operates the central UPI Switch and Central Mapper.
   - The Central Mapper resolves the VPA into bank routing instructions and routes encrypted messages seamlessly across participating banks.
5. **Remitter Bank Debit & Beneficiary Bank Credit:**
   - The **Remitter (Payer) Bank** validates the UPI PIN, verifies funds, and debits `₹100`.
   - NPCI routes the debit confirmation to the **Beneficiary (Payee) Bank** (via Payee PSP), which instantly credits `₹100` to the merchant's account.
6. **Instant Confirmation vs. Interbank Settlement:**
   - Both customer and merchant receive instant real-time confirmation (`24×7×365`).
   - Behind the scenes, NPCI aggregates all member banks' transactions across defined clearing cycles, computes net obligations (**Multilateral Net Settlement Batch / MNSB**), and sends net instructions to the **Reserve Bank of India (RBI)** to settle across banks' RTGS settlement accounts.

---

## 2. Accuracy Guardrails
- No invented transaction volumes, speed benchmarks (no fake millisecond claims), fees, or transaction caps.
- No real bank logos, real UPI PIN digits, real phone numbers, or account numbers shown anywhere.
