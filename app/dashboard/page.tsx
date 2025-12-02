'use client';

import { useAuth } from '@/components/providers/auth-provider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { createCheckoutSession, createBillingPortalSession } from '@/actions/stripe-actions';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';

export default function DashboardPage() {
    const { user, loading, isPro } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !user) {
            router.push('/');
        }
    }, [user, loading, router]);

    if (loading || !user) {
        return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
    }

    const handleSubscribe = async () => {
        try {
            const token = await user.getIdToken();
            // Replace with your actual price ID from Stripe Dashboard
            const priceId = process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_PRO_MONTHLY || 'price_12345';
            await createCheckoutSession(priceId, token);
        } catch (error) {
            console.error('Subscription error:', error);
        }
    };

    const handleManageBilling = async () => {
        try {
            const token = await user.getIdToken();
            await createBillingPortalSession(token);
        } catch (error) {
            console.error('Billing portal error:', error);
        }
    };

    return (
        <div className="container mx-auto py-10 px-8">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold">Dashboard</h1>
                <div className="flex gap-4 items-center">
                    <span>{user.email}</span>
                    <Button variant="outline" onClick={() => signOut(auth)}>Sign Out</Button>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Subscription Status</CardTitle>
                        <CardDescription>Manage your subscription</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold mb-4">
                            {isPro ? 'Pro Plan' : 'Free Plan'}
                        </div>
                        {isPro ? (
                            <Button onClick={handleManageBilling}>Manage Subscription</Button>
                        ) : (
                            <Button onClick={handleSubscribe}>Upgrade to Pro</Button>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Pro Features</CardTitle>
                        <CardDescription>Exclusive content for Pro users</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {isPro ? (
                            <div className="text-green-600 font-medium">
                                You have access to all Pro features!
                            </div>
                        ) : (
                            <div className="text-gray-500">
                                Upgrade to unlock Pro features.
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
