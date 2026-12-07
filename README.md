# DRIVEHUB — Enterprise Car Rental Management System

A full-stack, multi-branch self-drive car rental platform built with **React 18 + TypeScript + Vite + Tailwind CSS + Redux Toolkit + TanStack Query + Socket.IO Client** and **Node.js + Express + TypeScript + Mongoose (MongoDB) + Redis Cache + Socket.IO**.

---

## Portals & Demo Login Credentials (Local Development Only)

| Portal | Email | Password |
| :--- | :--- | :--- |
| **Customer** | `customer@drivehub.com` | `Customer@123` |
| **Branch Manager** | `manager@drivehub.com` | `Manager@123` |
| **Operations Staff** | `staff@drivehub.com` | `Staff@123` |
| **Super Admin** | `admin@drivehub.com` | `Admin@123` |

---

## Seeded Indian Fleet Dataset
- **104 Vehicles** across authentic Indian models (`Maruti Swift`, `Hyundai i20`, `Tata Nexon`, `Hyundai Creta`, `Kia Seltos`, `Mahindra XUV700`, `Toyota Innova Crysta`, `Honda City`, `Tata Nexon EV`, `MG ZS EV`, `BMW 3 Series`, `Mercedes-Benz C-Class`)
- **10 Branches** (`Hyderabad, Vijayawada, Bengaluru, Chennai, Mumbai, Delhi, Pune, Visakhapatnam, Kolkata, Kochi`)
- **50 Customers**, **5 Branch Managers**, **10 Operations Staff**, **1 Super Admin**
- **31 Mongoose Collections** including Bookings, Schedule Locks (`VehicleAvailability`), Pickup/Return Inspections, Payments, Refunds, Insurance Plans, Invoices, Maintenance Records/Requests, Branch Settlements & Audit Logs.

---

## Run Locally
- **Backend (`8090`):** `cd backend && npm install && npm run build && npm test && npm start`
- **Frontend (`5178`):** `cd frontend && npm install && npm test && npm run build && npm run dev`
- **Swagger API Docs:** http://localhost:8090/api-docs/
- **Docker Compose:** `docker compose up --build`
- **Source LOC Counter:** `node scripts/count-loc.mjs`
"# ENTERPRISE-CAR-RENTAL-MANAGEMENT-SYSTEM-12-7-26" 
