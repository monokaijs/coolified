import React, { useState, useEffect } from 'react';
import { View, ScrollView, Alert, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { z } from 'zod';
import { AppText } from '@/components/ui';
import AppInput from '@/components/ui/AppInput';
import AppButton from '@/components/ui/AppButton';
import Icon from '@/components/ui/Icon';
import { Switch } from 'react-native';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { createServerAsync, clearError } from '@/store/slices/serversSlice';
import { fetchPrivateKeysAsync } from '@/store/slices/privateKeysSlice';
import { CreateServerRequest } from '@/types/coolify';
import AuthGuard from '@/components/auth/AuthGuard';

const createServerSchema = z.object({
  name: z.string().min(1, 'Server name is required').max(255, 'Server name is too long'),
  description: z.string().max(500, 'Description is too long').optional(),
  ip: z.string().min(1, 'IP address is required').refine(
    (ip) => {
      // Basic IP validation (IPv4 or domain)
      const ipv4Regex = /^(\d{1,3}\.){3}\d{1,3}$/;
      const domainRegex = /^[a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9]\.[a-zA-Z]{2,}$/;
      return ipv4Regex.test(ip) || domainRegex.test(ip) || ip === 'localhost';
    },
    'Please enter a valid IP address or domain'
  ),
  port: z.number().min(1, 'Port must be greater than 0').max(65535, 'Port must be less than 65536'),
  user: z.string().min(1, 'Username is required'),
  private_key_uuid: z.string().optional(),
  is_build_server: z.boolean(),
});

type CreateServerFormData = z.infer<typeof createServerSchema>;

const CreateServerScreen: React.FC = () => {
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector(state => state.servers);
  const { privateKeys } = useAppSelector(state => state.privateKeys);

  const [formData, setFormData] = useState<CreateServerFormData>({
    name: '',
    description: '',
    ip: '',
    port: 22,
    user: 'root',
    private_key_uuid: '',
    is_build_server: false,
  });
  const [errors, setErrors] = useState<Partial<Record<keyof CreateServerFormData, string>>>({});

  // Fetch private keys when component mounts
  useEffect(() => {
    dispatch(clearError());
    dispatch(fetchPrivateKeysAsync());
  }, [dispatch]);

  const validateForm = (): boolean => {
    try {
      createServerSchema.parse(formData);
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors: Partial<Record<keyof CreateServerFormData, string>> = {};
        error.errors.forEach(err => {
          if (err.path[0]) {
            newErrors[err.path[0] as keyof CreateServerFormData] = err.message;
          }
        });
        setErrors(newErrors);
      }
      return false;
    }
  };

  const handleCreateServer = async () => {
    if (!validateForm()) return;

    try {
      const serverData: CreateServerRequest = {
        name: formData.name,
        description: formData.description || undefined,
        ip: formData.ip,
        port: formData.port,
        user: formData.user,
        private_key_uuid: formData.private_key_uuid || undefined,
        is_build_server: formData.is_build_server,
      };

      await dispatch(createServerAsync(serverData)).unwrap();
      
      Alert.alert(
        'Success',
        'Server added successfully! Coolify will now validate the connection.',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      // Error is handled by the Redux slice and displayed in the UI
      console.error('Create server failed:', error);
    }
  };

  const updateFormData = (field: keyof CreateServerFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <AuthGuard>
      <View className="flex-1 bg-background">
        <View className="flex-row items-center p-4 pt-safe-offset-4 border-b border-neutrals800">
          <Pressable
            onPress={() => navigation.goBack()}
            className="mr-4 p-2 -ml-2"
          >
            <Icon name="ArrowLeft" className="w-6 h-6 text-foreground" />
          </Pressable>
          <AppText variant="heading2">Add Server</AppText>
        </View>

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ padding: 16 }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="mb-6">
            <AppText className="text-neutrals300 text-center">
              Add a new server to deploy your applications. Make sure SSH access is configured.
            </AppText>
          </View>

          <View className="gap-4 mb-6">
            <AppInput
              label="Server Name"
              placeholder="Enter server name"
              value={formData.name}
              onChangeText={value => updateFormData('name', value)}
              errorText={errors.name}
              autoCapitalize="words"
              leftIcon={<Icon name="Server" className="w-5 h-5 text-neutrals100" />}
            />

            <AppInput
              label="Description (Optional)"
              placeholder="Enter server description"
              value={formData.description}
              onChangeText={value => updateFormData('description', value)}
              errorText={errors.description}
              multiline
              numberOfLines={2}
              textAlignVertical="top"
              leftIcon={<Icon name="FileText" className="w-5 h-5 text-neutrals100" />}
            />

            <AppInput
              label="IP Address or Domain"
              placeholder="192.168.1.100 or server.example.com"
              value={formData.ip}
              onChangeText={value => updateFormData('ip', value)}
              errorText={errors.ip}
              autoCapitalize="none"
              leftIcon={<Icon name="Globe" className="w-5 h-5 text-neutrals100" />}
            />

            <View className="flex-row gap-4">
              <View className="flex-1">
                <AppInput
                  label="SSH Port"
                  placeholder="22"
                  value={formData.port.toString()}
                  onChangeText={value => updateFormData('port', parseInt(value) || 22)}
                  errorText={errors.port}
                  keyboardType="numeric"
                  leftIcon={<Icon name="Hash" className="w-5 h-5 text-neutrals100" />}
                />
              </View>
              <View className="flex-1">
                <AppInput
                  label="Username"
                  placeholder="root"
                  value={formData.user}
                  onChangeText={value => updateFormData('user', value)}
                  errorText={errors.user}
                  autoCapitalize="none"
                  leftIcon={<Icon name="User" className="w-5 h-5 text-neutrals100" />}
                />
              </View>
            </View>

            {/* Private Key Selection */}
            <View>
              <AppText className="text-neutrals100 text-sm font-sans-medium mb-2">
                SSH Private Key (Optional)
              </AppText>
              <View className="bg-neutrals800 border border-neutrals700 rounded-lg p-3">
                {privateKeys.length === 0 ? (
                  <View className="flex-row items-center">
                    <Icon name="Key" className="w-5 h-5 text-neutrals400 mr-3" />
                    <AppText className="text-neutrals400 text-sm flex-1">
                      No private keys available. Add one in the Private Keys section.
                    </AppText>
                  </View>
                ) : (
                  <View>
                    <Pressable
                      onPress={() => updateFormData('private_key_uuid', '')}
                      className={`flex-row items-center p-2 rounded ${
                        !formData.private_key_uuid ? 'bg-primary/20' : ''
                      }`}
                    >
                      <Icon name="Key" className="w-5 h-5 text-neutrals100 mr-3" />
                      <AppText className="text-neutrals100">No private key (use password auth)</AppText>
                    </Pressable>
                    {privateKeys.map((key) => (
                      <Pressable
                        key={key.uuid}
                        onPress={() => updateFormData('private_key_uuid', key.uuid)}
                        className={`flex-row items-center p-2 rounded mt-1 ${
                          formData.private_key_uuid === key.uuid ? 'bg-primary/20' : ''
                        }`}
                      >
                        <Icon name="Key" className="w-5 h-5 text-neutrals100 mr-3" />
                        <View className="flex-1">
                          <AppText className="text-neutrals100">{key.name}</AppText>
                          {key.description && (
                            <AppText className="text-neutrals400 text-xs">{key.description}</AppText>
                          )}
                        </View>
                      </Pressable>
                    ))}
                  </View>
                )}
              </View>
            </View>

            {/* Build Server Toggle */}
            <View className="flex-row items-center justify-between bg-neutrals800 border border-neutrals700 rounded-lg p-4">
              <View className="flex-1 mr-4">
                <AppText className="text-neutrals100 font-sans-medium mb-1">
                  Build Server
                </AppText>
                <AppText className="text-neutrals400 text-sm">
                  Use this server for building applications (requires more resources)
                </AppText>
              </View>
              <Switch
                value={formData.is_build_server}
                onValueChange={value => updateFormData('is_build_server', value)}
                trackColor={{ false: '#374151', true: '#6366f1' }}
                thumbColor={formData.is_build_server ? '#ffffff' : '#9ca3af'}
              />
            </View>
          </View>

          {error && (
            <View className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
              <AppText className="text-red-400 text-sm font-sans-medium text-center">
                {error}
              </AppText>
            </View>
          )}

          <View className="gap-3">
            <AppButton
              variant="primary"
              onPress={handleCreateServer}
              disabled={isLoading}
            >
              {isLoading ? 'Adding Server...' : 'Add Server'}
            </AppButton>

            <AppButton
              variant="outline"
              onPress={() => navigation.goBack()}
              disabled={isLoading}
            >
              Cancel
            </AppButton>
          </View>

          <View className="mt-8 bg-neutrals900 p-4 rounded-lg">
            <View className="flex-row items-center mb-2">
              <Icon name="Info" className="w-5 h-5 text-blue-400 mr-2" />
              <AppText className="text-blue-400 font-sans-medium">
                Server Requirements
              </AppText>
            </View>
            <AppText className="text-neutrals300 text-sm leading-5">
              • SSH access with key-based or password authentication{'\n'}
              • Docker installed (Coolify can install it automatically){'\n'}
              • Minimum 1GB RAM, 2GB recommended{'\n'}
              • Network connectivity to your Coolify instance
            </AppText>
          </View>
        </ScrollView>
      </View>
    </AuthGuard>
  );
};

export default CreateServerScreen;
