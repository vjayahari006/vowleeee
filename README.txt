VOWLEE — THE ART OF SPECIAL MOMENTS
===================================
Premium multi-page celebration website + Supabase order/photo backend.

PUBLIC WEBSITE PAGES
- index.html       Premium home
- services.html    Celebration services
- process.html     How ordering works
- demos.html       Demo gallery
- web1.html        Tamil wedding invitation sample
- web2.html        Tamil wedding / celebration sample
- web3.html        English wedding celebration sample
- web4.html        Bilingual birthday surprise with live countdown
- pricing.html    Photo packages: 4 / ₹49, 8 / ₹99, 12 / ₹129
- contact.html    VOWLEE WhatsApp contacts
- order.html      Customer order form with real photo upload
- admin.html      Private admin login and order dashboard

BACKEND CONFIGURATION
- supabase-config.js contains the project URL and PUBLIC publishable key.
- Never add a Supabase service_role or secret key to browser files.
- Orders are stored in public.orders.
- Photo metadata is stored in public.order_photos.
- Original images are stored in the PRIVATE vowlee-order-photos bucket.
- RLS policies restrict customer access to their own orders/files and admin access to the admin account.
- Admin email: massjayahari@gmail.com

ONE-TIME SUPABASE DASHBOARD SETUP
1. Open https://supabase.com/dashboard/project/jgtaszkghbdmfwwvemzh
2. Go to Authentication > Sign In / Providers (or Sign In Methods).
3. Enable Anonymous Sign-Ins. Customer order pages use a temporary anonymous auth session to securely upload files.
4. In Authentication > URL Configuration, add the exact deployed admin.html URL to Redirect URLs. During local testing add http://localhost:8000/admin.html.
5. Confirm email OTP / magic-link sign-in is enabled for email.
6. Open admin.html, request a magic link for massjayahari@gmail.com, and sign in. The database trigger adds the admin membership automatically. If it does not, run SETUP_SUPABASE.sql in SQL Editor.

ORDER WORKFLOW
1. Customer selects 4, 8 or 12 photos and fills the order form.
2. Customer must select exactly the package photo count. JPG/PNG/WEBP, max 10 MB each.
3. The site creates a short-lived anonymous customer session, saves the order and uploads images to private Supabase Storage.
4. The selected VOWLEE WhatsApp number opens with the complete order summary and order ID prefilled. The customer reviews and presses Send.
5. Admin signs into admin.html using the approved email and can see order details, update order status and open time-limited private photo links.

WHATSAPP LIMITATION — IMPORTANT
This release opens WhatsApp with prefilled order details after upload. It does not silently send a WhatsApp message, and it does not automatically attach photos to a WhatsApp message. Photos are delivered to the VOWLEE private Supabase dashboard. Automatic WhatsApp business notifications/photo delivery require Meta WhatsApp Business Cloud API credentials and a secured server-side integration; those credentials have not been supplied/configured.

CONTACTS
- +91 86107 04653
- +91 70922 10880

LOCAL TEST
1. Open a terminal in this folder.
2. Run: python -m http.server 8000
3. Open http://localhost:8000
4. Test the order flow after completing the one-time Supabase Auth setup above.
5. Open http://localhost:8000/admin.html for admin sign-in.

GITHUB PAGES
Upload the contents of this folder to the repository root. In GitHub > Settings > Pages, deploy from main / (root). Add the deployed admin.html URL to Supabase Auth Redirect URLs.

SECURITY NOTES
- The browser uses only the Supabase publishable key.
- The photo bucket is private. Signed photo links expire after 1 hour.
- Do not publish customer photos publicly or share the admin login link.
- Only use customer images when they have permission to share them.

DESIGN
Charcoal / burgundy / champagne gold / ivory, Playfair Display + Cormorant Garamond, responsive layouts, mobile navigation and separate page flow.
