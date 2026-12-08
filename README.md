# Full Stack Open - Part 5: Bloglist Application

Full-stack Bloglist application developed for Part 5 of the University of Helsinki's Full Stack Open course (Exercises 5.1 – 5.23), including React frontend, Express/MongoDB backend, component unit tests, and End-to-End testing with Playwright.

## Project Structure

- `bloglists/` — Node.js, Express, and MongoDB REST API (JWT authentication, user ownership, and test reset endpoint).
- `bloglist-frontend/` — React + Vite frontend with user login, blog creation, likes, creator-only deletion, sorting by likes, and Vitest component tests.
- `playwright-tests/` — End-to-End test suite built with Playwright covering authentication, CRUD operations, authorization rules, and likes sorting.

## Running the Project Locally

### 1. Backend (`bloglists`)
```bash
cd bloglists
npm install
npm run start:test   # Starts the server in test mode on http://localhost:3001
