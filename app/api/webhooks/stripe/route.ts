import { stripe } from '@/lib/stripe';
import { db } from '@/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import Stripe from 'stripe';

export async function POST(req: Request) {
    const body = await req.text();
    const signature = (await headers()).get('Stripe-Signature') as string;

    let event: Stripe.Event;

    try {
        event = stripe.webhooks.constructEvent(
            body,
            signature,
            process.env.STRIPE_WEBHOOK_SECRET!
        );
    } catch (error: any) {
        return new NextResponse(`Webhook Error: ${error.message}`, { status: 400 });
    }

    const session = event.data.object as Stripe.Checkout.Session;

    if (event.type === 'checkout.session.completed') {
        const subscription = await stripe.subscriptions.retrieve(session.subscription as string);
        const firebaseUid = session.metadata?.firebaseUid;

        if (firebaseUid) {
            await db.update(users).set({
                stripeSubscriptionId: subscription.id,
                isPro: true,
            }).where(eq(users.id, firebaseUid));
        }
    }

    if (event.type === 'customer.subscription.updated') {
        const subscription = event.data.object as Stripe.Subscription;
        const firebaseUid = subscription.metadata?.firebaseUid; // Note: Metadata might not be on subscription object directly unless copied. 
        // Better to find user by stripeCustomerId

        const customerId = subscription.customer as string;

        // We need to find the user by stripeCustomerId
        const user = await db.query.users.findFirst({
            where: eq(users.stripeCustomerId, customerId)
        });

        if (user) {
            const isPro = subscription.status === 'active' || subscription.status === 'trialing';
            await db.update(users).set({
                isPro,
                stripeSubscriptionId: subscription.id
            }).where(eq(users.id, user.id));
        }
    }

    if (event.type === 'customer.subscription.deleted') {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = subscription.customer as string;

        const user = await db.query.users.findFirst({
            where: eq(users.stripeCustomerId, customerId)
        });

        if (user) {
            await db.update(users).set({
                isPro: false,
                stripeSubscriptionId: null
            }).where(eq(users.id, user.id));
        }
    }

    return new NextResponse(null, { status: 200 });
}
