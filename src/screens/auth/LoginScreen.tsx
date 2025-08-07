import React, {useState} from 'react';
import {Alert, Pressable, Text, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {z} from 'zod';
import AuthContainer from '@/components/auth/AuthContainer';
import AppInput from '@/components/ui/AppInput';
import AppButton from '@/components/ui/AppButton';
import Icon from '@/components/ui/Icon';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { loginAsync, clearError } from '@/store/slices/authSlice';
import { coolifyApi } from '@/services';

const loginSchema = z.object({
  server_url: z.string().url('Please enter a valid server URL'),
  api_token: z.string().min(1, 'API token is required'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginScreen() {
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const { isLoading, error, isAuthenticated } = useAppSelector(state => state.auth);

  const [formData, setFormData] = useState<LoginFormData>({
    server_url: '',
    api_token: '',
  });
  const [errors, setErrors] = useState<Partial<LoginFormData>>({});
  const [showToken, setShowToken] = useState(false);

  // Navigate to main screen if already authenticated
  React.useEffect(() => {
    if (isAuthenticated) {
      navigation.navigate('Main');
    }
  }, [isAuthenticated, navigation]);

  // Clear error when component mounts
  React.useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const validateForm = (): boolean => {
    try {
      loginSchema.parse(formData);
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors: Partial<LoginFormData> = {};
        error.errors.forEach(err => {
          if (err.path[0]) {
            newErrors[err.path[0] as keyof LoginFormData] = err.message;
          }
        });
        setErrors(newErrors);
      }
      return false;
    }
  };

  const handleLogin = async () => {
    if (!validateForm()) return;

    try {
      await dispatch(loginAsync(formData)).unwrap();
      // Navigation will happen automatically via useEffect when isAuthenticated becomes true
    } catch (error) {
      // Error is handled by the Redux slice and displayed in the UI
      console.error('Login failed:', error);
    }
  };

  const handleTestConnection = async () => {
    if (!formData.server_url || !formData.api_token) {
      Alert.alert('Error', 'Please enter both server URL and API token first');
      return;
    }

    try {
      // Initialize the API service temporarily for testing
      coolifyApi.initialize(formData);
      const result = await coolifyApi.testConnection();

      Alert.alert(
        result.success ? 'Connection Test Successful' : 'Connection Test Failed',
        JSON.stringify(result.details, null, 2),
        [{ text: 'OK' }]
      );
    } catch (error: any) {
      Alert.alert('Connection Test Failed', error.message || 'Unknown error');
    }
  };

  const updateFormData = (field: keyof LoginFormData, value: string) => {
    setFormData(prev => ({...prev, [field]: value}));
    if (errors[field]) {
      setErrors(prev => ({...prev, [field]: undefined}));
    }
  };

  return (
    <AuthContainer>
      <View className="flex-1 justify-center">
        <View className="mb-8">
          <Text className="text-3xl font-sans-bold text-foreground text-center mb-2">
            Connect to Coolify
          </Text>
          <Text className="text-base font-sans-regular text-neutrals100 text-center">
            Enter your Coolify server details and API token
          </Text>
        </View>

        <View className="gap-4 mb-6">
          <AppInput
            label="Server URL"
            placeholder="https://your-coolify-server.com"
            value={formData.server_url}
            onChangeText={value => updateFormData('server_url', value)}
            errorText={errors.server_url}
            keyboardType="url"
            autoCapitalize="none"
            autoComplete="url"
            leftIcon={<Icon name="Server" className="w-5 h-5 text-neutrals100"/>}
          />

          <AppInput
            label="API Token"
            placeholder="Enter your Coolify API token"
            value={formData.api_token}
            onChangeText={value => updateFormData('api_token', value)}
            errorText={errors.api_token}
            secureTextEntry={!showToken}
            autoCapitalize="none"
            leftIcon={<Icon name="Key" className="w-5 h-5 text-neutrals100"/>}
            rightIcon={
              <Pressable onPress={() => setShowToken(!showToken)}>
                <Icon
                  name={showToken ? 'EyeOff' : 'Eye'}
                  className="w-5 h-5 text-neutrals100"
                />
              </Pressable>
            }
          />
        </View>

        {error && (
          <View className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
            <Text className="text-red-400 text-sm font-sans-medium text-center">
              {error}
            </Text>
          </View>
        )}

        <AppButton
          variant="primary"
          onPress={handleLogin}
          disabled={isLoading}
          className="mb-3">
          {isLoading ? 'Connecting...' : 'Connect to Coolify'}
        </AppButton>

        <AppButton
          variant="outline"
          onPress={handleTestConnection}
          disabled={isLoading}
          className="mb-6">
          Test Connection
        </AppButton>

        <View className="bg-neutrals900 p-4 rounded-lg">
          <Text className="text-neutrals100 font-sans-medium text-sm mb-2">
            How to get your API token:
          </Text>
          <Text className="text-neutrals300 font-sans-regular text-xs leading-5">
            1. Go to your Coolify dashboard{'\n'}
            2. Navigate to Keys & Tokens → API tokens{'\n'}
            3. Click "Create New Token"{'\n'}
            4. Copy the generated token and paste it above
          </Text>
        </View>
      </View>
    </AuthContainer>
  );
}
