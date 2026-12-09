# EGYM full-stack app
React (Vite, Framer Motion) frontend + Express backend (JSON file storage).

    npm install     # once, installs everything
npm run dev     # starts API (:5000) and React site (:5173) and opens the browser

API: GET /api/outreaches, GET /api/giving, POST /api/volunteers, /api/messages, /api/gifts.
Submissions are saved to server/db.json and also open a prefilled WhatsApp message.
Set the real account name by editing the Give section in client/src/App.jsx.
