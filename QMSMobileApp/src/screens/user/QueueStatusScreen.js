import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StatusBar,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { useRoute, useFocusEffect, useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import io from 'socket.io-client';
import api from '../../services/api';

// =========================
// SOCKET
// =========================
const socket = io('https://api.qms.gpnainital.com');

// =========================
// HELPERS (SAFE)
// =========================
const getStatusColor = (status) => {
  const colors = {
    pending: 'rgba(245, 158, 11, 0.2)',
    active: 'rgba(16, 185, 129, 0.2)',
    completed: 'rgba(34, 197, 94, 0.2)',
    cancelled: 'rgba(239, 68, 68, 0.2)',
  };
  return colors[status] || 'rgba(100, 116, 139, 0.2)';
};

// =========================
// LOADER
// =========================
const LoaderScreen = () => (
  <View style={styles.centerContainer}>
    <ActivityIndicator size="large" color="#10B981" />
    <Text style={styles.loadingText}>Loading queue status...</Text>
  </View>
);

// =========================
// ERROR
// =========================
const ErrorScreen = ({ onRetry, message }) => (
  <View style={styles.centerContainer}>
    <Icon name="exclamation-triangle" size={64} color="#F59E0B" />
    <Text style={styles.errorTitle}>
      {message || 'Unable to load status'}
    </Text>

    <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
      <Text style={styles.retryText}>Try Again</Text>
    </TouchableOpacity>
  </View>
);

// =========================
// MAIN SCREEN
// =========================
const QueueStatusScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { appointmentId } = route.params || {};

  const [statusData, setStatusData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // SOCKET MONITOR
  useEffect(() => {
    socket.on('connect', () => console.log('✅ Socket connected!'));
    socket.on('disconnect', () => console.log('❌ Socket disconnected'));

    return () => {
      socket.off('connect');
      socket.off('disconnect');
    };
  }, []);

  // VALIDATION
  if (!appointmentId) {
    return (
      <ErrorScreen
        onRetry={() => navigation.goBack()}
        message="No appointment selected"
      />
    );
  }

  // FETCH DATA
  const fetchLiveStatus = useCallback(async () => {
    try {
      setRefreshing(true);

      const response = await api.get(
        `/appointments/${appointmentId}/live-status`
      );

      setStatusData(response.data);
    } catch (error) {
      console.error('Queue status error:', error);
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  }, [appointmentId]);

  useFocusEffect(
    useCallback(() => {
      fetchLiveStatus();
    }, [fetchLiveStatus])
  );

  // SOCKET REALTIME
  useEffect(() => {
    if (!statusData?.userAppointment?.branchId) return;

    const branchId = statusData.userAppointment.branchId;

    socket.emit('join-room', branchId);
    socket.on('appointmentUpdated', fetchLiveStatus);

    return () => {
      socket.off('appointmentUpdated');
    };
  }, [statusData, fetchLiveStatus]);

  const onRefresh = fetchLiveStatus;

  // LOADING
  if (loading) return <LoaderScreen />;

  // ERROR
  if (!statusData) return <ErrorScreen onRetry={fetchLiveStatus} />;

  const { userAppointment, nowServing, waitingList, totalInQueue } = statusData;

  const userPosition =
    waitingList.findIndex((apt) => apt.id === userAppointment.id) + 1;

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={['#10B981']}
        />
      }
    >
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="chevron-left" size={24} color="#64748B" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Live Queue Status</Text>

        <TouchableOpacity onPress={fetchLiveStatus}>
          <Icon name="sync-alt" size={20} color="#4F46E5" />
        </TouchableOpacity>
      </View>

      {/* YOUR CARD */}
      <View style={styles.primaryCard}>
        <Text style={styles.queueNumber}>
          #{userAppointment.queueNumber}
        </Text>

        <Text style={styles.serviceName}>
          {userAppointment.serviceType}
        </Text>

        <Text style={styles.timeSlot}>
          {userAppointment.appointmentDate} • {userAppointment.timeSlot}
        </Text>

        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(userAppointment.status) },
          ]}
        >
          <Text style={styles.statusText}>
            {userAppointment.status.toUpperCase()}
          </Text>
        </View>
      </View>

    </ScrollView>
  );
};

export default QueueStatusScreen;

// =========================
// STYLES (MINIMUM SAFE)
// =========================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },

  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },

  loadingText: { marginTop: 16 },

  errorTitle: {
    marginVertical: 16,
    fontSize: 16,
    textAlign: 'center',
  },

  retryButton: {
    backgroundColor: '#10B981',
    padding: 14,
    borderRadius: 12,
  },

  retryText: { color: '#fff' },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    backgroundColor: '#fff',
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },

  primaryCard: {
    margin: 20,
    padding: 20,
    backgroundColor: '#667eea',
    borderRadius: 20,
  },

  queueNumber: {
    fontSize: 40,
    color: '#fff',
    fontWeight: '900',
  },

  serviceName: { color: '#fff' },

  timeSlot: { color: '#fff' },

  statusBadge: {
    marginTop: 10,
    padding: 10,
    borderRadius: 20,
  },

  statusText: { color: '#fff', fontWeight: '700' },
});