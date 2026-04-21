import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  StatusBar,
  Alert, 
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import { appointmentService } from '../../services/appointmentService';

const BookingScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { 
    branchId, branchName, branchLocation,
    serviceId, serviceName, 
    categoryId, categoryName,
    appointmentDate, timeSlot,
  } = route.params || {};

  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const handleBookAppointment = async () => {
    if (!notes.trim()) {
      Alert.alert('Notes Required', 'Please add any special notes for your appointment.');
      return;
    }

    setLoading(true);
    try {
      const appointmentData = {
  branchId: parseInt(branchId),
  serviceId: parseInt(serviceId), 
  serviceType: serviceName,
  appointmentDate,
  timeSlot,
  notes: notes.trim(),
  categoryId: parseInt(categoryId),
};

      console.log('🚀 Booking data:', appointmentData);

      const response = await appointmentService.createAppointment(appointmentData);
      
      console.log('✅ Booking success:', response);
      
      // 🎉 Premium Success Screen
      Alert.alert(
        '🎉 Booking Confirmed!',
        `Your queue is booked successfully!\n\n` +
        `📋 Queue Number: #${response.appointment?.queueNumber || 'N/A'}\n` +
        `📅 Date: ${appointmentDate}\n` +
        `🕒 Time: ${timeSlot}\n\n` +
        `Check QueueStatusScreen for live updates!`,
        [
          {
            text: 'View My Queue',
            style: 'default',
            onPress: () => navigation.replace('QueueStatusScreen', {
              appointmentId: response.appointment?.id,
            }),
          },
          { 
        text: 'Home', 
          onPress: () => navigation.navigate('UserTabs', { screen: 'Home' })  // ✅ Direct Home tab
          },
        ]
      );
    } catch (error) {
      console.error('❌ Booking error:', error.response?.data || error.message);
      const errorMsg = error.response?.data?.message || 'Booking failed. Please try again.';
      Alert.alert('Booking Failed', errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* 🎨 Premium Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Icon name="chevron-left" size={24} color="#64748B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Confirm Booking</Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* 📋 Summary Cards */}
      <View style={styles.summarySection}>
        <Text style={styles.sectionTitle}>Booking Summary</Text>
        
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <View style={styles.iconContainer}>
              <Icon name="clipboard-list" size={20} color="#4F46E5" />
            </View>
            <View style={styles.summaryContent}>
              <Text style={styles.summaryLabel}>{serviceName}</Text>
              <Text style={styles.summarySubtext}>{categoryName}</Text>
            </View>
          </View>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <View style={styles.iconContainer}>
              <Icon name="map-marker-alt" size={20} color="#F59E0B" />
            </View>
            <View style={styles.summaryContent}>
              <Text style={styles.summaryLabel}>{branchName}</Text>
              <Text style={styles.summarySubtext}>{branchLocation}</Text>
            </View>
          </View>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <View style={styles.iconContainer}>
              <Icon name="calendar-alt" size={20} color="#10B981" />
            </View>
            <View style={styles.summaryContent}>
              <Text style={styles.summaryLabel}>
                {appointmentDate} at {timeSlot}
              </Text>
              <Text style={styles.summarySubtext}>Confirmed slot</Text>
            </View>
          </View>
        </View>
      </View>

      {/* ✍️ Notes Section */}
      <View style={styles.notesSection}>
        <Text style={styles.sectionTitle}>Additional Notes <Text style={styles.required}>*</Text></Text>
        <Text style={styles.sectionSubtitle}>Any special requirements or instructions</Text>
        <TextInput
          style={styles.notesInput}
          placeholder="e.g., Mention any special request, assistance, or important details for your visit..."
          placeholderTextColor="#94A3B8"
          multiline
          numberOfLines={4}
          value={notes}
          onChangeText={setNotes}
          textAlignVertical="top"
        />
      </View>

      {/* 🚀 Book Button */}
      <TouchableOpacity
        style={[
          styles.bookButton, 
          (!notes.trim() || loading) && styles.bookButtonDisabled
        ]}
        onPress={handleBookAppointment}
        disabled={!notes.trim() || loading}
        activeOpacity={0.9}
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator color="#fff" size="small" />
            <Text style={styles.bookButtonText}>Creating Queue...</Text>
          </View>
        ) : (
          <View style={styles.bookButtonContent}>
            <Icon name="check-circle" size={24} color="#fff" />
            <Text style={styles.bookButtonText}>Confirm Booking</Text>
          </View>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
};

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
    padding: 12,
    borderRadius: 16,
    backgroundColor: 'rgba(100, 116, 139, 0.1)',
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#1E293B',
    marginLeft: 16,
    flex: 1,
  },
  headerSpacer: {
    width: 48,
  },

  // 📋 Summary Section
  summarySection: {
    padding: 24,
    paddingBottom: 16,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 24,
    textAlign: 'center',
  },
  summaryCard: {
    backgroundColor: '#fff',
    padding: 24,
    borderRadius: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  summaryContent: {
    flex: 1,
  },
  summaryLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 2,
  },
  summarySubtext: {
    fontSize: 15,
    color: '#64748B',
  },

  // ✍️ Notes Section
  notesSection: {
    margin: 24,
    backgroundColor: '#fff',
    padding: 24,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 6,
  },
  sectionSubtitle: {
    fontSize: 15,
    color: '#94A3B8',
    marginBottom: 16,
    lineHeight: 22,
  },
  required: {
    color: '#EF4444',
  },
  notesInput: {
    borderWidth: 2,
    borderColor: 'rgba(79, 70, 229, 0.2)',
    borderRadius: 16,
    padding: 20,
    fontSize: 16,
    textAlignVertical: 'top',
    minHeight: 120,
    backgroundColor: '#F8FAFC',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },

  // 🚀 Book Button
  bookButton: {
    backgroundColor: '#10B981',
    margin: 24,
    padding: 24,
    borderRadius: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 16,
    marginBottom: 40,
  },
  bookButtonDisabled: {
    backgroundColor: '#94A3B8',
  },
  bookButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '800',
  },
});

export default BookingScreen;