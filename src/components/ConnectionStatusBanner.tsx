import React, { useEffect, useState } from 'react';
import { View, Animated } from 'react-native';
import { useAppSelector } from '@/store/hooks';
import { AppText } from '@/components/ui';
import Icon from '@/components/ui/Icon';

/**
 * ConnectionStatusBanner component that shows temporary connection status messages
 * Appears at the top of the screen when connection status changes
 */
const ConnectionStatusBanner: React.FC = () => {
  const { connectionStatus, error } = useAppSelector(state => state.auth);
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState('');
  const [type, setType] = useState<'success' | 'error' | 'warning'>('success');
  const slideAnim = new Animated.Value(-100);

  useEffect(() => {
    let newMessage = '';
    let newType: 'success' | 'error' | 'warning' = 'success';
    let shouldShow = false;

    switch (connectionStatus) {
      case 'connected':
        newMessage = 'Connected to Coolify server';
        newType = 'success';
        shouldShow = true;
        break;
      case 'failed':
        newMessage = error || 'Connection failed';
        newType = 'error';
        shouldShow = true;
        break;
      case 'connecting':
        newMessage = 'Connecting to server...';
        newType = 'warning';
        shouldShow = false; // Don't show connecting state
        break;
      default:
        shouldShow = false;
    }

    if (shouldShow && newMessage !== message) {
      setMessage(newMessage);
      setType(newType);
      showBanner();
    }
  }, [connectionStatus, error]);

  const showBanner = () => {
    setVisible(true);
    
    // Slide down
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();

    // Auto hide after 3 seconds
    setTimeout(() => {
      hideBanner();
    }, 3000);
  };

  const hideBanner = () => {
    // Slide up
    Animated.timing(slideAnim, {
      toValue: -100,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setVisible(false);
    });
  };

  if (!visible) {
    return null;
  }

  const getBannerStyle = () => {
    switch (type) {
      case 'success':
        return 'bg-green500/90';
      case 'error':
        return 'bg-red-500/90';
      case 'warning':
        return 'bg-yellow-500/90';
      default:
        return 'bg-neutrals800/90';
    }
  };

  const getIconName = () => {
    switch (type) {
      case 'success':
        return 'CheckCircle';
      case 'error':
        return 'XCircle';
      case 'warning':
        return 'AlertCircle';
      default:
        return 'Info';
    }
  };

  return (
    <Animated.View
      style={{
        transform: [{ translateY: slideAnim }],
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
      }}
      className={`${getBannerStyle()} px-4 py-3 flex-row items-center`}
    >
      <Icon 
        name={getIconName() as any} 
        className="w-5 h-5 text-white mr-3" 
      />
      <AppText className="text-white text-sm font-sans-medium flex-1">
        {message}
      </AppText>
    </Animated.View>
  );
};

export default ConnectionStatusBanner;
