'use server';

import { stripe } from '@/lib/stripe';
import { adminAuth } from '@/lib/firebase-admin';
import { db } from '@/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

// Create checkout session: ensures user has a Stripe customer ID before creating session.
export async function createCheckoutSession(priceId: string, token: string) {
    const decodedToken = await adminAuth.verifyIdToken(token);
    const uid = decodedToken.uid;

    const user = await db.query.users.findFirst({
        where: eq(users.id, uid),
    });

    if (!user) throw new Error('User not found');

    let customerId = user.stripeCustomerId;

    if (!customerId) {
        const customer = await stripe.customers.create({
            email: user.email,
            name: user.name || undefined,
            metadata: {
                firebaseUid: uid,
            },
        });
        customerId = customer.id;
        await db.update(users).set({ stripeCustomerId: customerId }).where(eq(users.id, uid));
    }

    const session = await stripe.checkout.sessions.create({
        customer: customerId,
        line_items: [{ price: priceId, quantity: 1 }],
        mode: 'subscription',
        success_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard?success=true`,
        cancel_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard?canceled=true`,
        metadata: {
            firebaseUid: uid,
        },
    });

    if (!session.url) throw new Error('Failed to create checkout session');

    redirect(session.url);
}

export async function createBillingPortalSession(token: string) {
    const decodedToken = await adminAuth.verifyIdToken(token);
    const uid = decodedToken.uid;

    const user = await db.query.users.findFirst({
        where: eq(users.id, uid),
    });

    if (!user || !user.stripeCustomerId) throw new Error('User or customer not found');

    const session = await stripe.billingPortal.sessions.create({
        customer: user.stripeCustomerId,
        return_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard`,
    });

    redirect(session.url);
}
