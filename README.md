# Helios-Starter: Next.js SaaS Template

Helios-Starter provides a solid, extensible foundation for building modern SaaS applications. It is designed to be modular, high-performance, and straightforward for developers to understand and extend.

This template includes a best-in-class stack built to scale efficiently from early prototypes to production workloads.

## 1. Technical Stack Overview

### Framework
**Next.js (App Router, TypeScript)**
Full-stack application framework with hybrid rendering (SSR/RSC) and excellent performance characteristics.

### Database
**Neon (Postgres)**
Serverless Postgres with automatic scaling, fast cold starts, and pgvector support.

### ORM
**Drizzle ORM**
Type-safe schema management and querying with near-zero overhead.

### Authentication
**Firebase Auth**
User identity and social login with a generous free tier (up to ~50k MAU).

### Billing
**Stripe**
Subscription management and payment processing via webhooks.

### Monitoring
**Sentry**
Error tracking and real-time alerting.

### Email
**Resend**
Transactional email with React-based templates.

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

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
