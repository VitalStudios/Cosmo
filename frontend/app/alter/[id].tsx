import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  ScrollView,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import Animated, {
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  useSharedValue,
} from 'react-native-reanimated';
import { GalaxyBackground } from '../../src/components/GalaxyBackground';
import { colors, starColorOptions } from '../../src/theme/colors';
import { useStore, Alter } from '../../src/store/useStore';
import { alterApi, frontingApi } from '../../src/api/cosmicApi';

const { width } = Dimensions.get('window');

export default function AlterProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { alters, updateAlter, removeAlter } = useStore();
  const [alter, setAlter] = useState<Alter | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    pronouns: '',
    description: '',
    notes: '',
    preferences: '',
    star_color: colors.stars.white,
  });

  const glowOpacity = useSharedValue(0.5);

  useEffect(() => {
    glowOpacity.value = withRepeat(
      withSequence(
        withTiming(0.8, { duration: 2000 }),
        withTiming(0.5, { duration: 2000 })
      ),
      -1,
      true
    );
  }, []);

  useEffect(() => {
    loadAlter();
  }, [id]);

  const loadAlter = async () => {
    try {
      const data = await alterApi.get(id!);
      setAlter(data);
      setEditForm({
        name: data.name,
        pronouns: data.pronouns || '',
        description: data.description || '',
        notes: data.notes || '',
        preferences: data.preferences || '',
        star_color: data.star_color,
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to load alter profile');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!editForm.name.trim()) {
      Alert.alert('Error', 'Name is required');
      return;
    }

    try {
      const updated = await alterApi.update(id!, {
        name: editForm.name.trim(),
        pronouns: editForm.pronouns.trim() || null,
        description: editForm.description.trim() || null,
        notes: editForm.notes.trim() || null,
        preferences: editForm.preferences.trim() || null,
        star_color: editForm.star_color,
      });
      setAlter(updated);
      updateAlter(id!, updated);
      setIsEditing(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to save changes');
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Alter',
      `Are you sure you want to remove ${alter?.name} from your system? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await alterApi.delete(id!);
              removeAlter(id!);
              router.back();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete alter');
            }
          },
        },
      ]
    );
  };

  const handleSetFronting = async () => {
    if (!alter) return;
    
    try {
      if (alter.is_fronting) {
        await frontingApi.clearFronting(alter.id);
        setAlter({ ...alter, is_fronting: false, is_co_fronting: false });
        updateAlter(alter.id, { is_fronting: false, is_co_fronting: false });
      } else {
        await frontingApi.setFronting(alter.id, false);
        // Clear others in local state
        alters.forEach((a) => {
          if (a.id !== alter.id) {
            updateAlter(a.id, { is_fronting: false, is_co_fronting: false });
          }
        });
        setAlter({ ...alter, is_fronting: true, is_co_fronting: false });
        updateAlter(alter.id, { is_fronting: true, is_co_fronting: false });
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update fronting status');
    }
  };

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  if (loading || !alter) {
    return (
      <GalaxyBackground>
        <SafeAreaView style={styles.container}>
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading...</Text>
          </View>
        </SafeAreaView>
      </GalaxyBackground>
    );
  }

  return (
    <GalaxyBackground>
      <SafeAreaView style={styles.container} edges={['top']}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
            </TouchableOpacity>
            <View style={styles.headerActions}>
              {isEditing ? (
                <>
                  <TouchableOpacity
                    style={styles.headerButton}
                    onPress={() => setIsEditing(false)}
                  >
                    <Text style={styles.cancelText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.headerButton, styles.saveButton]}
                    onPress={handleSave}
                  >
                    <Text style={styles.saveText}>Save</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <TouchableOpacity
                    style={styles.headerButton}
                    onPress={() => setIsEditing(true)}
                  >
                    <Ionicons name="pencil" size={20} color={colors.text.primary} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.headerButton}
                    onPress={handleDelete}
                  >
                    <Ionicons name="trash" size={20} color={colors.accent.danger} />
                  </TouchableOpacity>
                </>
              )}
            </View>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {/* Star Avatar */}
            <View style={styles.avatarSection}>
              <Animated.View
                style={[
                  styles.avatarGlow,
                  { backgroundColor: isEditing ? editForm.star_color : alter.star_color },
                  glowStyle,
                ]}
              />
              <View
                style={[
                  styles.avatarInner,
                  { backgroundColor: isEditing ? editForm.star_color : alter.star_color },
                ]}
              >
                <Ionicons name="star" size={50} color="rgba(255,255,255,0.9)" />
              </View>
              {alter.is_fronting && (
                <View style={styles.frontingIndicator}>
                  <Ionicons name="radio-button-on" size={16} color={colors.accent.success} />
                  <Text style={styles.frontingLabel}>Fronting</Text>
                </View>
              )}
            </View>

            {isEditing ? (
              // Edit Mode
              <>
                <View style={styles.formSection}>
                  <Text style={styles.label}>Name</Text>
                  <TextInput
                    style={styles.input}
                    value={editForm.name}
                    onChangeText={(text) => setEditForm({ ...editForm, name: text })}
                    placeholder="Enter name..."
                    placeholderTextColor={colors.text.muted}
                  />
                </View>

                <View style={styles.formSection}>
                  <Text style={styles.label}>Pronouns</Text>
                  <TextInput
                    style={styles.input}
                    value={editForm.pronouns}
                    onChangeText={(text) => setEditForm({ ...editForm, pronouns: text })}
                    placeholder="e.g., they/them, he/him, she/her"
                    placeholderTextColor={colors.text.muted}
                  />
                </View>

                <View style={styles.formSection}>
                  <Text style={styles.label}>Star Color</Text>
                  <View style={styles.colorPicker}>
                    {starColorOptions.map((option) => (
                      <TouchableOpacity
                        key={option.value}
                        style={[
                          styles.colorOption,
                          { backgroundColor: option.value },
                          editForm.star_color === option.value && styles.colorOptionSelected,
                        ]}
                        onPress={() => setEditForm({ ...editForm, star_color: option.value })}
                      />
                    ))}
                  </View>
                </View>

                <View style={styles.formSection}>
                  <Text style={styles.label}>Description</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    value={editForm.description}
                    onChangeText={(text) => setEditForm({ ...editForm, description: text })}
                    placeholder="About this alter..."
                    placeholderTextColor={colors.text.muted}
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                  />
                </View>

                <View style={styles.formSection}>
                  <Text style={styles.label}>Private Notes</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    value={editForm.notes}
                    onChangeText={(text) => setEditForm({ ...editForm, notes: text })}
                    placeholder="Personal notes, triggers, comfort items..."
                    placeholderTextColor={colors.text.muted}
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                  />
                </View>

                <View style={styles.formSection}>
                  <Text style={styles.label}>Preferences</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    value={editForm.preferences}
                    onChangeText={(text) => setEditForm({ ...editForm, preferences: text })}
                    placeholder="Likes, dislikes, needs..."
                    placeholderTextColor={colors.text.muted}
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                  />
                </View>
              </>
            ) : (
              // View Mode
              <>
                <View style={styles.nameSection}>
                  <Text style={styles.alterName}>{alter.name}</Text>
                  {alter.pronouns && (
                    <Text style={styles.pronouns}>{alter.pronouns}</Text>
                  )}
                </View>

                {/* Fronting Button */}
                <TouchableOpacity
                  style={[
                    styles.frontingButton,
                    alter.is_fronting && styles.frontingButtonActive,
                  ]}
                  onPress={handleSetFronting}
                >
                  <Ionicons
                    name={alter.is_fronting ? 'radio-button-on' : 'radio-button-off'}
                    size={22}
                    color={alter.is_fronting ? colors.accent.success : colors.text.secondary}
                  />
                  <Text
                    style={[
                      styles.frontingButtonText,
                      alter.is_fronting && styles.frontingButtonTextActive,
                    ]}
                  >
                    {alter.is_fronting ? 'Currently Fronting' : 'Set as Fronting'}
                  </Text>
                </TouchableOpacity>

                {alter.description && (
                  <View style={styles.infoCard}>
                    <View style={styles.cardHeader}>
                      <Ionicons name="person" size={18} color={colors.accent.primary} />
                      <Text style={styles.cardTitle}>About</Text>
                    </View>
                    <Text style={styles.cardContent}>{alter.description}</Text>
                  </View>
                )}

                {alter.notes && (
                  <View style={styles.infoCard}>
                    <View style={styles.cardHeader}>
                      <Ionicons name="document-text" size={18} color={colors.accent.secondary} />
                      <Text style={styles.cardTitle}>Private Notes</Text>
                    </View>
                    <Text style={styles.cardContent}>{alter.notes}</Text>
                  </View>
                )}

                {alter.preferences && (
                  <View style={styles.infoCard}>
                    <View style={styles.cardHeader}>
                      <Ionicons name="heart" size={18} color={colors.accent.danger} />
                      <Text style={styles.cardTitle}>Preferences</Text>
                    </View>
                    <Text style={styles.cardContent}>{alter.preferences}</Text>
                  </View>
                )}

                {!alter.description && !alter.notes && !alter.preferences && (
                  <View style={styles.emptyContent}>
                    <Ionicons name="create-outline" size={40} color={colors.text.muted} />
                    <Text style={styles.emptyText}>No details added yet</Text>
                    <TouchableOpacity
                      style={styles.addDetailsButton}
                      onPress={() => setIsEditing(true)}
                    >
                      <Text style={styles.addDetailsText}>Add Details</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </>
            )}

            <View style={styles.bottomSpacer} />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </GalaxyBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: colors.text.secondary,
    fontSize: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 10,
  },
  headerButton: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: colors.surface.card,
  },
  saveButton: {
    backgroundColor: colors.accent.primary,
  },
  cancelText: {
    color: colors.text.secondary,
    fontSize: 15,
    fontWeight: '500',
  },
  saveText: {
    color: colors.text.primary,
    fontSize: 15,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 25,
  },
  avatarGlow: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
  },
  avatarInner: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  frontingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 15,
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    gap: 6,
  },
  frontingLabel: {
    color: colors.accent.success,
    fontSize: 13,
    fontWeight: '600',
  },
  nameSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  alterName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.text.primary,
    textAlign: 'center',
  },
  pronouns: {
    fontSize: 16,
    color: colors.text.secondary,
    marginTop: 5,
  },
  frontingButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface.card,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 25,
    gap: 10,
    borderWidth: 1,
    borderColor: colors.surface.border,
  },
  frontingButtonActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderColor: colors.accent.success,
  },
  frontingButtonText: {
    color: colors.text.secondary,
    fontSize: 16,
    fontWeight: '500',
  },
  frontingButtonTextActive: {
    color: colors.accent.success,
  },
  infoCard: {
    backgroundColor: colors.surface.card,
    borderRadius: 16,
    padding: 18,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: colors.surface.border,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
  },
  cardContent: {
    fontSize: 15,
    color: colors.text.secondary,
    lineHeight: 22,
  },
  emptyContent: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    color: colors.text.muted,
    fontSize: 16,
    marginTop: 12,
    marginBottom: 15,
  },
  addDetailsButton: {
    backgroundColor: colors.accent.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  addDetailsText: {
    color: colors.text.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  formSection: {
    marginBottom: 20,
  },
  label: {
    color: colors.text.secondary,
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.surface.card,
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
    color: colors.text.primary,
    fontSize: 16,
    borderWidth: 1,
    borderColor: colors.surface.border,
  },
  textArea: {
    minHeight: 100,
    paddingTop: 12,
  },
  colorPicker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  colorOption: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorOptionSelected: {
    borderColor: colors.text.primary,
  },
  bottomSpacer: {
    height: 50,
  },
});
