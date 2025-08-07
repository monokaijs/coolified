import React, {useEffect} from 'react';
import {FlatList, Pressable, RefreshControl, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {AppText} from '@/components/ui';
import Icon from '@/components/ui/Icon';
import AppButton from '@/components/ui/AppButton';
import {useAppDispatch, useAppSelector} from '@/store/hooks';
import {fetchProjectsAsync, setCurrentProject} from '@/store/slices/projectsSlice';
import {Project} from '@/types/coolify';
import AuthGuard from '@/components/auth/AuthGuard';

const ProjectCard: React.FC<{ project: Project; onPress: () => void }> = ({project, onPress}) => {
  return (
    <Pressable
      onPress={onPress}
      className="bg-neutrals900 p-4 rounded-xl mb-3 border border-neutrals800"
    >
      <View className="flex-row items-center justify-between mb-2">
        <AppText variant="heading3" className="flex-1">
          {project.name}
        </AppText>
        <Icon name="ChevronRight" className="w-5 h-5 text-neutrals400"/>
      </View>

      {project.description && (
        <AppText className="text-neutrals300 text-sm mb-2">
          {project.description}
        </AppText>
      )}

      <View className="flex-row items-center justify-between">
        <AppText className="text-neutrals500 text-xs">
          Project
        </AppText>
        <View className="flex-row items-center">
          <Icon name="IdCard" className="w-4 h-4 text-neutrals500 mr-1"/>
          <AppText className="text-neutrals500 text-xs">
            {project.uuid.substring(0, 8)}
          </AppText>
        </View>
      </View>
    </Pressable>
  );
};

export default function HomeScreen() {
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const {projects, isLoading, error} = useAppSelector(state => state.projects);
  const {currentTeam} = useAppSelector(state => state.auth);
  useEffect(() => {
    dispatch(fetchProjectsAsync());
  }, [dispatch]);

  const handleRefresh = () => {
    dispatch(fetchProjectsAsync());
  };

  const handleProjectPress = (project: Project) => {
    dispatch(setCurrentProject(project));
    navigation.navigate('ProjectDetail', {projectUuid: project.uuid});
  };

  const handleCreateProject = () => {
    navigation.navigate('CreateProject');
  };

  const renderProject = ({item}: { item: Project }) => (
    <ProjectCard
      project={item}
      onPress={() => handleProjectPress(item)}
    />
  );

  const renderEmptyState = () => (
    <View className="flex-1 justify-center items-center p-8">
      <Icon name="FolderOpen" className="w-16 h-16 text-neutrals600 mb-4"/>
      <AppText variant="heading3" className="text-center mb-2">
        No Projects Found
      </AppText>
      <AppText className="text-neutrals400 text-center mb-6">
        Create your first project to get started with Coolify.
      </AppText>
      <AppButton variant="primary" onPress={handleCreateProject}>
        Create Project
      </AppButton>
    </View>
  );

  const renderError = () => (
    <View className="flex-1 justify-center items-center p-8">
      <Icon name="CircleAlert" className="w-16 h-16 text-red-400 mb-4"/>
      <AppText variant="heading3" className="text-center mb-2">
        Error Loading Projects
      </AppText>
      <AppText className="text-neutrals400 text-center mb-6">
        {error}
      </AppText>
      <AppButton variant="primary" onPress={handleRefresh}>
        Try Again
      </AppButton>
    </View>
  );

  return (
    <AuthGuard>
      <View className="flex-1 bg-background">
        {/* Header */}
        <View className="p-4 pt-safe-offset-4 border-b border-neutrals800">
          <View className="flex-row items-center justify-between mb-2">
            <View className="flex-1">
              <AppText variant="heading1">Dashboard</AppText>
              <AppText className="text-neutrals400 text-sm">
                {currentTeam?.name || 'Coolify'}
              </AppText>
            </View>
            <Pressable
              onPress={handleCreateProject}
              className="bg-primary p-2 rounded-lg"
            >
              <Icon name="Plus" className="w-6 h-6 text-white"/>
            </Pressable>
          </View>
        </View>

        {/* Projects List */}
        {error && !isLoading ? (
          renderError()
        ) : projects.length === 0 && !isLoading ? (
          renderEmptyState()
        ) : (
          <View className="flex-1">
            <View className="p-4 pb-2">
              <AppText variant="heading2" className="mb-2">
                Your Projects
              </AppText>
            </View>

            <FlatList
              data={projects}
              renderItem={renderProject}
              keyExtractor={(item) => item.uuid}
              contentContainerStyle={{padding: 16, paddingTop: 0}}
              refreshControl={
                <RefreshControl
                  refreshing={isLoading}
                  onRefresh={handleRefresh}
                  tintColor="#6366f1"
                />
              }
              showsVerticalScrollIndicator={false}
            />
          </View>
        )}
      </View>
    </AuthGuard>
  );
};
