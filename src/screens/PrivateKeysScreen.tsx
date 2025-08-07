import React, { useEffect } from 'react';
import { View, FlatList, RefreshControl, Pressable, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AppText } from '@/components/ui';
import Icon from '@/components/ui/Icon';
import AppButton from '@/components/ui/AppButton';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  fetchPrivateKeysAsync,
  setCurrentPrivateKey,
  deletePrivateKeyAsync
} from '@/store/slices/privateKeysSlice';
import { PrivateKey } from '@/types/coolify';
import AuthGuard from '@/components/auth/AuthGuard';

const PrivateKeyCard: React.FC<{
  privateKey: PrivateKey;
  onPress: () => void;
  onDelete: () => void;
}> = ({ privateKey, onPress, onDelete }) => {
  return (
    <Pressable
      onPress={onPress}
      className="bg-neutrals900 p-4 rounded-xl mb-3 border border-neutrals800"
    >
      <View className="flex-row items-center justify-between mb-2">
        <View className="flex-row items-center flex-1">
          <Icon name="Key" className="w-6 h-6 text-neutrals100 mr-3" />
          <View className="flex-1">
            <AppText variant="heading3" numberOfLines={1}>
              {privateKey.name}
            </AppText>
            <AppText className="text-neutrals400 text-sm">
              {privateKey.is_git_related ? 'Git Related' : 'Server Access'}
            </AppText>
          </View>
        </View>
        <Pressable
          onPress={onDelete}
          className="p-2 -mr-2"
        >
          <Icon name="Trash2" className="w-5 h-5 text-red-400" />
        </Pressable>
      </View>

      {privateKey.description && (
        <AppText className="text-neutrals300 text-sm mb-2">
          {privateKey.description}
        </AppText>
      )}

      <View className="flex-row items-center justify-between">
        <AppText className="text-neutrals500 text-xs">
          Created: {new Date(privateKey.created_at).toLocaleDateString()}
        </AppText>
        <View className="flex-row items-center">
          <Icon name="Calendar" className="w-4 h-4 text-neutrals500 mr-1" />
          <AppText className="text-neutrals500 text-xs">
            {new Date(privateKey.updated_at).toLocaleDateString()}
          </AppText>
        </View>
      </View>
    </Pressable>
  );
};

const PrivateKeysScreen: React.FC = () => {
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const { privateKeys, isLoading, error } = useAppSelector(state => state.privateKeys);

  useEffect(() => {
    dispatch(fetchPrivateKeysAsync());
  }, [dispatch]);

  const handleRefresh = () => {
    dispatch(fetchPrivateKeysAsync());
  };

  const handlePrivateKeyPress = (privateKey: PrivateKey) => {
    dispatch(setCurrentPrivateKey(privateKey));
    navigation.navigate('PrivateKeyDetail', { privateKeyUuid: privateKey.uuid });
  };

  const handleDeletePrivateKey = (privateKey: PrivateKey) => {
    Alert.alert(
      'Delete Private Key',
      `Are you sure you want to delete "${privateKey.name}"? This action cannot be undone and may affect servers using this key.`,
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
              await dispatch(deletePrivateKeyAsync(privateKey.uuid)).unwrap();
              Alert.alert('Success', 'Private key deleted successfully!');
            } catch (error) {
              console.error('Delete private key failed:', error);
            }
          },
        },
      ]
    );
  };

  const handleCreatePrivateKey = () => {
    navigation.navigate('CreatePrivateKey');
  };

  const renderPrivateKey = ({ item }: { item: PrivateKey }) => (
    <PrivateKeyCard
      privateKey={item}
      onPress={() => handlePrivateKeyPress(item)}
      onDelete={() => handleDeletePrivateKey(item)}
    />
  );

  const renderEmptyState = () => (
    <View className="flex-1 justify-center items-center p-8">
      <Icon name="Key" className="w-16 h-16 text-neutrals600 mb-4" />
      <AppText variant="heading3" className="text-center mb-2">
        No Private Keys Found
      </AppText>
      <AppText className="text-neutrals400 text-center mb-6">
        Add SSH private keys to securely connect to your servers without passwords.
      </AppText>
      <AppButton variant="primary" onPress={handleCreatePrivateKey}>
        Add Private Key
      </AppButton>
    </View>
  );

  const renderError = () => (
    <View className="flex-1 justify-center items-center p-8">
      <Icon name="CircleAlert" className="w-16 h-16 text-red-400 mb-4" />
      <AppText variant="heading3" className="text-center mb-2">
        Error Loading Private Keys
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
        <View className="flex-row items-center justify-between p-4 pt-safe-offset-4">
          <AppText variant="heading1">Private Keys</AppText>
          <Pressable
            onPress={handleCreatePrivateKey}
            className="bg-primary p-2 rounded-lg"
          >
            <Icon name="Plus" className="w-6 h-6 text-white" />
          </Pressable>
        </View>

        {error && !isLoading ? (
          renderError()
        ) : privateKeys.length === 0 && !isLoading ? (
          renderEmptyState()
        ) : (
          <View className="flex-1">
            <View className="px-4 pb-2">
              <AppText className="text-neutrals300 text-sm">
                Manage SSH private keys for secure server access. These keys are encrypted and stored securely.
              </AppText>
            </View>

            <FlatList
              data={privateKeys}
              renderItem={renderPrivateKey}
              keyExtractor={(item) => item.uuid}
              contentContainerStyle={{ padding: 16, paddingTop: 0 }}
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

        {/* Security Notice */}
        <View className="p-4 bg-yellow-500/10 border-t border-yellow-500/20 pb-safe-offset-4">
          <View className="flex-row items-center mb-2">
            <Icon name="Shield" className="w-5 h-5 text-yellow-400 mr-2" />
            <AppText className="text-yellow-400 font-sans-medium text-sm">
              Security Notice
            </AppText>
          </View>
          <AppText className="text-neutrals300 text-xs">
            Private keys are stored securely and never transmitted in plain text. Only use trusted keys.
          </AppText>
        </View>
      </View>
    </AuthGuard>
  );
};

export default PrivateKeysScreen;
