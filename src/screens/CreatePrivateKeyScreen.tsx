import React, { useState } from 'react';
import { View, ScrollView, Alert, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { z } from 'zod';
import { AppText } from '@/components/ui';
import AppInput from '@/components/ui/AppInput';
import AppButton from '@/components/ui/AppButton';
import Icon from '@/components/ui/Icon';
import { Switch } from 'react-native';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { createPrivateKeyAsync, clearError } from '@/store/slices/privateKeysSlice';
import { CreatePrivateKeyRequest } from '@/types/coolify';
import AuthGuard from '@/components/auth/AuthGuard';

const createPrivateKeySchema = z.object({
  name: z.string().min(1, 'Key name is required').max(255, 'Key name is too long'),
  description: z.string().max(500, 'Description is too long').optional(),
  private_key: z.string().min(1, 'Private key is required').refine(
    (key) => {
      // Basic validation for SSH private key format
      return key.includes('-----BEGIN') && key.includes('-----END');
    },
    'Please enter a valid SSH private key'
  ),
  is_git_related: z.boolean(),
});

type CreatePrivateKeyFormData = z.infer<typeof createPrivateKeySchema>;

const CreatePrivateKeyScreen: React.FC = () => {
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector(state => state.privateKeys);

  const [formData, setFormData] = useState<CreatePrivateKeyFormData>({
    name: '',
    description: '',
    private_key: '',
    is_git_related: false,
  });
  const [errors, setErrors] = useState<Partial<Record<keyof CreatePrivateKeyFormData, string>>>({});
  const [showPrivateKey, setShowPrivateKey] = useState(false);

  // Clear error when component mounts
  React.useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const validateForm = (): boolean => {
    try {
      createPrivateKeySchema.parse(formData);
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors: Partial<Record<keyof CreatePrivateKeyFormData, string>> = {};
        error.errors.forEach(err => {
          if (err.path[0]) {
            newErrors[err.path[0] as keyof CreatePrivateKeyFormData] = err.message;
          }
        });
        setErrors(newErrors);
      }
      return false;
    }
  };

  const handleCreatePrivateKey = async () => {
    if (!validateForm()) return;

    try {
      const privateKeyData: CreatePrivateKeyRequest = {
        name: formData.name,
        description: formData.description || undefined,
        private_key: formData.private_key,
        is_git_related: formData.is_git_related,
      };

      await dispatch(createPrivateKeyAsync(privateKeyData)).unwrap();

      Alert.alert(
        'Success',
        'Private key added successfully!',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      // Error is handled by the Redux slice and displayed in the UI
      console.error('Create private key failed:', error);
    }
  };

  const updateFormData = (field: keyof CreatePrivateKeyFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handlePasteExample = () => {
    const exampleKey = `-----BEGIN OPENSSH PRIVATE KEY-----
b3BlbnNzaC1rZXktdjEAAAAABG5vbmUAAAAEbm9uZQAAAAAAAAABAAAAFwAAAAdzc2gtcn
NhAAAAAwEAAQAAAQEA... (your actual private key content here)
-----END OPENSSH PRIVATE KEY-----`;

    Alert.alert(
      'Example Format',
      'This is the expected format for SSH private keys. Replace this with your actual private key.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Use Example',
          onPress: () => updateFormData('private_key', exampleKey),
        },
      ]
    );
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
          <AppText variant="heading2">Add Private Key</AppText>
        </View>

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ padding: 16 }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="mb-6">
            <AppText className="text-neutrals300 text-center">
              Add an SSH private key for secure server authentication without passwords.
            </AppText>
          </View>

          <View className="gap-4 mb-6">
            <AppInput
              label="Key Name"
              placeholder="Enter a name for this key"
              value={formData.name}
              onChangeText={value => updateFormData('name', value)}
              errorText={errors.name}
              autoCapitalize="words"
              leftIcon={<Icon name="Key" className="w-5 h-5 text-neutrals100" />}
            />

            <AppInput
              label="Description (Optional)"
              placeholder="Enter key description"
              value={formData.description}
              onChangeText={value => updateFormData('description', value)}
              errorText={errors.description}
              multiline
              numberOfLines={2}
              textAlignVertical="top"
              leftIcon={<Icon name="FileText" className="w-5 h-5 text-neutrals100" />}
            />

            <View>
              <View className="flex-row items-center justify-between mb-2">
                <AppText className="text-neutrals100 text-sm font-sans-medium">
                  Private Key
                </AppText>
                <View className="flex-row gap-2">
                  <Pressable
                    onPress={handlePasteExample}
                    className="px-3 py-1 bg-neutrals800 rounded"
                  >
                    <AppText className="text-neutrals300 text-xs">Example</AppText>
                  </Pressable>
                  <Pressable
                    onPress={() => setShowPrivateKey(!showPrivateKey)}
                    className="px-3 py-1 bg-neutrals800 rounded"
                  >
                    <AppText className="text-neutrals300 text-xs">
                      {showPrivateKey ? 'Hide' : 'Show'}
                    </AppText>
                  </Pressable>
                </View>
              </View>
              <AppInput
                placeholder="-----BEGIN OPENSSH PRIVATE KEY-----&#10;(paste your private key here)&#10;-----END OPENSSH PRIVATE KEY-----"
                value={formData.private_key}
                onChangeText={value => updateFormData('private_key', value)}
                errorText={errors.private_key}
                multiline
                numberOfLines={8}
                textAlignVertical="top"
                secureTextEntry={!showPrivateKey}
                leftIcon={<Icon name="Lock" className="w-5 h-5 text-neutrals100" />}
                className="font-mono text-xs"
              />
            </View>

            {/* Git Related Toggle */}
            <View className="flex-row items-center justify-between bg-neutrals800 border border-neutrals700 rounded-lg p-4">
              <View className="flex-1 mr-4">
                <AppText className="text-neutrals100 font-sans-medium mb-1">
                  Git Related Key
                </AppText>
                <AppText className="text-neutrals400 text-sm">
                  Mark this key as being used for Git repository access
                </AppText>
              </View>
              <Switch
                value={formData.is_git_related}
                onValueChange={value => updateFormData('is_git_related', value)}
                trackColor={{ false: '#374151', true: '#6366f1' }}
                thumbColor={formData.is_git_related ? '#ffffff' : '#9ca3af'}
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
              onPress={handleCreatePrivateKey}
              disabled={isLoading}
            >
              {isLoading ? 'Adding Key...' : 'Add Private Key'}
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
              <Icon name="Shield" className="w-5 h-5 text-green400 mr-2" />
              <AppText className="text-green400 font-sans-medium">
                Security Information
              </AppText>
            </View>
            <AppText className="text-neutrals300 text-sm leading-5">
              • Private keys are encrypted before storage{'\n'}
              • Keys are never transmitted in plain text{'\n'}
              • Only the public key fingerprint is visible{'\n'}
              • Use strong, unique keys for each purpose{'\n'}
              • Consider using Ed25519 keys for better security
            </AppText>
          </View>

          <View className="mt-4 bg-blue-500/10 border border-blue-500/20 p-4 rounded-lg">
            <View className="flex-row items-center mb-2">
              <Icon name="Info" className="w-5 h-5 text-blue-400 mr-2" />
              <AppText className="text-blue-400 font-sans-medium">
                How to Generate SSH Keys
              </AppText>
            </View>
            <AppText className="text-neutrals300 text-sm leading-5">
              Generate a new SSH key pair:{'\n'}
              ssh-keygen -t ed25519 -C "your_email@example.com"{'\n\n'}
              Then copy the private key content from the generated file.
            </AppText>
          </View>
        </ScrollView>
      </View>
    </AuthGuard>
  );
};

export default CreatePrivateKeyScreen;
