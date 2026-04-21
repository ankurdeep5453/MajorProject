import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import api from '../../services/api';
import { Alert } from 'react-native'; // ✅ FIX ADDED

const CategoryScreen = () => {
  const navigation = useNavigation();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const getCategoryIcon = (iconClass) => {
    const iconMap = {
      'fa-hospital': 'hospital',
      'fa-university': 'university',
      'fa-bank': 'piggy-bank',
      'fa-laptop': 'laptop-code',
      default: 'th-large',
    };

    const normalizedIcon = iconClass?.toLowerCase() || 'default';
    return iconMap[normalizedIcon] || iconMap.default;
  };

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get('/categories');
      setCategories(response.data || []);
    } catch (err) {
      console.error(err);
      setError('Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchCategories();
    setRefreshing(false);
  };

  const renderCategory = ({ item }) => (
    <TouchableOpacity
      style={styles.categoryCard}
      onPress={() =>
        navigation.navigate('ServiceScreen', {
          categoryId: item.id,
          categoryName: item.name,
        })
      }
    >
      <View style={styles.iconContainer}>
        <Icon name={getCategoryIcon(item.icon)} size={28} color="#4F46E5" />
      </View>

      <Text style={styles.categoryName}>{item.name}</Text>
      <Text style={styles.categoryDescription}>
        {item.description || 'Explore services'}
      </Text>
    </TouchableOpacity>
  );

  if (loading) return <LoaderScreen />;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>Select Category</Text>
      </View>

      {error ? (
        <ErrorScreen error={error} onRetry={fetchCategories} />
      ) : categories.length === 0 ? (
        <EmptyScreen />
      ) : (
        <FlatList
          data={categories}
          renderItem={renderCategory}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={styles.gridContainer}
        />
      )}
    </View>
  );
};

// ✅ FIXED COMPONENTS (ONLY ONCE)

const LoaderScreen = () => (
  <View style={styles.centerContainer}>
    <ActivityIndicator size="large" color="#4F46E5" />
    <Text style={styles.loadingText}>Loading categories...</Text>
  </View>
);

const ErrorScreen = ({ error, onRetry }) => (
  <View style={styles.centerContainer}>
    <Icon name="exclamation-triangle" size={64} color="#F59E0B" />
    <Text style={styles.errorTitle}>{error}</Text>

    <TouchableOpacity
      style={styles.retryButton}
      onPress={() => {
        Alert.alert('Retrying...', '', [
          { text: 'OK', onPress: onRetry },
        ]);
        onRetry();
      }}
    >
      <Text style={styles.retryText}>Try Again</Text>
    </TouchableOpacity>
  </View>
);

const EmptyScreen = () => (
  <View style={styles.centerContainer}>
    <Icon name="inbox" size={64} color="#94A3B8" />
    <Text style={styles.emptyTitle}>No categories available</Text>
    <Text style={styles.emptySubtitle}>Check back later</Text>
  </View>
);

// ================= STYLES =================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },

  header: {
    paddingTop: 60,
    paddingBottom: 20,
    alignItems: 'center',
    backgroundColor: '#fff',
  },

  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#1E293B',
  },

  gridContainer: {
    padding: 24,
  },

  categoryCard: {
    flex: 1,
    margin: 10,
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 20,
    alignItems: 'center',
  },

  iconContainer: {
    marginBottom: 10,
  },

  categoryName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
  },

  categoryDescription: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
  },

  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  loadingText: {
    marginTop: 10,
    color: '#64748B',
  },

  errorTitle: {
    fontSize: 16,
    color: '#EF4444',
    marginVertical: 10,
  },

  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
  },

  emptySubtitle: {
    color: '#64748B',
  },

  retryButton: {
    marginTop: 15,
    backgroundColor: '#4F46E5',
    padding: 12,
    borderRadius: 10,
  },

  retryText: {
    color: '#fff',
    fontWeight: '700',
  },
});

export default CategoryScreen;