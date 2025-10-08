import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { UserSubscription } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
    Crown, 
    Building2, 
    Users, 
    DollarSign, 
    BarChart3, 
    Check,
    Star,
    Zap
} from 'lucide-react';
import { createPageUrl } from '@/utils';

const subscriptionPlans = {
    basic: {
        name: 'Basic',
        price: 29,
        currency: 'USD',
        interval: 'month',
        description: 'Perfect for individual landlords',
        features: [
            'Up to 5 properties',
            'Up to 15 tenants',
            'Basic reporting',
            'Maintenance tracking',
            'Email support'
        ],
        limits: {
            properties: 5,
            tenants: 15,
            financial_access: false,
            analytics_access: false,
            api_access: false
        },
        popular: false
    },
    professional: {
        name: 'Professional', 
        price: 79,
        currency: 'USD',
        interval: 'month',
        description: 'Ideal for growing property businesses',
        features: [
            'Up to 25 properties',
            'Up to 100 tenants',
            'Full financial statements',
            'Advanced analytics',
            'Priority support',
            'API access'
        ],
        limits: {
            properties: 25,
            tenants: 100,
            financial_access: true,
            analytics_access: true,
            api_access: false
        },
        popular: true
    },
    enterprise: {
        name: 'Enterprise',
        price: 149,
        currency: 'USD', 
        interval: 'month',
        description: 'For large property management companies',
        features: [
            'Unlimited properties',
            'Unlimited tenants',
            'Full financial suite',
            'Advanced analytics & AI',
            'Dedicated support',
            'Full API access',
            'Custom integrations'
        ],
        limits: {
            properties: 999999,
            tenants: 999999,
            financial_access: true,
            analytics_access: true,
            api_access: true
        },
        popular: false
    }
};

export default function SubscriptionLanding() {
    const [currentUser, setCurrentUser] = useState(null);
    const [subscription, setSubscription] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedPlan, setSelectedPlan] = useState('professional');

    useEffect(() => {
        loadUserData();
    }, []);

    const loadUserData = async () => {
        try {
            const user = await User.me();
            setCurrentUser(user);
            
            // Check if user already has a subscription
            const existingSubscriptions = await UserSubscription.filter({ user_email: user.email });
            if (existingSubscriptions.length > 0) {
                setSubscription(existingSubscriptions[0]);
            }
        } catch (error) {
            console.error('Error loading user data:', error);
        }
        setIsLoading(false);
    };

    const startFreeTrial = async () => {
        if (!currentUser) return;
        
        try {
            const trialStart = new Date();
            const trialEnd = new Date();
            trialEnd.setDate(trialEnd.getDate() + 14);
            
            const newSubscription = await UserSubscription.create({
                user_email: currentUser.email,
                subscription_tier: 'free_trial',
                subscription_status: 'trial',
                trial_start_date: trialStart.toISOString().split('T')[0],
                trial_end_date: trialEnd.toISOString().split('T')[0],
                properties_limit: 3,
                tenants_limit: 10,
                has_financial_access: true,
                has_analytics_access: true,
                has_api_access: false
            });
            
            setSubscription(newSubscription);
            // Redirect to dashboard
            window.location.href = createPageUrl('Dashboard');
        } catch (error) {
            console.error('Error starting trial:', error);
        }
    };

    const selectPlan = async (planKey) => {
        if (!currentUser) return;
        
        const plan = subscriptionPlans[planKey];
        // For now, we'll simulate the subscription creation
        // In a real implementation, this would integrate with Stripe
        
        try {
            const subscriptionData = {
                user_email: currentUser.email,
                subscription_tier: planKey,
                subscription_status: 'active',
                subscription_start_date: new Date().toISOString().split('T')[0],
                properties_limit: plan.limits.properties,
                tenants_limit: plan.limits.tenants,
                has_financial_access: plan.limits.financial_access,
                has_analytics_access: plan.limits.analytics_access,
                has_api_access: plan.limits.api_access,
                monthly_price: plan.price * 100, // Store in cents
                currency: plan.currency
            };
            
            const newSubscription = await UserSubscription.create(subscriptionData);
            setSubscription(newSubscription);
            
            // Redirect to dashboard
            window.location.href = createPageUrl('Dashboard');
        } catch (error) {
            console.error('Error creating subscription:', error);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (subscription && subscription.subscription_status === 'active') {
        // User already has active subscription, redirect to dashboard
        window.location.href = createPageUrl('Dashboard');
        return null;
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
            <div className="max-w-7xl mx-auto px-4 py-12">
                {/* Header */}
                <div className="text-center mb-12">
                    <div className="flex items-center justify-center gap-3 mb-4">
                        <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/2dace294d_EnlargedIconOnly.png" alt="Acreonix Logo" className="w-12 h-12 rounded-lg shadow-md" />
                        <h1 className="text-4xl font-bold text-slate-800">Welcome to Acreonix</h1>
                    </div>
                    <p className="text-xl text-slate-600 mb-2">Professional Property Management Made Simple</p>
                    <p className="text-lg text-slate-500">Choose your plan to get started</p>
                </div>

                {/* Free Trial CTA */}
                <div className="text-center mb-12">
                    <Card className="max-w-2xl mx-auto bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
                        <CardContent className="p-8">
                            <div className="flex items-center justify-center gap-3 mb-4">
                                <Star className="w-8 h-8 text-green-600" />
                                <h2 className="text-2xl font-bold text-green-800">Start Your Free Trial</h2>
                            </div>
                            <p className="text-green-700 mb-6">
                                Get full access to all Professional features for 14 days. No credit card required.
                            </p>
                            <Button 
                                onClick={startFreeTrial}
                                size="lg"
                                className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 text-lg"
                            >
                                <Zap className="w-5 h-5 mr-2" />
                                Start 14-Day Free Trial
                            </Button>
                        </CardContent>
                    </Card>
                </div>

                {/* Pricing Plans */}
                <div className="grid md:grid-cols-3 gap-8 mb-12">
                    {Object.entries(subscriptionPlans).map(([key, plan]) => (
                        <Card key={key} className={`relative transition-all duration-200 hover:shadow-xl ${
                            plan.popular 
                                ? 'border-2 border-blue-500 shadow-lg scale-105' 
                                : 'border-slate-200 hover:border-blue-300'
                        }`}>
                            {plan.popular && (
                                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                                    <Badge className="bg-blue-600 text-white px-4 py-1">
                                        <Crown className="w-4 h-4 mr-1" />
                                        Most Popular
                                    </Badge>
                                </div>
                            )}
                            
                            <CardHeader className="text-center pb-4">
                                <CardTitle className="text-2xl font-bold text-slate-800">
                                    {plan.name}
                                </CardTitle>
                                <div className="mt-4">
                                    <span className="text-4xl font-bold text-slate-800">
                                        ${plan.price}
                                    </span>
                                    <span className="text-slate-500 ml-2">/month</span>
                                </div>
                                <p className="text-slate-600 mt-2">{plan.description}</p>
                            </CardHeader>
                            
                            <CardContent className="pt-0">
                                <ul className="space-y-3 mb-6">
                                    {plan.features.map((feature, index) => (
                                        <li key={index} className="flex items-center gap-3">
                                            <Check className="w-5 h-5 text-green-600 flex-shrink-0" />
                                            <span className="text-slate-700">{feature}</span>
                                        </li>
                                    ))}
                                </ul>
                                
                                <Button 
                                    onClick={() => selectPlan(key)}
                                    className={`w-full ${
                                        plan.popular 
                                            ? 'bg-blue-600 hover:bg-blue-700' 
                                            : 'bg-slate-600 hover:bg-slate-700'
                                    }`}
                                >
                                    Choose {plan.name}
                                </Button>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Features Overview */}
                <div className="grid md:grid-cols-4 gap-6 mb-12">
                    <Card className="text-center p-6">
                        <Building2 className="w-12 h-12 text-blue-600 mx-auto mb-4" />
                        <h3 className="font-semibold text-slate-800 mb-2">Property Management</h3>
                        <p className="text-sm text-slate-600">Manage unlimited properties with ease</p>
                    </Card>
                    <Card className="text-center p-6">
                        <Users className="w-12 h-12 text-green-600 mx-auto mb-4" />
                        <h3 className="font-semibold text-slate-800 mb-2">Tenant Portal</h3>
                        <p className="text-sm text-slate-600">Give tenants direct access to their information</p>
                    </Card>
                    <Card className="text-center p-6">
                        <DollarSign className="w-12 h-12 text-amber-600 mx-auto mb-4" />
                        <h3 className="font-semibold text-slate-800 mb-2">Financial Tracking</h3>
                        <p className="text-sm text-slate-600">Complete income and expense management</p>
                    </Card>
                    <Card className="text-center p-6">
                        <BarChart3 className="w-12 h-12 text-purple-600 mx-auto mb-4" />
                        <h3 className="font-semibold text-slate-800 mb-2">Analytics</h3>
                        <p className="text-sm text-slate-600">Powerful insights and reporting</p>
                    </Card>
                </div>
            </div>
        </div>
    );
}