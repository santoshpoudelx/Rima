This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

<<<<<<< Updated upstream
=======
## Backend API

Set `NEXT_PUBLIC_API_URL` in `.env.local` to the API origin. Use
`http://localhost:8080` for local backend development and
`https://api.rima.com.np` in production; see `.env.example`. Set the matching
value in the deployment environment before building the app.

## Firebase Authentication

Authentication is handled by the backend; no Firebase credentials are exposed
to the browser. Keep Firebase and Google OAuth credentials in the backend
environment only. Enable Email/Password, Google, and Anonymous providers in
Firebase Authentication. Email/password accounts receive a verification link,
and reset requests use Firebase's password-reset link. New email/password and
Google accounts request a welcome email from the backend; anonymous accounts
do not.

## CI

GitHub Actions checks dependency advisories, ESLint, TypeScript, and the
production build on pushes, pull requests, and a weekly schedule. Vercel handles
deployment separately.

>>>>>>> Stashed changes
## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
