import React, { useState } from 'react';
import { View, ScrollView, Alert, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { z } from 'zod';
import { AppText } from '@/components/ui';
import AppInput from '@/components/ui/AppInput';
import AppButton from '@/components/ui/AppButton';
import Icon from '@/components/ui/Icon';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { createProjectAsync, clearError } from '@/store/slices/projectsSlice';
import { CreateProjectRequest } from '@/types/coolify';
import AuthGuard from '@/components/auth/AuthGuard';

const createProjectSchema = z.object({
  name: z.string().min(1, 'Project name is required').max(255, 'Project name is too long'),
  description: z.string().max(500, 'Description is too long').optional(),
});

type CreateProjectFormData = z.infer<typeof createProjectSchema>;

const CreateProjectScreen: React.FC = () => {
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector(state => state.projects);

  const [formData, setFormData] = useState<CreateProjectFormData>({
    name: '',
    description: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof CreateProjectFormData, string>>>({});

  // Clear error when component mounts
  React.useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const validateForm = (): boolean => {
    try {
      createProjectSchema.parse(formData);
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors: Partial<Record<keyof CreateProjectFormData, string>> = {};
        error.errors.forEach(err => {
          if (err.path[0]) {
            newErrors[err.path[0] as keyof CreateProjectFormData] = err.message;
          }
        });
        setErrors(newErrors);
      }
      return false;
    }
  };

  const handleCreateProject = async () => {
    if (!validateForm()) return;

    try {
      const projectData: CreateProjectRequest = {
        name: formData.name,
        description: formData.description || undefined,
      };

      await dispatch(createProjectAsync(projectData)).unwrap();
      
      Alert.alert(
        'Success',
        'Project created successfully!',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      // Error is handled by the Redux slice and displayed in the UI
      console.error('Create project failed:', error);
    }
  };

  const updateFormData = (field: keyof CreateProjectFormData, value: string) => {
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
          <AppText variant="heading2">Create Project</AppText>
        </View>

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ padding: 16 }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="mb-6">
            <AppText className="text-neutrals300 text-center">
              Create a new project to organize your applications, databases, and services.
            </AppText>
          </View>

          <View className="gap-4 mb-6">
            <AppInput
              label="Project Name"
              placeholder="Enter project name"
              value={formData.name}
              onChangeText={value => updateFormData('name', value)}
              errorText={errors.name}
              autoCapitalize="words"
              leftIcon={<Icon name="Folder" className="w-5 h-5 text-neutrals100" />}
            />

            <AppInput
              label="Description (Optional)"
              placeholder="Enter project description"
              value={formData.description}
              onChangeText={value => updateFormData('description', value)}
              errorText={errors.description}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              leftIcon={<Icon name="FileText" className="w-5 h-5 text-neutrals100" />}
            />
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
              onPress={handleCreateProject}
              disabled={isLoading}
            >
              {isLoading ? 'Creating...' : 'Create Project'}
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
                Project Information
              </AppText>
            </View>
            <AppText className="text-neutrals300 text-sm leading-5">
              Projects help you organize your resources. Each project can contain multiple environments and various types of resources like applications, databases, and services.
            </AppText>
          </View>
        </ScrollView>
      </View>
    </AuthGuard>
  );
};

export default CreateProjectScreen;
