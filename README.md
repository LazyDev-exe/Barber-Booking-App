# BarberHub 💈

A modern barber slot reservation web app that allows users to easily book appointments, choose time slots, and manage their grooming schedule.

## ✨ Features
- 📅 Book appointments بسهولة
- ⏰ Real-time slot availability
- 💈 Shop owners can add barbers and manage each barber's schedule
- 🗓️ Clients can choose a barber, date, service, and available time
- 💬 Barbers can send appointment confirmations to clients through WhatsApp
- 📧 Clients receive an automatic email confirmation after booking
- 🧰 Owners manage barbers, services, and schedules separately from their reservation dashboard
- 👤 User authentication
- 🛠️ Admin panel for managing bookings
- 💻 Clean and responsive UI

> Demo note: shop staff, schedules, and reservations are held in app memory and reset when the page reloads. Sharing them between clients requires a connected backend.

## Email confirmation setup

Appointment email is sent server-side through Gmail SMTP so the Gmail App Password is not exposed in the browser.

1. Enable 2-Step Verification for the Gmail account and create a Google App Password.
2. Copy `.env.example` to `.env`, then set `EMAIL_USER`, `EMAIL_APP_PASSWORD`, and `EMAIL_FROM`. Use the App Password, not your normal Gmail password.
3. Run `npm run dev`. The development server hosts the app and email endpoint together.
4. For production, run `npm run build` followed by `npm start`, and configure the same environment variables on the server.

The `EMAIL_USER` and sender address are prefilled with `yourgroomingexpert@gmail.com`. The booking remains confirmed if email delivery fails; the client sees the error and can retry the email.

## Barber authentication and MongoDB Atlas

Barber owners register and sign in through server-side routes. Passwords are hashed with bcrypt, and the server issues an 8-hour JWT in an HttpOnly, SameSite=Lax cookie. The browser never stores or reads the token. Shop owner profile details and password hashes are stored in MongoDB Atlas.

1. Create an Atlas database user and allow your development IP in Network Access.
2. In the ignored local `.env`, replace `<db_password>` in `MONGODB_URI` with your rotated database password. If it contains URI-special characters, URL-encode them first. Never send or commit this URI.
3. Keep the unique `JWT_SECRET` generated in `.env`.
4. Restart `npm run dev`, then register a shop from **Open Barber Dashboard**. Existing demo login credentials are not real accounts; create an account using the registration form.

Keep `.env` private and never commit it. If Atlas or JWT configuration is missing, barber registration and login will show a clear configuration error. Shop services, staff barbers, schedules, and reservations remain in memory and are not yet persisted in Atlas.

## 🚀 Tech Stack
- React
- Vite
- JavaScript (ES6+)
- CSS

## 📂 Project Structure

src/
 ├── components/
 ├── screens/
 ├── assets/
 ├── App.jsx
 └── main.jsx

 ## ⚙️ Installation

1. Clone the repository:
```bash
git clone https://github.com/LazyDev-exe/Barber-Booking-App.git

cd Barber-Booking-App
npm install
npm run dev


---

## 🔥 What You Should Do Now

1. Paste this into `README.md`
2. Save the file
3. Run:

```bash
git add README.md
git commit -m "Updated professional README"
git push
