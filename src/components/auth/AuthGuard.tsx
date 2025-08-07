import React from 'react';
import { View } from 'react-native';
import { useAppSelector } from '@/store/hooks';
import LoadingScreen from '@/components/LoadingScreen';
import { AppText } from '@/components/ui';

interface AuthGuardProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

const AuthGuard: React.FC<AuthGuardProps> = ({ children, fallback }) => {
  const { isAuthenticated, isLoading, connectionStatus } = useAppSelector(state => state.auth);

  // Show loading screen while checking authentication
  if (isLoading || connectionStatus === 'connecting') {
    return <LoadingScreen />;
  }

  // Show fallback or default message if not authenticated
  if (!isAuthenticated) {
    if (fallback) {
      return <>{fallback}</>;
    }

    return (
      <View className="flex-1 justify-center items-center p-4">
        <AppText variant="heading2" className="text-center mb-2">
          Authentication Required
        </AppText>
        <AppText className="text-neutrals100 text-center">
          Please log in to access this feature.
        </AppText>
      </View>
    );
  }

  return <>{children}</>;
};

export default AuthGuard;
