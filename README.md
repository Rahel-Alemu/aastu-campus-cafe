# AASTU Campus Café Mobile App 🇪🇹🍔

An automated, real-time ordering and status tracking mobile-friendly application built specifically for the campus café at **Addis Ababa Science and Technology University (AASTU)**.

## 📌 The Problem
Currently, ordering food at the AASTU campus café relies entirely on phone calls. This manual process has major bottlenecks:
- Phone lines are constantly busy, often requiring up to 8 calls before getting an answer.
- Staff frequently forget to notify students when their food is ready, leading to long wait times (over 1.5 hours).
- If a student misses a pickup call due to ongoing lectures or labs, their order is sold to someone else.

## 🚀 The Solution
This application eliminates the need for phone calls entirely by introducing a dual-interface system (Student View and Café Owner View) synchronized with real-time status notifications. 

### Key Features
- **Localized Experience:** Menu options are tailored to campus favorites (Special Firfir, Beyaynetu, Shiro, Macchiato, Spris) with pricing native to **Ethiopian Birr (ETB)**.
- **Instant Order Notifications:** The café kitchen receives a notification the moment an order is placed.
- **Live Order State Tracking:** Students can track their meals through a strict, live-updated timeline:
  `Placed` ➔ `ተነቧል (Read)` ➔ `እየተሰራ ነው (Preparing)` ➔ `ምግብዎ ደርሷል (Finished/Ready for Pickup)`
- **Class-Friendly Alerts:** Immediate "Finished" alerts allow students to perfectly time their walk to the café between classes.

---

## 🛠️ Tech Stack
- **Frontend:** React, TypeScript, Vite, Tailwind CSS (Mobile-responsive UI layout)
- **Backend:** Node.js / TypeScript (`server.ts`)
- **Real-time Engine:** WebSockets for instant, live notification pushes without page refreshes.
- **Database/State Management:** Structured database tracking roles (Student vs. Admin) and localized product catalogs.

---

## 📂 Project Structure
```text
aastu-campus-café/
├── src/
│   ├── App.tsx       # Core client interface logic and routing
│   ├── main.tsx      # Application entry point
│   ├── types.ts     # TypeScript definitions for Orders, Users, and Menu Items
│   └── index.css     # Styling configurations
├── server.ts         # Backend communication engine & WebSocket handler
├── package.json      # Dependencies and script definitions
└── vite.config.ts    # Build configurations