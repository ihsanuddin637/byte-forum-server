# Byte Forum 🧠💬

> A modern developer-focused discussion platform built with the MERN stack.

🔗 **Live Demo**: [https://byte-forum.netlify.app/](https://byte-forum.netlify.app/)

---

## 🎯 Project Purpose

**Byte Forum** is a full-featured discussion forum for developers and tech enthusiasts. Users can create posts, vote, comment, and interact in a structured and engaging way — similar to StackOverflow and Dev.to.

---

## 🛠️ Tech Stack

### Frontend (React + Vite)
- ⚛️ React 19
- ⚡ Vite for lightning-fast development
- 🔐 Firebase Authentication
- 💅 Tailwind CSS + DaisyUI
- 🧩 **Headless UI** for accessible component primitives
- 🔁 React Router v7
- ⚙️ **TanStack Query (React Query)** for async state/data fetching
- ✍️ **React Hook Form** for optimized, scalable form handling
- 🍰 React Icons, Toastify, SweetAlert2
- 📊 React Share, React Select, React Minimal Pie Chart
- 💳 Stripe Payment Integration

### Backend (Express + MongoDB)
- 🧩 Express.js REST API
- 🌍 MongoDB with Aggregation for sorting (popularity, time)
- 🔒 Firebase Admin SDK for JWT verification
- 🔎 Search, filter, and pagination
- 🛡️ Role-based middleware for admin access

---

## ✨ Features

- 🔐 **Firebase Authentication**
  - Login / Signup with Google
  - Protected routes with role-based access control

- 📝 **Post System**
  - Create, edit, and delete posts using **React Hook Form**
  - Select tags from predefined options
  - Post limit based on membership tier (Bronze, Gold)

- 👍👎 **Voting**
  - Upvote/Downvote with real-time count
  - Posts sorted by popularity using MongoDB aggregation

- 💬 **Comments**
  - Add comments on individual posts
  - Sorted by time

- 🧠 **Tag-based Search**
  - Server-side filtering based on tags
  - Instant UI feedback when no results are found

- 📊 **Dashboard**
  - Users can view and manage their posts
  - Admins can manage users, reported content, and posts

- ⚙️ **Admin Panel**
  - Role-based access: Admin, Member
  - Promote/Demote members, delete posts

- 🧾 **Stripe Payments**
  - Upgrade membership via Stripe (Bronze, Silver, Gold)
  - Membership benefits: more post limits

---

## 🧱 Scalability & Maintainability

Byte Forum is designed with clean architecture and separation of concerns to ensure long-term maintainability and scalability:

- ♻️ **Reusable Components** – Shared UI components follow DRY principles.
- 📦 **Modular Structure** – Code is split into features, pages, hooks, and utilities for better organization.
- 🧩 **Custom Hooks** – Firebase auth, Axios logic, and **TanStack Query** wrappers abstracted into reusable hooks.
- ✍️ **Form Handling** – Forms built using **React Hook Form** for performance and validation.
- 🧠 **Accessible UI** – UI interactions powered by **Headless UI** for complete control with accessibility.
- 🛠️ **API Layering** – Server APIs use modular routing and controller layers.
- 💡 **Optimized Data Handling** – Uses MongoDB aggregation pipelines for efficient data sorting (e.g., vote-based popularity).
- 🌍 **Environment-Based Config** – `.env` support for switching environments (development, staging, production).
- 📄 **Linting & Formatting** – Enforced using ESLint and modern rules for code consistency.