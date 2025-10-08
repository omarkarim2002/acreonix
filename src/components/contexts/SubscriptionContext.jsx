import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { UserSubscription } from '@/api/entities';

const SubscriptionContext = createContext();

export const useSubscription = () => {
  const context = useContext(SubscriptionContext);
  if (!context) {
    throw new Error('useSubscription must be used within a SubscriptionProvider');
  }
  return context;
};

export const SubscriptionProvider = ({ children }) => {
  const [subscription, setSubscription] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);

  const loadSubscription = async () => {
    try {
      const user = await User.me();
      setCurrentUser(user);
      
      // Super admin bypass
      if (user.email === 'okarim424@gmail.com') {
        setSubscription({
          subscription_tier: 'enterprise',
          subscription_status: 'active',
          properties_limit: 999999,
          tenants_limit: 999999,
          has_financial_access: true,
          has_analytics_access: true,
          has_api_access: true,
          is_admin: true
        });
        setIsLoading(false);
        return;
      }

      const subscriptions = await UserSubscription.filter({ user_email: user.email });
      if (subscriptions.length > 0) {
        const userSubscription = subscriptions[0];
        
        // Check if trial has expired
        if (userSubscription.subscription_status === 'trial' && userSubscription.trial_end_date) {
          const trialEnd = new Date(userSubscription.trial_end_date);
          const now = new Date();
          
          if (now > trialEnd) {
            // Trial expired, update status
            const updatedSub = await UserSubscription.update(userSubscription.id, {
              subscription_status: 'inactive'
            });
            setSubscription(updatedSub);
          } else {
            setSubscription(userSubscription);
          }
        } else {
          setSubscription(userSubscription);
        }
      } else {
        setSubscription(null);
      }
    } catch (error) {
      console.error('Error loading subscription:', error);
      setSubscription(null);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadSubscription();
  }, []);

  const hasFeatureAccess = (feature) => {
    if (!subscription) return false;
    if (subscription.is_admin) return true;
    if (subscription.subscription_status !== 'active' && subscription.subscription_status !== 'trial') return false;
    
    switch (feature) {
      case 'financial_statements':
        return subscription.has_financial_access;
      case 'analytics':
        return subscription.has_analytics_access;
      case 'api_access':
        return subscription.has_api_access;
      default:
        return true;
    }
  };

  const canAddProperty = (currentCount) => {
    if (!subscription) return false;
    if (subscription.is_admin) return true;
    return currentCount < subscription.properties_limit;
  };

  const canAddTenant = (currentCount) => {
    if (!subscription) return false;
    if (subscription.is_admin) return true;
    return currentCount < subscription.tenants_limit;
  };

  const isSubscriptionActive = () => {
    if (!subscription) return false;
    if (subscription.is_admin) return true;
    return subscription.subscription_status === 'active' || subscription.subscription_status === 'trial';
  };

  return (
    <SubscriptionContext.Provider value={{
      subscription,
      currentUser,
      isLoading,
      hasFeatureAccess,
      canAddProperty,
      canAddTenant,
      isSubscriptionActive,
      reloadSubscription: loadSubscription
    }}>
      {children}
    </SubscriptionContext.Provider>
  );
};