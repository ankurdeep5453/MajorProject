import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import { useNavigation } from '@react-navigation/native';
import api from '../../services/api';

const ForgotPassword = () => {
  const navigation = useNavigation();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleForgotPassword = async () => {
    if (!email.trim() || !email.includes('@')) {
      Alert.alert('Invalid Email', 'Please enter a valid email address');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email: email.trim() });

      // ✅ WEBSITE EXACT SUCCESS MESSAGE
      Alert.alert(
        'Reset Email Sent!',
        'Password reset link sent to your email. Please check your inbox.',
        [{ text: 'OK', onPress: () => setSent(true) }]
      );

    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <SentScreen email={email} onBack={() => navigation.navigate('Login')} />
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#EF4444" />
      
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.content}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Icon name="chevron-left" size={24} color="#fff" />
          </TouchableOpacity>

          <Icon name="key" size={80} color="rgba(255,255,255,0.9)" style={styles.icon} />
          
          {/* ✅ WEBSITE EXACT TITLE & SUBTITLE */}
          <Text style={styles.title}>Forgot Your Password?</Text>
          <Text style={styles.subtitle}>
            Enter your email address below and we'll send you a link to reset it.
          </Text>

          <View style={styles.inputContainer}>
            <Icon name="envelope" size={20} color="#fff" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Enter your email"
              placeholderTextColor="#9CA3AF"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <TouchableOpacity 
            style={[styles.resetButton, loading && styles.resetButtonDisabled]}
            onPress={handleForgotPassword}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              // ✅ WEBSITE EXACT BUTTON TEXT
              <Text style={styles.resetButtonText}>Send Reset Link</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.loginButton}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.loginButtonText}>Back to Login</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const SentScreen = ({ email, onBack }) => (
  <SafeAreaView style={styles.container}>
    <StatusBar barStyle="dark-content" backgroundColor="#10B981" />
    
    <KeyboardAvoidingView behavior="height" style={styles.keyboardView}>
      <View style={styles.content}>
        <Icon name="check-circle" size={100} color="#10B981" style={styles.successIcon} />
        
        <Text style={styles.successTitle}>Reset Code Sent!</Text>
        <Text style={styles.successSubtitle}>
          Check your inbox at <Text style={styles.email}>{email}</Text>{'\n'}
          We've sent a reset-link to reset your password
        </Text>

        <TouchableOpacity style={styles.nextButton} onPress={onBack}>
          <Text style={styles.nextButtonText}>Back to Login</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  </SafeAreaView>
);

const styles = StyleSheet.create({
  // ✅ OPTIONAL WEBSITE COLOR
  container: {
    flex: 1,
    backgroundColor: '#2563eb',
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  backButton: {
    position: 'absolute',
    top: 20,
    left: 20,
    zIndex: 1,
    padding: 12,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  icon: {
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: '#fff',
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    marginBottom: 48,
    lineHeight: 24,
  },
  inputContainer: {
    position: 'relative',
    marginBottom: 32,
    width: '100%',
  },
  inputIcon: {
    position: 'absolute',
    left: 20,
    top: 20,
    zIndex: 1,
  },
  input: {
  flex: 1,
  borderRadius: 20,
  padding: 20,
  paddingLeft: 64,
  fontSize: 16,
  backgroundColor: '#fff',
  color: '#000',

  shadowColor: '#000',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.1,
  shadowRadius: 12,
  elevation: 6,
},
  resetButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 48,
    paddingVertical: 20,
    borderRadius: 24,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
    marginBottom: 24,
  },
  resetButtonDisabled: {
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  resetButtonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '900',
  },
  loginButton: {
    paddingVertical: 16,
  },
  loginButtonText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 18,
    fontWeight: '700',
  },

  successIcon: {
    marginBottom: 32,
  },
  successTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#1E293B',
    marginBottom: 12,
    textAlign: 'center',
  },
  successSubtitle: {
    fontSize: 16,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 48,
  },
  email: {
    fontWeight: '700',
    color: '#10B981',
  },
  nextButton: {
    backgroundColor: '#10B981',
    paddingHorizontal: 48,
    paddingVertical: 20,
    borderRadius: 24,
    elevation: 12,
  },
  nextButtonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '900',
  },
});

export default ForgotPassword;