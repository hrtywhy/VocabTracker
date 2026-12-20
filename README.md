# VocabTracker

VocabTracker is an advanced vocabulary tracking application designed to help users master new words, specifically tailored for IELTS Academic preparation and general language enhancement. It leverages Spaced Repetition Systems (SRS) and Artificial Intelligence to streamline the learning process.

## Features

-   **Dashboard Overview**: Visualize your progress with statistics on words learned, mastery levels, and upcoming reviews.
-   **AI-Powered Auto-Fill**: Automatically generate meanings, contextual usage examples, synonyms, antonyms, CEFR levels, and topics for new words using integrated AI (Claude 3.5 Sonnet / GPT via Puter.js and Google Gemini).
-   **Spaced Repetition System (SRS)**: Smart practice mode that schedules reviews based on your performance (Easy, Hard, Fail) to ensure long-term retention.
-   **Practice Mode**: Interactive flashcards with a beautiful Batik-themed interface for engaging review sessions.
-   **IELTS Practice Lab**: Reading, Listening (browser text-to-speech), Grammar and Writing sets with scoring, explanations and AI band feedback.
-   **Speaking Lab**: Record or type answers to Part 1/2/3 prompts and get an AI transcript, four criteria and a speaking band.
-   **Mistakes Book**: Every wrong practice answer is saved automatically; retry them and they disappear once answered correctly.
-   **Band Trend**: Chart of Reading, Listening, Grammar, Writing and Speaking bands over time.
-   **Learn Roadmap & Mini Mock Test**: Eight guided lessons plus a staged Listening → Reading → Writing mock with band estimates.
-   **Bulk Import**: Paste up to 30 words, let AI fill the details, then save them all to the bank at once.
-   **Installable PWA**: Add to home screen, offline fallback page and cached practice pages.
-   **Cloud Study Sync**: Study plan, streak, activity, scores, lessons and mistakes sync to the signed-in user's Firestore data.
-   **Vocabulary Bank**: A comprehensive table view to manage, search, filter, and edit your vocabulary collection.
-   **Secure Authentication**: User accounts managed via Firebase Authentication (Google Sign-In & Email/Password).

## Tech Stack

-   **Framework**: [Next.js 15](https://nextjs.org/) (App Router)
-   **Language**: [TypeScript](https://www.typescriptlang.org/)
-   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
-   **UI Components**: [Shadcn UI](https://ui.shadcn.com/) & [Lucide React](https://lucide.dev/)
-   **Backend & Auth**: [Firebase](https://firebase.google.com/) (Auth, Firestore)
-   **AI Integration**:
    -   **Client-side**: [Puter.js](https://puter.com/) (Claude 3.5 Sonnet, GPT-4o)
    -   **Server-side**: Google Gemini API (Flash models)

## Getting Started

### Prerequisites

-   Node.js (v18 or higher)
-   npm or yarn
-   A Firebase project with Authentication and Firestore enabled.
-   (Optional) A Google Gemini API Key if using server-side generation features.

### Installation

1.  **Clone the repository:**

    ```bash
    git clone https://github.com/hrtywhy/VocabTracker.git
    cd VocabTracker
    ```

2.  **Install dependencies:**

    ```bash
    npm install
    ```

3.  **Configure Environment Variables:**

    Create a `.env.local` file in the root directory and add your Firebase and API credentials:

    ```env
    NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
    NEXT_PUBLIC_FIREBASE_DATABASE_URL=https://your_project_id.firebaseio.com
    NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
    NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
    NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id

    # Server-side AI (Optional)
    GEMINI_API_KEY=your_gemini_api_key
    ```

4.  **Run the development server:**

    ```bash
    npm run dev
    ```

5.  **Open the app:**

    Visit [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

-   `src/app`: Next.js App Router pages and layouts.
-   `src/components`: Reusable UI components (Shadcn) and feature-specific components (`login-form`, `vocab-data-table`).
-   `src/lib`: Utility functions (`firebase.ts`, `srs.ts`, `utils.ts`).
-   `src/services`: Service layer for Firestore operations (`vocabService.ts`).
-   `src/types`: TypeScript type definitions.
-   `scripts`: Utility scripts for maintenance and data import/export.

## License

This project is open-source and available under the [MIT License](LICENSE).

## Production checklist (security fixes, Dec 2026)

1. **Firestore rules**: deploy the rules in `firestore.rules` with `firebase deploy --only firestore:rules`, then confirm in the Firebase console that the live rules match.
2. **Email verification**: Firebase console → Authentication → Templates → check the verification and password-reset emails, and add your domain under Authentication → Settings → Authorized domains.
3. **AI usage limits**: create a KV namespace in Cloudflare (Workers & Pages → KV) and bind it to this Pages project as `RATE_LIMIT_KV` (Settings → Bindings), for both Production and Preview. Without it, limits fall back to a per-instance memory counter. Limits live in `src/lib/server-auth.ts` (`LIMITS`).
4. **Optional env vars** (Pages → Settings → Variables): `NEXT_PUBLIC_CONTACT_EMAIL` (shown on Contact, Privacy and Terms), `NEXT_PUBLIC_SITE_URL` (when you move to a custom domain).
5. **Security headers** are in `public/_headers`. The CSP starts as `Content-Security-Policy-Report-Only`; after a week with no unexpected violations in the browser console, rename it to `Content-Security-Policy`.
6. **robots.txt**: if Cloudflare's "Managed robots.txt" is on for the zone, it replaces the app's `robots.txt`; turn it off to use the app's rules.
