import React, { useEffect } from 'react';
import { View, ScrollView, Alert, Pressable } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { AppText } from '@/components/ui';
import AppButton from '@/components/ui/AppButton';
import Icon from '@/components/ui/Icon';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { 
  fetchProjectAsync, 
  deleteProjectAsync,
  clearError 
} from '@/store/slices/projectsSlice';
import AuthGuard from '@/components/auth/AuthGuard';

interface ProjectAdvancedSettingsScreenProps {
  route: {
    params: {
      projectUuid: string;
    };
  };
}

const ProjectAdvancedSettingsScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const dispatch = useAppDispatch();
  const { projectUuid } = route.params as { projectUuid: string };
  const { currentProject, isLoading, error } = useAppSelector(state => state.projects);

  useEffect(() => {
    dispatch(clearError());
    if (!currentProject || currentProject.uuid !== projectUuid) {
      dispatch(fetchProjectAsync(projectUuid));
    }
  }, [dispatch, projectUuid, currentProject]);

  const handleDeleteProject = () => {
    Alert.alert(
      'Delete Project',
      `Are you sure you want to delete "${currentProject?.name}"? This action cannot be undone and will remove all associated resources.`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await dispatch(deleteProjectAsync(projectUuid)).unwrap();
              Alert.alert(
                'Success',
                'Project deleted successfully!',
                [
                  {
                    text: 'OK',
                    onPress: () => {
                      // Navigate back to dashboard
                      navigation.reset({
                        index: 0,
                        routes: [{ name: 'Main' }],
                      });
                    },
                  },
                ]
              );
            } catch (error) {
              console.error('Delete project failed:', error);
            }
          },
        },
      ]
    );
  };

  if (isLoading && !currentProject) {
    return (
      <AuthGuard>
        <View className="flex-1 justify-center items-center bg-background">
          <AppText>Loading project settings...</AppText>
        </View>
      </AuthGuard>
    );
  }

  if (!currentProject) {
    return (
      <AuthGuard>
        <View className="flex-1 justify-center items-center bg-background p-8">
          <Icon name="CircleAlert" className="w-16 h-16 text-red-400 mb-4" />
          <AppText variant="heading3" className="text-center mb-2">
            Project Not Found
          </AppText>
          <AppText className="text-neutrals400 text-center mb-6">
            The project could not be found.
          </AppText>
          <AppButton variant="primary" onPress={() => navigation.goBack()}>
            Go Back
          </AppButton>
        </View>
      </AuthGuard>
    );
  }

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
          <View className="flex-1">
            <AppText variant="heading2">Advanced Settings</AppText>
            <AppText className="text-neutrals400 text-sm">
              {currentProject.name}
            </AppText>
          </View>
        </View>

        <ScrollView className="flex-1" contentContainerStyle={{ padding: 16 }}>
          {/* Project Configuration */}
          <View className="bg-neutrals900 p-4 rounded-xl mb-6">
            <AppText variant="heading3" className="mb-3">
              Project Configuration
            </AppText>
            
            <View className="mb-4">
              <AppText className="text-neutrals400 text-sm mb-1">Project Name</AppText>
              <AppText className="text-neutrals100">
                {currentProject.name}
              </AppText>
            </View>

            {currentProject.description && (
              <View className="mb-4">
                <AppText className="text-neutrals400 text-sm mb-1">Description</AppText>
                <AppText className="text-neutrals100">
                  {currentProject.description}
                </AppText>
              </View>
            )}

            <View className="mb-4">
              <AppText className="text-neutrals400 text-sm mb-1">Project ID</AppText>
              <AppText className="text-neutrals100 font-mono text-sm">
                {currentProject.uuid}
              </AppText>
            </View>

            <View className="flex-row justify-between mb-2">
              <AppText className="text-neutrals400 text-sm">Created</AppText>
              <AppText className="text-neutrals100 text-sm">
                {new Date(currentProject.created_at).toLocaleDateString()}
              </AppText>
            </View>

            <View className="flex-row justify-between">
              <AppText className="text-neutrals400 text-sm">Last Updated</AppText>
              <AppText className="text-neutrals100 text-sm">
                {new Date(currentProject.updated_at).toLocaleDateString()}
              </AppText>
            </View>
          </View>

          {/* Project Actions */}
          <View className="bg-neutrals900 p-4 rounded-xl mb-6">
            <AppText variant="heading3" className="mb-3">
              Project Actions
            </AppText>
            
            <AppText className="text-neutrals300 text-sm mb-4">
              Additional project management options will be available here in future updates.
            </AppText>
            
            <View className="bg-neutrals800 p-3 rounded-lg">
              <AppText className="text-neutrals400 text-sm">
                • Export project configuration
              </AppText>
              <AppText className="text-neutrals400 text-sm">
                • Clone project settings
              </AppText>
              <AppText className="text-neutrals400 text-sm">
                • Transfer project ownership
              </AppText>
            </View>
          </View>

          {/* Danger Zone */}
          <View className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl">
            <AppText variant="heading3" className="text-red-400 mb-3">
              Danger Zone
            </AppText>
            <AppText className="text-neutrals300 text-sm mb-4">
              Once you delete a project, there is no going back. This will permanently delete the project and all associated resources, environments, and configurations. Please be certain.
            </AppText>
            <AppButton
              variant="outline"
              onPress={handleDeleteProject}
              className="border-red-500 bg-red-500/10"
              disabled={isLoading}
            >
              <AppText className="text-red-400">Delete Project</AppText>
            </AppButton>
          </View>
        </ScrollView>

        {error && (
          <View className="p-4 bg-red-500/10 border-t border-red-500/20">
            <AppText className="text-red-400 text-sm text-center">
              {error}
            </AppText>
          </View>
        )}
      </View>
    </AuthGuard>
  );
};

export default ProjectAdvancedSettingsScreen;
