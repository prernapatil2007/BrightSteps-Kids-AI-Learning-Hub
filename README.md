# BrightSteps – Kids AI Learning Hub

A full-stack starter project for a child-friendly Learning Management System for Nursery to Grade 5.

## Technology
- Frontend: HTML5, CSS3, Vanilla JavaScript
- Backend: Node.js + Express
- Data: JSON file storage for a simple local college-project demo
- Authentication: bcryptjs password hashing + JWT
- AI Tutor: optional OpenAI API integration on the server; built-in demo tutor works without an API key
- Learning videos: YouTube privacy-enhanced embeds

## Features
- Responsive, colourful child-friendly interface
- Student / parent / teacher account registration and login
- Class filters from Nursery to Grade 5
- Subject filters and lesson search
- Video-based lessons
- Interactive multiple-choice quizzes
- Saved quiz progress for signed-in users
- AI Buddy endpoint with age-appropriate system instructions
- Parent/teacher preview reminder for videos
- Password hashing and protected API routes

## Run in VS Code (Windows)
1. Install Node.js 18 or newer.
2. Extract this folder and open it in VS Code.
3. Open Terminal > New Terminal.
4. Run:
   ```bash
   npm install
   ```
5. Copy `.env.example` to `.env`.
6. Change `JWT_SECRET` in `.env` to a long random value.
7. Optional: add your own API key to `OPENAI_API_KEY` to enable live AI explanations. Never put the key in `public/app.js`.
8. Run:
   ```bash
   npm start
   ```
9. Open `http://localhost:5000` in Edge or Chrome.

## Demo flow
1. Click Sign in > Create an account.
2. Use a parent/guardian-managed email for a child account.
3. Select a class and explore lessons.
4. Open a lesson, watch the video and submit the quiz.
5. Sign in and view saved progress.
6. Ask AI Buddy a school-related question.

## Important notes before a real school deployment
This is a college-project starter, not a production child-safety platform.
- The sample lessons and YouTube video IDs are placeholders/examples. Review every video, replace unavailable IDs with teacher-approved videos, and check captions, language and age suitability.
- YouTube embeds can show platform branding or recommendations. For a controlled classroom experience, use school-approved hosting or a vetted education-video provider.
- The AI tutor is not a substitute for a teacher. Keep adult supervision and moderation.
- Do not collect children's addresses, phone numbers, photos, exact birth dates or unnecessary personal data. Have a parent/guardian manage accounts and consent.
- JSON storage is for local demonstration only. For deployment, migrate to PostgreSQL/MySQL/MongoDB, add validation, backups, audit logs, stronger session controls and role-based permissions.
- Add CSRF protection, secure cookies, HTTPS, content moderation, accessibility testing, and a privacy policy before public launch.
- The demo AI fallback is rule-based. Live AI requires a valid provider key and internet access.

## Project structure
```text
kids_ai_learning_hub/
├── data/                 # created automatically on first run
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── server.js
```
