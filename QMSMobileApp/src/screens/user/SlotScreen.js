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
  Dimensions,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import { format } from 'date-fns';
import api from '../../services/api';  // ✅ FIXED

const { width } = Dimensions.get('window');
const SLOT_WIDTH = (width - 72) / 3;

const SlotScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { 
    branchId, branchName, branchLocation,
    serviceId, serviceName, categoryId, categoryName 
  } = route.params || {};

  const [selectedDate, setSelectedDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow;
  });
  
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchSlots();
  }, [selectedDate]);

  const fetchSlots = async () => {
    try {
      setLoading(true);
      setError(null);
      const dateString = format(selectedDate, 'yyyy-MM-dd');
      // ✅ YOUR EXACT ENDPOINT
      const response = await api.get(`/branches/${branchId}/available-slots?date=${dateString}`);
      console.log('✅ Slots for', dateString, ':', response.data.availableSlots?.length);
      setSlots(response.data.availableSlots || []);
    } catch (err) {
      console.error('❌ Slots error:', err);
      setError('No slots available');
      setSlots([]);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchSlots();
    setRefreshing(false);
  };

  const selectSlot = (timeSlot) => {
    navigation.navigate('BookingScreen', {
      branchId, branchName, branchLocation,
      serviceId, serviceName, 
      categoryId, categoryName,
      appointmentDate: format(selectedDate, 'yyyy-MM-dd'),
      timeSlot,
    });
  };

  const dates = [
    { label: 'Today', date: new Date() },
    { label: 'Tomorrow', date: (() => { const d = new Date(); d.setDate(d.getDate() + 1); return d; })() },
    { label: 'Next Day', date: (() => { const d = new Date(); d.setDate(d.getDate() + 2); return d; })() },
  ];

  const renderDateButton = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.dateButton,
        selectedDate.toDateString() === item.date.toDateString() && styles.selectedDateButton
      ]}
      onPress={() => setSelectedDate(item.date)}
      activeOpacity={0.8}
    >
      <Text style={[
        styles.dateLabel,
        selectedDate.toDateString() === item.date.toDateString() && styles.selectedDateLabel
      ]}>
        {item.label}
      </Text>
      <Text style={styles.dateValue}>{format(item.date, 'MMM dd')}</Text>
    </TouchableOpacity>
  );

  const renderSlot = ({ item: timeSlot }) => (
    <TouchableOpacity
      style={styles.slotCard}
      onPress={() => selectSlot(timeSlot)}
      activeOpacity={0.8}
    >
      <Icon name="clock" size={20} color="#10B981" />
      <Text style={styles.slotTime}>{timeSlot}</Text>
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
        <Text style={styles.headerTitle} numberOfLines={1}>
          Slots - {branchName}
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* 📅 Date Selector */}
      <FlatList
        data={dates}
        renderItem={renderDateButton}
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.dateContainer}
        contentContainerStyle={styles.dateList}
        keyExtractor={(item) => item.label}
      />

      {/* 📍 Current Date */}
      <View style={styles.dateHeaderContainer}>
        <Text style={styles.dateHeader}>
          {format(selectedDate, 'EEEE, MMMM do, yyyy')}
        </Text>
        <Text style={styles.slotCount}>
          {slots.length} slots available
        </Text>
      </View>

      {error ? (
        <ErrorScreen error={error} onRetry={fetchSlots} />
      ) : slots.length === 0 ? (
        <EmptyScreen selectedDate={selectedDate} />
      ) : (
        <FlatList
          data={slots}
          renderItem={renderSlot}
          keyExtractor={(item) => item}
          numColumns={3}
          refreshControl={
            <RefreshControl 
              refreshing={refreshing} 
              onRefresh={onRefresh}
              colors={['#10B981']}
              tintColor="#10B981"
            />
          }
          contentContainerStyle={styles.gridContainer}
          columnWrapperStyle={styles.slotRow}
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
      <ActivityIndicator size="large" color="#10B981" />
      <Text style={styles.loadingText}>Loading available slots...</Text>
    </View>
  </View>
);

const ErrorScreen = ({ error, onRetry }) => (
  <View style={styles.centerContainer}>
    <Icon name="exclamation-triangle" size={64} color="#F59E0B" />
    <Text style={styles.errorTitle}>{error}</Text>
    <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
      <Text style={styles.retryText}>Refresh Slots</Text>
    </TouchableOpacity>
  </View>
);

const EmptyScreen = ({ selectedDate }) => (
  <View style={styles.centerContainer}>
    <Icon name="calendar-times" size={64} color="#94A3B8" />
    <Text style={styles.emptyTitle}>No slots available</Text>
    <Text style={styles.emptySubtitle}>
      {selectedDate.toDateString() === new Date().toDateString()
        ? 'Try tomorrow for more availability'
        : 'No appointments available for this date'}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC', paddingTop: 0,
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
    backgroundColor: 'rgba(16, 185, 129, 0.05)',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1E293B',
    marginLeft: 16,
    flex: 1,
  },
  headerSpacer: {
    width: 48,
  },

  // 📅 Date Selector
dateContainer: {
  paddingHorizontal: 24,
  paddingVertical: 12,
  marginBottom: 8,
  
},
dateList: {
  paddingHorizontal: 8,
  alignItems: 'center',
},
dateButton: {
  backgroundColor: '#fff',
  paddingHorizontal: 16,
  paddingVertical: 12,
  borderRadius: 16,
  marginRight: 12,
  alignItems: 'center',
  minWidth: 90,
  
  justifyContent: 'center',
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.08,
  shadowRadius: 12,
  elevation: 6,
},
selectedDateButton: {
  backgroundColor: '#10B981',
  shadowColor: '#10B981',
  shadowOpacity: 0.3,
},
dateLabel: {
  fontSize: 13,
  fontWeight: '700',
  color: '#64748B',
  marginBottom: 0,
},
selectedDateLabel: {
  color: '#fff',
},
dateValue: {
  fontSize: 14,
  fontWeight: '800',
  color: '#1E293B',
},


  // 📍 Date Header
  dateHeaderContainer: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    alignItems: 'center',
  },
  dateHeader: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 4,
  },
  slotCount: {
    fontSize: 16,
    color: '#10B981',
    fontWeight: '600',
  },

  // 🎨 Slot Grid
  gridContainer: {
    padding: 20,
    paddingBottom: 60,
  },
  slotRow: {
    justifyContent: 'space-between',
  },
  slotCard: {
    width: SLOT_WIDTH,
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 6,
    borderWidth: 2,
    borderColor: 'rgba(16, 185, 129, 0.2)',
  },
  slotTime: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1E293B',
    marginTop: 4,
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
    fontSize: 22,
    color: '#1E293B',
    textAlign: 'center',
    marginVertical: 12,
    fontWeight: '800',
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 22,
  },
  retryButton: {
    backgroundColor: '#10B981',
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

export default SlotScreen;