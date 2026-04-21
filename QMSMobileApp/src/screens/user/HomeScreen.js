import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import Icon from 'react-native-vector-icons/FontAwesome5'; // ✅ FIX

const { width } = Dimensions.get('window');

const HomeScreen = () => {
  const navigation = useNavigation();
  const { user } = useAuth();

  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    completed: 0,
  });

  const [loadingStats, setLoadingStats] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoadingStats(true);
      setError(null);

      const response = await api.get('/appointments/my-appointments');
      let appointments = response.data || [];

      appointments = appointments.sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      );

      const total = appointments.length;
      const pending = appointments.filter(a => a.status === 'pending').length;
      const completed = appointments.filter(a => a.status === 'completed').length;

      setStats({ total, pending, completed });

    } catch (error) {
      console.log('Stats error:', error);
      setError('Failed to load appointments');
      setStats({ total: 0, pending: 0, completed: 0 });
    } finally {
      setLoadingStats(false);
    }
  };

  // ================= LOADING =================
  if (loadingStats) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4F46E5" />
        <Text style={styles.loadingText}>Loading Dashboard...</Text>
      </View>
    );
  }

  // ================= QUICK ACTIONS =================
  const quickActions = [
    {
      id: 'book',
      title: 'Book Queue',
      subtitle: 'New appointment',
      icon: '📅',
      screen: 'CategoryScreen',
      color: '#4F46E5',
    },
    {
      id: 'status',
      title: 'Queue Status',
      subtitle: 'Live tracking',
      icon: '🕐',
      screen: 'QueueStatusScreen', // ✅ FIX
      params: { screen: 'QueueStatusScreen' }, // ✅ FIX
      color: '#10B981',
    },
    {
      id: 'history',
      title: 'History',
      subtitle: 'Past bookings',
      icon: '📜',
      screen: 'UserTabs',
      params: { screen: 'History' },
      color: '#F59E0B',
    },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* HEADER */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>
            Hello{user?.name ? `, ${user.name.split(' ')[0]}!` : ', User!'} 👋
          </Text>
          <Text style={styles.subtext}>Manage your queues easily</Text>
        </View>

        {/* ✅ PROFILE FIXED */}
        <TouchableOpacity
          onPress={() =>
            navigation.navigate('UserTabs', { screen: 'Profile' })
          }
        >
          <View style={[styles.profileImage, { position: 'relative' }]}>
            <Icon
              name="user"
              size={22}
              color="#64748B"
              style={styles.profileIcon}
            />
          </View>
        </TouchableOpacity>
      </View>

      {/* SCROLL */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        style={styles.scrollView}
        refreshControl={
          <RefreshControl
            refreshing={loadingStats}
            onRefresh={fetchStats}
            colors={['#4F46E5']}
          />
        }
      >
        {/* QUICK ACTIONS */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>

          <View style={styles.actionsGrid}>
            {quickActions.map((action) => (
              <TouchableOpacity
                key={action.id}
                style={[
                  styles.actionCard,
                  { backgroundColor: action.color + '20' },
                ]}
                onPress={() =>
                  navigation.navigate(action.screen, action.params || {})
                }
                activeOpacity={0.8}
              >
                <View
                  style={[
                    styles.actionIcon,
                    { backgroundColor: action.color },
                  ]}
                >
                  <Text style={styles.actionIconText}>{action.icon}</Text>
                </View>

                <Text style={styles.actionTitle}>{action.title}</Text>
                <Text style={styles.actionSubtitle}>{action.subtitle}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ERROR UI */}
        {error && (
          <View style={styles.errorContainer}>
            <Icon name="exclamation-triangle" size={48} color="#F59E0B" />
            <Text style={styles.errorText}>{error}</Text>

            <TouchableOpacity
              style={styles.retryButton}
              onPress={fetchStats}
            >
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* STATS */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.total}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={[styles.statNumber, { color: '#F59E0B' }]}>
              {stats.pending}
            </Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={[styles.statNumber, { color: '#10B981' }]}>
              {stats.completed}
            </Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },

  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#64748B',
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
    paddingTop: 50,
    backgroundColor: '#fff',
  },

  greeting: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 4,
  },

  subtext: {
    fontSize: 16,
    color: '#64748B',
  },

  profileImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#E2E8F0',
  },

  scrollView: {
    flex: 1,
    paddingBottom: 40,
  },

  section: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 20,
  },

  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  actionCard: {
    width: (width - 72) / 2,
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
    alignItems: 'center',
    elevation: 6,
  },

  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },

  actionIconText: {
    fontSize: 24,
    color: '#fff',
  },

  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E293B',
    textAlign: 'center',
    marginBottom: 4,
  },

  actionSubtitle: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
  },

  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    gap: 16,
    marginBottom: 24,
  },

  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    elevation: 4,
  },

  statNumber: {
    fontSize: 32,
    fontWeight: '800',
    color: '#1E293B',
  },

  statLabel: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 4,
  },
  errorContainer: {
  backgroundColor: '#FEF3C7',
  padding: 20,
  borderRadius: 16,
  marginHorizontal: 24,
  marginBottom: 24,
  alignItems: 'center',
},

errorText: {
  fontSize: 16,
  color: '#92400E',
  textAlign: 'center',
  marginVertical: 12,
},

retryButton: {
  backgroundColor: '#F59E0B',
  paddingHorizontal: 24,
  paddingVertical: 12,
  borderRadius: 12,
},

retryText: {
  color: '#fff',
  fontSize: 16,
  fontWeight: '600',
}
});