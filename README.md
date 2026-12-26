# Vaccination clinic demo
## Run (needs Node.js 18.18 or newer)
    npm install
    npm run dev
Open http://localhost:3000 (doctor page: /doctor, doctor@clinic.com / demo123)

## MongoDB
Settings are in `.env.local`. In MongoDB Atlas, Network Access, allow your IP address.
Never share or upload `.env.local`. It holds your database password.

## EmailJS
1. Sign up at emailjs.com and add an Email Service (e.g. Gmail). Copy the Service ID.
2. Create an Email Template. Set "To" to the doctor's email, subject `New booking: {{child}}`,
   body `{{message}}`. Copy the Template ID.
3. Copy the Public Key from the Account page.
4. Paste all three into `.env.local` and restart `npm run dev`.

## Demo notes
Bookings are stored in MongoDB. Vaccine ticks stay in the parent's browser.
"Reset demo" deletes all bookings in `vaccine_clinic` and adds samples.
