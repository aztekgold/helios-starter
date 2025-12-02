import { pgTable, varchar, boolean, timestamp } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
    id: varchar('id').primaryKey(), // Matches Firebase UID
    email: varchar('email').notNull().unique(),
    name: varchar('name'),
    stripeCustomerId: varchar('stripe_customer_id'), // Link to Stripe Customer
    stripeSubscriptionId: varchar('stripe_subscription_id'), // Active subscription ID
    isPro: boolean('is_pro').default(false),
    createdAt: timestamp('created_at').defaultNow(),
});
