# AliExpress-inspired MERN Platform

A production-ready, multi-vendor e-commerce platform built with MongoDB, Express.js, React, and Node.js.

## Quick Start

```bash
# Clone and install
cp backend/.env.example backend/.env   # fill in your keys
docker-compose up --build
```

Frontend: http://localhost:3000  
Backend API: http://localhost:5000/api/v1

## Stack
- **Frontend**: React 18, Vite, Redux Toolkit, Tailwind CSS, Axios
- **Backend**: Node.js 20, Express 5, Mongoose 8, JWT, Zod
- **Database**: MongoDB Atlas + Redis
- **Payments**: Stripe + PayPal
- **AI**: OpenAI GPT-4o (chat, embeddings, descriptions)
- **Storage**: AWS S3 / Cloudinary
- **Email**: SendGrid
- **DevOps**: Docker, GitHub Actions, Vercel + AWS

## Folder Layout

```
aliexpress-mern/
├── backend/          Node/Express API (MVC, modular)
├── frontend/         React SPA
├── docker-compose.yml
└── .github/workflows/ CI/CD pipelines
```

## Roles
| Role | Permissions |
|------|-------------|
| Customer | Browse, buy, review |
| Vendor | CRUD own products, view own orders/revenue |
| Admin | Full platform management, analytics |
