import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  ScrollView,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as LocalAuthentication from 'expo-local-authentication';
import { GalaxyBackground } from '../../src/components/GalaxyBackground';
import { colors, moodOptions } from '../../src/theme/colors';
import { useStore } from '../../src/store/useStore';
import { systemMoodApi } from '../../src/api/cosmicApi';

export default function SettingsScreen() {
  const {
    systemMood,
    setSystemMood,
    passcodeEnabled,
    setPasscodeEnabled,
  } = useStore();
  const [biometricAvailable, setBiometricAvailable] = useState(false);

  React.useEffect(() => {
    checkBiometrics();
  }, []);

  const checkBiometrics = async () => {
    const compatible = await LocalAuthentication.hasHardwareAsync();
    const enrolled = await LocalAuthentication.isEnrolledAsync();
    setBiometricAvailable(compatible && enrolled);
  };

  const handleMoodChange = async (mood: string) => {
    try {
      await systemMoodApi.update({ weather: mood });
      setSystemMood(mood);
    } catch (error) {
      Alert.alert('Error', 'Failed to update system mood');
    }
  };

  const handlePasscodeToggle = async (value: boolean) => {
    if (value && biometricAvailable) {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Authenticate to enable app lock',
      });
      if (result.success) {
        setPasscodeEnabled(true);
        Alert.alert('App Lock Enabled', 'Biometric authentication is now required to open the app');
      }
    } else {
      setPasscodeEnabled(false);
    }
  };

  return (
    <GalaxyBackground>
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.title}>Settings</Text>
        </View>

        <ScrollView style={styles.content}>
          {/* System Mood */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              <Ionicons name="cloudy-night" size={18} color={colors.accent.secondary} />
              {' '}System Weather
            </Text>
            <Text style={styles.sectionDescription}>
              Set the emotional weather to represent how the system is feeling
            </Text>
            <View style={styles.moodGrid}>
              {moodOptions.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.moodOption,
                    systemMood === option.value && styles.moodOptionActive,
                  ]}
                  onPress={() => handleMoodChange(option.value)}
                >
                  <Ionicons
                    name={option.icon as any}
                    size={28}
                    color={
                      systemMood === option.value
                        ? colors.accent.primary
                        : colors.text.secondary
                    }
                  />
                  <Text
                    style={[
                      styles.moodLabel,
                      systemMood === option.value && styles.moodLabelActive,
                    ]}
                  >
                    {option.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Security */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              <Ionicons name="shield-checkmark" size={18} color={colors.accent.success} />
              {' '}Privacy & Security
            </Text>
            
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>App Lock</Text>
                <Text style={styles.settingDescription}>
                  {biometricAvailable
                    ? 'Use biometrics to lock the app'
                    : 'Biometric authentication not available'}
                </Text>
              </View>
              <Switch
                value={passcodeEnabled}
                onValueChange={handlePasscodeToggle}
                disabled={!biometricAvailable}
                trackColor={{
                  false: colors.surface.card,
                  true: colors.accent.primary,
                }}
                thumbColor={colors.text.primary}
              />
            </View>

            <TouchableOpacity style={styles.settingButton}>
              <Ionicons name="cloud-upload" size={22} color={colors.accent.secondary} />
              <View style={styles.settingButtonInfo}>
                <Text style={styles.settingLabel}>Cloud Backup</Text>
                <Text style={styles.settingDescription}>Encrypted backup to cloud (coming soon)</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.text.muted} />
            </TouchableOpacity>
          </View>

          {/* About */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              <Ionicons name="information-circle" size={18} color={colors.text.secondary} />
              {' '}About
            </Text>
            
            <View style={styles.aboutCard}>
              <View style={styles.appInfo}>
                <Ionicons name="planet" size={40} color={colors.accent.primary} />
                <View style={styles.appDetails}>
                  <Text style={styles.appName}>Cosmic</Text>
                  <Text style={styles.appVersion}>Version 1.0.0</Text>
                </View>
              </View>
              <Text style={styles.appDescription}>
                A calming space for plural systems to track alters, communicate, and visualize their inner world.
              </Text>
            </View>
          </View>

          {/* Accessibility Note */}
          <View style={styles.accessibilityNote}>
            <Ionicons name="heart" size={16} color={colors.accent.danger} />
            <Text style={styles.accessibilityText}>
              This app is designed with care for the plural community. Your safety and privacy matter.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </GalaxyBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text.primary,
    textShadowColor: colors.accent.primary,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 13,
    color: colors.text.muted,
    marginBottom: 15,
  },
  moodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  moodOption: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface.card,
    borderRadius: 12,
    padding: 15,
    minWidth: 100,
    borderWidth: 1,
    borderColor: colors.surface.border,
  },
  moodOptionActive: {
    borderColor: colors.accent.primary,
    backgroundColor: 'rgba(139, 92, 246, 0.15)',
  },
  moodLabel: {
    color: colors.text.secondary,
    fontSize: 12,
    marginTop: 8,
    textAlign: 'center',
  },
  moodLabelActive: {
    color: colors.accent.primary,
    fontWeight: '600',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface.card,
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.surface.border,
  },
  settingInfo: {
    flex: 1,
  },
  settingLabel: {
    color: colors.text.primary,
    fontSize: 16,
    fontWeight: '500',
  },
  settingDescription: {
    color: colors.text.muted,
    fontSize: 12,
    marginTop: 3,
  },
  settingButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface.card,
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.surface.border,
    gap: 12,
  },
  settingButtonInfo: {
    flex: 1,
  },
  aboutCard: {
    backgroundColor: colors.surface.card,
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.surface.border,
  },
  appInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    marginBottom: 15,
  },
  appDetails: {
    flex: 1,
  },
  appName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.text.primary,
  },
  appVersion: {
    fontSize: 13,
    color: colors.text.muted,
  },
  appDescription: {
    fontSize: 14,
    color: colors.text.secondary,
    lineHeight: 20,
  },
  accessibilityNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: 12,
    padding: 15,
    gap: 10,
    marginBottom: 40,
  },
  accessibilityText: {
    flex: 1,
    fontSize: 13,
    color: colors.text.secondary,
    lineHeight: 18,
  },
});
