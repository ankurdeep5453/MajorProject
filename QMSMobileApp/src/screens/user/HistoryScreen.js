import React, { useState, useEffect, useCallback } from 'react';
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
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import api from '../../services/api';

const HistoryScreen = () => {
  const navigation = useNavigation();

  const [appointments, setAppointments] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('all');

  // ✅ FETCH BRANCHES (FIXED)
  const fetchBranches = useCallback(async () => {
    try {
      const res = await api.get('/branches');
      setBranches(res.data || []);
    } catch (err) {
      console.log('Branch fetch error', err);
    }
  }, []);

  // ✅ FETCH HISTORY (FIXED)
  const fetchHistory = useCallback(async () => {
    try {
      setRefreshing(true);

      const response = await api.get('/appointments/my-appointments');
      let data = response.data || [];

      const sortedData = data.sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      );

      const filtered = applyFilter(sortedData, filter);
      setAppointments(filtered);

    } catch (error) {
      console.error('History error:', error);
      setAppointments([]);
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  }, [filter]);

  // ✅ INIT LOAD (FIXED)
  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await fetchBranches();
      await fetchHistory();
    };
    init();
  }, []);

  // ✅ FILTER LOGIC
  const applyFilter = (data, filterType) => {
    if (filterType === 'all') return data;
    if (filterType === 'recent') return data.slice(0, 10);
    if (filterType === 'completed') {
      return data.filter(item => item.status === 'completed');
    }
    return data;
  };

  // ✅ STATUS CONFIG
  const getStatusConfig = (status) => {
    const config = {
      pending: { color: '#F59E0B', icon: 'clock', label: 'Pending' },
      active: { color: '#10B981', icon: 'play-circle', label: 'Active' },
      confirmed: { color: '#3B82F6', icon: 'check', label: 'Confirmed' },
      completed: { color: '#34D399', icon: 'check-circle', label: 'Completed' },
      cancelled: { color: '#EF4444', icon: 'times-circle', label: 'Cancelled' },
    };
    return config[status] || config.pending;
  };

  // ✅ CANCEL
  const handleCancel = async (appointmentId) => {
    Alert.alert(
      'Cancel Appointment',
      'Are you sure?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes',
          onPress: async () => {
            try {
              await api.put(`/appointments/${appointmentId}/cancel`);
              fetchHistory();
              Alert.alert('✅ Cancelled');
            } catch {
              Alert.alert('❌ Failed');
            }
          }
        }
      ]
    );
  };

  // ✅ BRANCH MAP (SAFE)
  const branchMap = new Map(
    (branches || []).map(branch => [branch.id, branch.name])
  );

  // ✅ CARD
  const renderAppointment = ({ item }) => {
    const statusConfig = getStatusConfig(item.status);

    return (
      <TouchableOpacity style={styles.appointmentCard} activeOpacity={0.9}>
        <View style={styles.timelineDot} />

        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <View>
              <Text style={styles.serviceName}>{item.serviceType}</Text>

              <Text style={styles.branchName}>
                {branchMap.get(item.branchId) || 'Unknown Branch'}
              </Text>
            </View>

            {item.status === 'pending' ? (
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => handleCancel(item.id)}
              >
                <Text style={{ color: '#EF4444' }}>Cancel</Text>
              </TouchableOpacity>
            ) : (
              <View style={[styles.statusBadge, { backgroundColor: statusConfig.color + '20' }]}>
                <Text style={{ color: statusConfig.color }}>
                  {statusConfig.label}
                </Text>
              </View>
            )}
          </View>

          <Text style={styles.detailText}>
            {new Date(item.appointmentDate).toLocaleDateString()} | {item.timeSlot}
          </Text>

          {item.queueNumber && (
            <Text style={styles.queueText}>#{item.queueNumber}</Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  // ✅ LOADING FIXED
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4F46E5" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#fff" barStyle="dark-content" />

      <FlatList
        data={appointments}
        renderItem={renderAppointment}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={fetchHistory} />
        }
        contentContainerStyle={{ padding: 20 }}
      />
    </View>
  );
};

export default HistoryScreen;

// ================= STYLES =================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingHorizontal: 24,
    paddingBottom: 20,
    backgroundColor: '#fff',
  },

  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#1E293B',
  },

  headerAction: {
    padding: 10,
    borderRadius: 12,
    backgroundColor: '#EEF2FF',
  },

  filterContainer: {
    paddingHorizontal: 24,
    paddingVertical: 12,
  },

  filterTab: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 10,
    backgroundColor: '#E2E8F0',
  },

  filterTabActive: {
    backgroundColor: '#4F46E5',
  },

  filterText: {
    color: '#64748B',
    fontWeight: '600',
  },

  filterTextActive: {
    color: '#fff',
  },

  listContainer: {
    padding: 24,
  },

  appointmentCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 20,
    marginBottom: 16,
    borderRadius: 16,
    elevation: 4,
  },

  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#10B981',
    marginRight: 12,
    marginTop: 6,
  },

  cardContent: { flex: 1 },

  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  serviceName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
  },

  branchName: {
    fontSize: 13,
    color: '#64748B',
  },

  statusBadge: {
    flexDirection: 'row',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignItems: 'center',
    gap: 4,
  },

  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },

  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },

  detailText: {
    marginLeft: 6,
    color: '#64748B',
  },

  queueText: {
    marginLeft: 6,
    color: '#4F46E5',
    fontWeight: '700',
  },

  notesContainer: {
    flexDirection: 'row',
    marginTop: 8,
    padding: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
  },

  notesText: {
    marginLeft: 6,
    color: '#4F46E5',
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
});

// Empty Screen
const EmptyScreen = ({ onBook }) => (
  <View style={{ alignItems: 'center', marginTop: 80 }}>
    <Icon name="clipboard-list" size={60} color="#94A3B8" />
    <Text style={{ fontSize: 18, marginTop: 10 }}>No History Found</Text>
    <TouchableOpacity onPress={onBook}>
      <Text style={{ color: '#4F46E5', marginTop: 10 }}>Book Now</Text>
    </TouchableOpacity>
  </View>
);