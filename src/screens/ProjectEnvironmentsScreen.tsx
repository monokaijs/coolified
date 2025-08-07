import React, { useEffect, useState } from 'react';
import { View, FlatList, Pressable, Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { AppText } from '@/components/ui';
import Icon from '@/components/ui/Icon';
import AppButton from '@/components/ui/AppButton';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  fetchProjectEnvironmentsAsync,
  setProjectEnvironments,
  addEnvironmentToProject,
  clearError
} from '@/store/slices/environmentsSlice';
import { Environment } from '@/types/coolify';
import AuthGuard from '@/components/auth/AuthGuard';

interface ProjectEnvironmentsScreenProps {
  route: {
    params: {
      projectUuid: string;
    };
  };
}

const EnvironmentCard: React.FC<{
  environment: Environment;
  onPress: () => void;
  onManage: () => void;
}> = ({ environment, onPress, onManage }) => {
  return (
    <Pressable
      onPress={onPress}
      className="bg-neutrals900 p-4 rounded-xl mb-3 border border-neutrals800"
    >
      <View className="flex-row items-center justify-between mb-2">
        <View className="flex-row items-center flex-1">
          <View className="w-3 h-3 bg-green500 rounded-full mr-3" />
          <AppText variant="heading3" className="flex-1">
            {environment.name}
          </AppText>
        </View>
        <Pressable
          onPress={onManage}
          className="p-2 -mr-2"
        >
          <Icon name="Settings" className="w-5 h-5 text-neutrals400" />
        </Pressable>
      </View>

      <View className="flex-row items-center justify-between">
        <AppText className="text-neutrals500 text-xs">
          Project: {environment.project_id}
        </AppText>
        <View className="flex-row items-center">
          <Icon name="Calendar" className="w-4 h-4 text-neutrals500 mr-1" />
          <AppText className="text-neutrals500 text-xs">
            {new Date(environment.created_at).toLocaleDateString()}
          </AppText>
        </View>
      </View>
    </Pressable>
  );
};

const ProjectEnvironmentsScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const dispatch = useAppDispatch();
  const { projectUuid } = route.params as { projectUuid: string };
  const { currentProject } = useAppSelector(state => state.projects);
  const { environments, isLoading, error } = useAppSelector(state => state.environments);

  const projectEnvironments = environments[projectUuid] || [];

  useEffect(() => {
    dispatch(clearError());

    // Fetch real environments from the API
    console.log('🌍 Fetching environments for project:', projectUuid);
    dispatch(fetchProjectEnvironmentsAsync(projectUuid))
      .unwrap()
      .then(() => {
        console.log('✅ Environments fetched successfully');
      })
      .catch((error) => {
        console.error('❌ Failed to fetch environments:', error);
      });
  }, [dispatch, projectUuid]);

  const handleEnvironmentPress = (environment: Environment) => {
    navigation.navigate('EnvironmentDetail', {
      projectUuid,
      environmentName: environment.name
    });
  };

  const handleManageEnvironment = (environment: Environment) => {
    navigation.navigate('EnvironmentResources', {
      projectUuid,
      environmentName: environment.name
    });
  };

  const handleCreateEnvironment = () => {
    Alert.prompt(
      'Create Environment',
      'Enter the name for the new environment:',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Create',
          onPress: (environmentName?: string) => {
            if (environmentName && environmentName.trim()) {
              const newEnvironment: Environment = {
                id: Date.now(), // Temporary ID for local state
                name: environmentName.trim().toLowerCase(),
                project_id: parseInt(projectUuid), // This should be the project ID, not UUID
                uuid: `temp-${Date.now()}`, // Temporary UUID
                description: undefined,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              };
              dispatch(addEnvironmentToProject({ projectUuid, environment: newEnvironment }));
            }
          },
        },
      ],
      'plain-text'
    );
  };

  const renderEnvironment = ({ item }: { item: Environment }) => (
    <EnvironmentCard
      environment={item}
      onPress={() => handleEnvironmentPress(item)}
      onManage={() => handleManageEnvironment(item)}
    />
  );

  const renderEmptyState = () => (
    <View className="flex-1 justify-center items-center p-8">
      <Icon name="GitBranch" className="w-16 h-16 text-neutrals600 mb-4" />
      <AppText variant="heading3" className="text-center mb-2">
        No Environments Found
      </AppText>
      <AppText className="text-neutrals400 text-center mb-6">
        Create your first environment to organize your deployments.
      </AppText>
      <AppButton variant="primary" onPress={handleCreateEnvironment}>
        Create Environment
      </AppButton>
    </View>
  );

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
            <AppText variant="heading2">Environments</AppText>
            <AppText className="text-neutrals400 text-sm">
              {currentProject?.name || 'Project'}
            </AppText>
          </View>
          <Pressable
            onPress={handleCreateEnvironment}
            className="bg-primary p-2 rounded-lg"
          >
            <Icon name="Plus" className="w-6 h-6 text-white" />
          </Pressable>
        </View>

        {projectEnvironments.length === 0 ? (
          renderEmptyState()
        ) : (
          <View className="flex-1">
            <View className="p-4 pb-2">
              <AppText className="text-neutrals300 text-sm">
                Environments help you organize your deployments across different stages and configurations.
              </AppText>
            </View>

            <FlatList
              data={projectEnvironments}
              renderItem={renderEnvironment}
              keyExtractor={(item) => `${item.project_id}-${item.name}`}
              contentContainerStyle={{ padding: 16, paddingTop: 0 }}
              showsVerticalScrollIndicator={false}
            />
          </View>
        )}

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

export default ProjectEnvironmentsScreen;
