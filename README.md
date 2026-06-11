# Manikanta Nursery

A responsive full-stack online plant store for Manikanta Nursery.

## Features

- React storefront with plant categories, search, availability filters, dark mode, wishlist, reviews, and contact form.
- WhatsApp buyer flow using `https://wa.me/` with a pre-filled plant inquiry message.
- Express REST API for plants, categories, reviews, contact, and admin login.
- JWT-protected admin panel for adding, editing, deleting, pricing, categorizing, and uploading plant images.
- MongoDB support with a local JSON fallback for development without a database.

## Run Locally

```bash
npm install
npm run server
```

In a second terminal:

```bash
npm run client
```

Open `http://localhost:3000`.

## Production Build

```bash
npm run build
npm start
```

After building, Express serves the React app and API from `http://localhost:3001`.

## Configuration

Copy `.env.example` to `.env` and update the values:

```bash
PORT=3001
VITE_API_URL=http://localhost:3001
MONGODB_URI=mongodb://127.0.0.1:27017/manikanta_nursery
JWT_SECRET=replace-with-a-long-random-secret
ADMIN_USERNAME=admin
ADMIN_PASSWORD=change-this-password
WHATSAPP_NUMBER=919876543210
```

Development fallback admin credentials are `admin` / `admin123` when no `.env` file is present. Change them before real use.
