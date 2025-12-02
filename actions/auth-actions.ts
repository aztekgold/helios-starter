'use server';

import { adminAuth } from '@/lib/firebase-admin';
import { db } from '@/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { Resend } from 'resend';
import WelcomeEmail from '@/emails/welcome-email';

const resend = new Resend(process.env.RESEND_API_KEY);

// Upsert user: handles both new user creation (with welcome email) and existing user updates.
export async function syncFirebaseUser(token: string) {
    try {
        const decodedToken = await adminAuth.verifyIdToken(token);
        const { uid, email, name } = decodedToken;

        if (!email) throw new Error('Email is required');

        const existingUser = await db.query.users.findFirst({
            where: eq(users.id, uid),
        });

        if (!existingUser) {
            // New user - INSERT
            await db.insert(users).values({
                id: uid,
                email,
                name: name || '',
                isPro: false,
            });

            // Send Welcome Email
            if (process.env.RESEND_API_KEY) {
                await resend.emails.send({
                    from: 'Gravity <onboarding@resend.dev>',
                    to: email,
                    subject: 'Welcome to Gravity!',
                    react: WelcomeEmail({ name: name || 'User' }),
                });
            }
        } else {
            // Existing user - UPDATE
            await db.update(users)
                .set({ email, name: name || existingUser.name })
                .where(eq(users.id, uid));
        }

        return await db.query.users.findFirst({
            where: eq(users.id, uid),
        });
    } catch (error) {
        console.error('Error syncing user:', error);
        throw new Error('Failed to sync user');
    }
}
