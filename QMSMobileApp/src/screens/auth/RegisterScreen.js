import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import { useAuth } from '../../context/AuthContext';
import { useNavigation } from '@react-navigation/native';

const RegisterScreen = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  
  const { register } = useAuth();
  const navigation = useNavigation();

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!formData.email.includes('@')) newErrors.email = 'Valid email required';
    if (!formData.phone.trim()) newErrors.phone = 'Phone is required';
    else if (formData.phone.length < 10) newErrors.phone = 'Valid phone required';
    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 6) newErrors.password = 'Password must be 6+ characters';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const result = await register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        password: formData.password,
      });

      if (result.success) {
        navigation.navigate('OTP', { email: formData.email });
      } else {
        Alert.alert('Registration Failed', result.message || 'Please try again');
      }
    } catch (error) {
      Alert.alert('Error', 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const updateFormField = (field, value) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#4F46E5" />
      
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.header}>
          <Icon name="user-plus" size={64} color="rgba(255,255,255,0.9)" />
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Join QMS in 1 minute</Text>
        </View>

        <View style={styles.formCard}>
          <View style={styles.inputGroup}>

            {/* Name */}
            <View style={styles.inputContainer}>
              <Icon name="user" size={20} color="#6B7280" style={styles.inputIcon} />
              <TextInput
                style={[styles.input, styles.normalInput, errors.name && styles.inputError]}
                placeholder="Full Name"
                value={formData.name}
                onChangeText={(value) => updateFormField('name', value)}
                autoCapitalize="words"
                placeholderTextColor="#9CA3AF"
              />
            </View>
            {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}

            {/* Email */}
            <View style={styles.inputContainer}>
              <Icon name="envelope" size={20} color="#6B7280" style={styles.inputIcon} />
              <TextInput
                style={[styles.input, styles.normalInput, errors.email && styles.inputError]}
                placeholder="Email Address"
                value={formData.email}
                onChangeText={(value) => updateFormField('email', value)}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholderTextColor="#9CA3AF"
              />
            </View>
            {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}

            {/* Phone */}
            <View style={styles.inputContainer}>
              <Icon name="phone" size={20} color="#6B7280" style={styles.inputIcon} />
              <TextInput
                style={[styles.input, styles.normalInput, errors.phone && styles.inputError]}
                placeholder="Phone Number"
                value={formData.phone}
                onChangeText={(value) => updateFormField('phone', value)}
                keyboardType="phone-pad"
                placeholderTextColor="#9CA3AF"
              />
            </View>
            {errors.phone && <Text style={styles.errorText}>{errors.phone}</Text>}

            {/* Password */}
            <View style={styles.inputContainer}>
              <Icon name="lock" size={20} color="#6B7280" style={styles.inputIcon} />
              <TextInput
                style={[styles.input, styles.passwordInput, errors.password && styles.inputError]}
                placeholder="Password (6+ characters)"
                value={formData.password}
                onChangeText={(value) => updateFormField('password', value)}
                secureTextEntry={!showPassword}
                placeholderTextColor="#9CA3AF"
              />
              <TouchableOpacity 
                style={styles.passwordToggle}
                onPress={() => setShowPassword(!showPassword)}
              >
                <Icon 
                  name={showPassword ? 'eye-slash' : 'eye'} 
                  size={18} 
                  color="#6B7280" 
                />
              </TouchableOpacity>
            </View>
            {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
          </View>

          <TouchableOpacity 
            style={[styles.registerButton, loading && styles.registerButtonDisabled]}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator color="#fff" size="small" />
                <Text style={styles.registerButtonText}>Creating Account...</Text>
              </View>
            ) : (
              <>
                <Icon name="user-plus" size={20} color="#fff" />
                <Text style={styles.registerButtonText}>Create Account</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.loginButton}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.loginButtonText}>
              Already have an account? Sign In
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  keyboardView: { flex: 1 },

  header: {
    flex: 0.35,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 40,
    backgroundColor: '#4F46E5',
  },

  title: { fontSize: 32, fontWeight: '900', color: '#fff', marginTop: 20 },
  subtitle: { fontSize: 18, color: 'rgba(255,255,255,0.9)', marginTop: 8 },

  formCard: {
    flex: 1,
    marginTop: -50,
    padding: 32,
    paddingTop: 60,
  },

  inputGroup: { gap: 24, marginBottom: 32 },

  inputContainer: { position: 'relative' },

  inputIcon: {
    position: 'absolute',
    left: 20,
    top: 20,
    zIndex: 1,
  },

  input: {
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 20,
    padding: 20,
    paddingLeft: 64,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
    color: '#1F2937', // ✅ visible text
    textAlignVertical: 'center', // ✅ Android fix
    includeFontPadding: false,   // ✅ Android fix
    elevation: 6,
  },

  normalInput: {
    paddingRight: 20, // ✅ no extra space
  },

  passwordInput: {
    paddingRight: 60, // ✅ space for eye icon
  },

  inputError: {
    borderColor: '#EF4444',
  },

  passwordToggle: {
    position: 'absolute',
    right: 20,
    top: 20,
  },

  errorText: {
    color: '#EF4444',
    fontSize: 14,
    marginLeft: 16,
    marginTop: 4,
  },

  registerButton: {
    flexDirection: 'row',
    backgroundColor: '#10B981',
    padding: 22,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    elevation: 10,
    marginBottom: 24,
  },

  registerButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },

  registerButtonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '900',
  },

  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  loginButton: {
    paddingVertical: 16,
    alignItems: 'center',
  },

  loginButtonText: {
    color: '#4F46E5',
    fontSize: 18,
    fontWeight: '700',
  },
});

export default RegisterScreen;