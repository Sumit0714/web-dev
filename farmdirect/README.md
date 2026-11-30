# FarmDirect – Farmer-to-Buyer Marketplace (MERN + MongoDB Atlas)

## Setup
1. Atlas: Network Access -> add 0.0.0.0/0
2. `cd server && npm install` (server/.env already has the Atlas URI)
3. `npm run seed` (demo data) then `npm run dev` (port 5000)
4. `cd client && npm install && npm run dev`

## Demo logins
- admin@farm.com / Admin@123
- ramesh@farm.com, suresh@farm.com, gurpreet@farm.com, mohan@farm.com, kishan@farm.com / Farmer@123
- amit@buyer.com, priya@buyer.com, rahul@buyer.com, neha@buyer.com / Buyer@123

## Postman
Import `FarmDirect.postman_collection.json`. Run the three "Login" requests first; tokens auto-save.
