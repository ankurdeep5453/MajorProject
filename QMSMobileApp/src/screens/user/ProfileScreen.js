import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  RefreshControl,
  StatusBar,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const ProfileScreen = () => {
  const { user, logout } = useAuth();  // ✅ Keep logout only

  const [refreshing, setRefreshing] = useState(false);
  const [editing, setEditing] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Profile form
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
  });

  // Password form
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // ✅ LOAD USER DATA ON MOUNT
  useEffect(() => {
    fetchProfile();
  }, []);

  // ✅ REAL API: Fetch fresh profile
  const fetchProfile = async () => {
    try {
      const response = await api.get('/users/me');
      const userData = response.data;
      setFormData({
        name: userData.name || '',
        email: userData.email || '',
        phone: userData.phone || '',
      });
    } catch (error) {
      console.log('Profile load error:', error);
    }
  };

  // ✅ REAL API: Pull-to-refresh
  const onRefresh = async () => {
    setRefreshing(true);
    await fetchProfile();
    setRefreshing(false);
  };

  // ✅ REAL API: SAVE PROFILE (PUT /users/me)
  const handleSaveProfile = async () => {
    if (!formData.name.trim()) {
      Alert.alert('❌ Error', 'Name is required');
      return;
    }

    try {
      const response = await api.put('/users/me', {
        name: formData.name.trim(),
        phone: formData.phone,
      });
      
      Alert.alert('✅ Success', 'Profile updated successfully!');
      setEditing(false);
    } catch (error) {
      Alert.alert(
        '❌ Error', 
        error.response?.data?.message || 'Failed to update profile'
      );
    }
  };

  // ✅ REAL API: CHANGE PASSWORD (PUT /users/me/change-password)
  const handleChangePassword = async () => {
    const { currentPassword, newPassword, confirmPassword } = passwordData;

    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert('❌ Error', 'All fields required');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('❌ Error', 'Passwords do not match');
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert('❌ Error', 'Password must be 6+ characters');
      return;
    }

    try {
      await api.put('/users/me/change-password', {
        currentPassword,
        newPassword,
      });
      
      Alert.alert('✅ Success', 'Password updated successfully!');
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch (error) {
      Alert.alert(
        '❌ Error', 
        error.response?.data?.message || 'Password change failed'
      );
    }
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { 
        text: 'Logout', 
        style: 'destructive', 
        onPress: () => {
          logout();
          // Optional: navigate to login
        }
      },
    ]);
  };

  if (!user) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#4F46E5" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <ScrollView
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh}
            colors={['#4F46E5']}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* 🎨 AVATAR HEADER */}
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {formData.name.charAt(0).toUpperCase() || 'U'}
            </Text>
          </View>
          <Text style={styles.name}>{formData.name || user.name}</Text>
          <Text style={styles.email}>{formData.email}</Text>
        </View>

        {/* 👤 PROFILE EDIT */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Icon name="user" size={24} color="#4F46E5" />
            <Text style={styles.sectionTitle}>Profile Information</Text>
          </View>

          <TextInput
            style={[styles.input, editing && styles.inputActive]}
            value={formData.name}
            editable={editing}
            onChangeText={(text) => setFormData({ ...formData, name: text })}
            placeholder="Full Name"
          />

          <TextInput
            style={styles.input}
            value={formData.email}
            editable={false}
            placeholder="Email"
          />

          <TextInput
            style={[styles.input, editing && styles.inputActive]}
            value={formData.phone}
            editable={editing}
            keyboardType="phone-pad"
            onChangeText={(text) => setFormData({ ...formData, phone: text })}
            placeholder="Phone Number"
          />

          <View style={styles.buttonRow}>
            {editing ? (
              <>
                <TouchableOpacity
                  style={[styles.button, styles.cancelButton]}
                  onPress={() => {
                    setEditing(false);
                    fetchProfile(); // Reset to original
                  }}
                >
                  <Text style={styles.buttonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.button, styles.saveButton]}
                  onPress={handleSaveProfile}
                >
                  <Text style={styles.buttonText}>Save Changes</Text>
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity
                style={styles.button}
                onPress={() => setEditing(true)}
              >
                <Text style={styles.buttonText}>Edit Profile</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* 🔐 PASSWORD CHANGE */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Icon name="lock" size={24} color="#EF4444" />
            <Text style={styles.sectionTitle}>Change Password</Text>
          </View>

          <TextInput
            style={styles.input}
            placeholder="Current Password"
            secureTextEntry={!showPassword}
            value={passwordData.currentPassword}
            onChangeText={(text) => 
              setPasswordData({ ...passwordData, currentPassword: text })
            }
            onSubmitEditing={() => setShowPassword(false)}
          />

          <TouchableOpacity
            style={styles.eyeButton}
            onPress={() => setShowPassword(!showPassword)}
          >
            <Icon 
              name={showPassword ? "eye-slash" : "eye"} 
              size={20} 
              color="#94A3B8" 
            />
          </TouchableOpacity>

          <TextInput
            style={styles.input}
            placeholder="New Password"
            secureTextEntry
            value={passwordData.newPassword}
            onChangeText={(text) => 
              setPasswordData({ ...passwordData, newPassword: text })
            }
          />

          <TextInput
            style={styles.input}
            placeholder="Confirm New Password"
            secureTextEntry
            value={passwordData.confirmPassword}
            onChangeText={(text) => 
              setPasswordData({ ...passwordData, confirmPassword: text })
            }
          />

          <TouchableOpacity
            style={styles.button}
            onPress={handleChangePassword}
            disabled={!passwordData.newPassword || passwordData.newPassword.length < 6}
          >
            <Text style={styles.buttonText}>Update Password</Text>
          </TouchableOpacity>
        </View>

        {/* 🚪 LOGOUT */}
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          activeOpacity={0.8}
        >
          <Icon name="sign-out-alt" size={24} color="#fff" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default ProfileScreen;

// ================= ENHANCED STYLES =================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },

  centerContainer: {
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
    alignItems: 'center',
    padding: 40,
    paddingTop: 60,
    backgroundColor: '#fff',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 6,
  },

  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#4F46E5',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 12,
  },

  avatarText: {
    color: '#fff',
    fontSize: 36,
    fontWeight: '800',
  },

  name: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1E293B',
    marginTop: 16,
  },

  email: {
    fontSize: 16,
    color: '#64748B',
    marginTop: 4,
  },

  section: {
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 12,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1E293B',
    marginLeft: 12,
  },

  input: {
    borderWidth: 2,
    borderColor: '#E2E8F0',
    padding: 16,
    borderRadius: 16,
    fontSize: 16,
    marginBottom: 16,
    backgroundColor: '#F8FAFC',
  },

  inputActive: {
    borderColor: '#4F46E5',
  },

  eyeButton: {
    position: 'absolute',
    right: 16,
    top: 60,  // Adjust based on input position
    padding: 8,
  },

  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },

  button: {
    flex: 1,
    backgroundColor: '#4F46E5',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
  },

  cancelButton: {
    backgroundColor: '#E2E8F0',
  },

  saveButton: {
    backgroundColor: '#10B981',
  },

  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },

  logoutButton: {
    flexDirection: 'row',
    backgroundColor: '#EF4444',
    margin: 20,
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },

  logoutText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
});