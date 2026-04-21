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
  Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import api from '../../services/api';  // ✅ FIXED

const ServiceScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { categoryId, categoryName } = route.params || {};

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchServices();
  }, [categoryId]);

  const fetchServices = async () => {
  try {
    setLoading(true);
    setError(null);
    
    // ✅ FIXED: Filter by categoryId
    const response = await api.get(`/services?categoryId=${categoryId}`);
    console.log('✅ Category services loaded:', response.data.length);
    setServices(response.data);
    
  } catch (err) {
    console.error('❌ Services error:', err);
    setError('Failed to load services');
  } finally {
    setLoading(false);
  }
};

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchServices();
    setRefreshing(false);
  };

  // ✅ Smart service icon mapping (future-proof)
  const getServiceIcon = (serviceName) => {
    const name = serviceName?.toLowerCase() || '';
    const iconMap = {
      // Common service types
      doctor: 'user-md',
      consultation: 'user-md',
      checkup: 'heartbeat',
      banking: 'piggy-bank',
      admission: 'graduation-cap',
      payment: 'credit-card',
      repair: 'tools',
      service: 'cogs',
      
      // Universal fallback
      default: 'briefcase',
    };
    
    for (const [key, icon] of Object.entries(iconMap)) {
      if (name.includes(key)) return icon;
    }
    return iconMap.default;
  };

  const renderService = ({ item }) => (
    <TouchableOpacity
      style={styles.serviceCard}
      onPress={() => navigation.navigate('BranchScreen', {
        serviceId: item.id,
        serviceName: item.name,
        categoryId,
        categoryName,
      })}
      activeOpacity={0.9}
    >
      <View style={styles.serviceHeader}>
        <View style={styles.iconContainer}>
          <Icon 
            name={getServiceIcon(item.name)} 
            size={24} 
            color="#10B981" 
          />
        </View>
        <Text style={styles.serviceName} numberOfLines={1}>
          {item.name}
        </Text>
      </View>
      
      {item.description && (
        <Text style={styles.serviceDescription} numberOfLines={2}>
          {item.description}
        </Text>
      )}
      
      <View style={styles.serviceFooter}>
        <Icon name="chevron-right" size={18} color="#94A3B8" />
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return <LoaderScreen />;
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* 🎨 Premium Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Icon name="chevron-left" size={24} color="#64748B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{categoryName}</Text>
        <View style={styles.headerSpacer} />
      </View>

      {error ? (
        <ErrorScreen error={error} onRetry={fetchServices} />
      ) : services.length === 0 ? (
        <EmptyScreen categoryName={categoryName} />
      ) : (
        <FlatList
          data={services}
          renderItem={renderService}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={
            <RefreshControl 
              refreshing={refreshing} 
              onRefresh={onRefresh}
              colors={['#4F46E5']}
              tintColor="#4F46E5"
            />
          }
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

// ✅ Reusable Components
const LoaderScreen = () => (
  <View style={styles.centerContainer}>
    <View style={styles.loaderContainer}>
      <ActivityIndicator size="large" color="#4F46E5" />
      <Text style={styles.loadingText}>Loading services...</Text>
    </View>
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
          { text: 'OK', onPress: onRetry }
        ]);

        onRetry();
      }}
    >
      <Text style={styles.retryText}>Try Again</Text>
    </TouchableOpacity>
  </View>
);

const EmptyScreen = ({ categoryName }) => (
  <View style={styles.centerContainer}>
    <Icon name="search" size={64} color="#94A3B8" />
    <Text style={styles.emptyTitle}>No services found</Text>
    <Text style={styles.emptySubtitle}>
      No services available for {categoryName}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  
  // 🎨 Premium Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: 24,
    paddingBottom: 24,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 6,
  },
  backButton: {
    padding: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(79, 70, 229, 0.05)',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1E293B',
    marginLeft: 16,
    flex: 1,
  },
  headerSpacer: {
    width: 48, // Balance back button
  },

  // 🎨 Premium List
  listContainer: {
    padding: 24,
    paddingBottom: 40,
  },
  serviceCard: {
    backgroundColor: '#fff',
    padding: 24,
    marginBottom: 16,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 12,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.1)',
  },
  serviceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.2)',
  },
  serviceName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1E293B',
    flex: 1,
  },
  serviceDescription: {
    fontSize: 15,
    color: '#64748B',
    lineHeight: 22,
    marginBottom: 12,
  },
  serviceFooter: {
    alignItems: 'flex-end',
  },

  // States
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loaderContainer: {
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#64748B',
  },
  errorTitle: {
    fontSize: 18,
    color: '#EF4444',
    textAlign: 'center',
    marginVertical: 16,
    fontWeight: '600',
  },
  emptyTitle: {
    fontSize: 20,
    color: '#1E293B',
    textAlign: 'center',
    marginVertical: 8,
    fontWeight: '700',
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#64748B',
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#4F46E5',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: 20,
  },
  retryText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});

export default ServiceScreen;