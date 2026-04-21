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
import api from '../../services/api';

const BranchScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { serviceId, serviceName, categoryId, categoryName } = route.params || {};

  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchBranches();
  }, [serviceId]);

  // 🔥 ONLY THIS FUNCTION UPDATED
  const fetchBranches = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // ✅ ONLY service-specific branches (website exact match)
      const response = await api.get(`/branches/for-service/${serviceId}`);
      const serviceBranches = response.data;
      
      console.log('✅ Service branches loaded:', serviceBranches.length);
      setBranches(serviceBranches);
      
    } catch (err) {
      console.error('❌ Service branches error:', err);
      
      // ✅ Fallback safety
      try {
        const allRes = await api.get('/branches');
        setBranches(allRes.data);
        console.log('✅ Fallback: All branches loaded');
      } catch (fallbackErr) {
        setError('Failed to load branches');
      }
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchBranches();
    setRefreshing(false);
  };

  const renderBranch = ({ item }) => (
    <TouchableOpacity
      style={styles.branchCard}
      onPress={() => navigation.navigate('SlotScreen', {
        branchId: item.id,
        branchName: item.name,
        branchLocation: item.location || `${item.city}, ${item.state}`,
        serviceId,
        serviceName,
        categoryId,
        categoryName,
      })}
      activeOpacity={0.9}
    >
      <View style={styles.branchHeader}>
        <View style={styles.iconContainer}>
          <Icon name="map-marker-alt" size={24} color="#F59E0B" />
        </View>
        <View style={styles.branchInfo}>
          <Text style={styles.branchName} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.branchLocation} numberOfLines={1}>
            {item.location || `${item.city}, ${item.state}`}
          </Text>
        </View>
      </View>
      
      {item.address && (
        <Text style={styles.branchAddress} numberOfLines={2}>
          {item.address}
        </Text>
      )}
      
      <View style={styles.branchFooter}>
        <Text style={styles.viewSlots}>View Slots</Text>
        <Icon name="chevron-right" size={18} color="#94A3B8" />
      </View>
    </TouchableOpacity>
  );

  if (loading) return <LoaderScreen />;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="chevron-left" size={24} color="#64748B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {serviceName} Branches
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      {error ? (
        <ErrorScreen error={error} onRetry={fetchBranches} />
      ) : branches.length === 0 ? (
        <EmptyScreen serviceName={serviceName} />
      ) : (
        <FlatList
          data={branches}
          renderItem={renderBranch}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={
            <RefreshControl 
              refreshing={refreshing} 
              onRefresh={onRefresh}
              colors={['#F59E0B']}
            />
          }
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

const LoaderScreen = () => (
  <View style={styles.centerContainer}>
    <ActivityIndicator size="large" color="#F59E0B" />
    <Text style={styles.loadingText}>Loading branches...</Text>
  </View>
);

const ErrorScreen = ({ error, onRetry }) => (
  <View style={styles.centerContainer}>
    <Icon name="exclamation-triangle" size={64} color="#F59E0B" />
    <Text style={styles.errorTitle}>{error}</Text>
    <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
      <Text style={styles.retryText}>Try Again</Text>
    </TouchableOpacity>
  </View>
);

const EmptyScreen = ({ serviceName }) => (
  <View style={styles.centerContainer}>
    <Icon name="map-marked-alt" size={64} color="#94A3B8" />
    <Text style={styles.emptyTitle}>No branches available</Text>
    <Text style={styles.emptySubtitle}>for {serviceName}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingTop: 50, paddingHorizontal: 24, paddingBottom: 24,
    backgroundColor: '#fff',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08, shadowRadius: 12, elevation: 6,
  },
  backButton: { padding: 12, borderRadius: 16, backgroundColor: 'rgba(100, 116, 139, 0.1)' },
  headerTitle: { fontSize: 24, fontWeight: '800', color: '#1E293B', marginLeft: 16, flex: 1 },
  headerSpacer: { width: 48 },
  listContainer: { padding: 24, paddingBottom: 40 },
  branchCard: {
    backgroundColor: '#fff', padding: 24, marginBottom: 16,
    borderRadius: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12, shadowRadius: 16, elevation: 12,
    borderWidth: 1, borderColor: 'rgba(245, 158, 11, 0.1)',
  },
  branchHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  iconContainer: {
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: 'rgba(245, 158, 11, 0.08)', justifyContent: 'center',
    alignItems: 'center', marginRight: 16, borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.2)',
  },
  branchInfo: { flex: 1 },
  branchName: { fontSize: 20, fontWeight: '700', color: '#1E293B' },
  branchLocation: { fontSize: 15, color: '#64748B', marginTop: 2 },
  branchAddress: { fontSize: 14, color: '#94A3B8', lineHeight: 20, marginTop: 4 },
  branchFooter: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginTop: 12, paddingTop: 12, borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  viewSlots: { fontSize: 16, fontWeight: '600', color: '#1E293B' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  loadingText: { marginTop: 16, fontSize: 16, color: '#64748B' },
  errorTitle: { fontSize: 18, color: '#EF4444', textAlign: 'center', marginVertical: 16, fontWeight: '600' },
  emptyTitle: { fontSize: 20, color: '#1E293B', textAlign: 'center', marginVertical: 8, fontWeight: '700' },
  emptySubtitle: { fontSize: 16, color: '#64748B', textAlign: 'center' },
  retryButton: {
    backgroundColor: '#F59E0B', paddingHorizontal: 32, paddingVertical: 16,
    borderRadius: 16, marginTop: 20,
  },
  retryText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});

export default BranchScreen;