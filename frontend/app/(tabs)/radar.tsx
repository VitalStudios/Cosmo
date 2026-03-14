import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Text,
  ScrollView,
  RefreshControl,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle, G, Text as SvgText } from 'react-native-svg';
import Animated, {
  useAnimatedStyle,
  withRepeat,
  withTiming,
  useSharedValue,
  withSequence,
} from 'react-native-reanimated';
import { GalaxyBackground } from '../../src/components/GalaxyBackground';
import { colors } from '../../src/theme/colors';
import { useStore, Alter } from '../../src/store/useStore';
import { alterApi, frontingApi } from '../../src/api/cosmicApi';

const { width } = Dimensions.get('window');
const RADAR_SIZE = width - 60;
const CENTER = RADAR_SIZE / 2;

export default function RadarScreen() {
  const { alters, setAlters, updateAlter } = useStore();
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const sweepAngle = useSharedValue(0);

  useEffect(() => {
    sweepAngle.value = withRepeat(
      withTiming(360, { duration: 4000 }),
      -1,
      false
    );
  }, []);

  const loadData = useCallback(async () => {
    try {
      const altersData = await alterApi.getAll();
      setAlters(altersData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleSetFronting = async (alter: Alter, coFronting: boolean = false) => {
    try {
      if (alter.is_fronting && !coFronting) {
        // Clear fronting
        await frontingApi.clearFronting(alter.id);
        updateAlter(alter.id, { is_fronting: false, is_co_fronting: false });
      } else {
        // Set fronting
        await frontingApi.setFronting(alter.id, coFronting);
        
        if (!coFronting) {
          // Clear all others first
          alters.forEach((a) => {
            if (a.id !== alter.id) {
              updateAlter(a.id, { is_fronting: false, is_co_fronting: false });
            }
          });
        }
        
        updateAlter(alter.id, { is_fronting: true, is_co_fronting: coFronting });
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update fronting status');
    }
  };

  const frontingAlters = alters.filter((a) => a.is_fronting);
  const nearFrontAlters = alters.filter((a) => !a.is_fronting).slice(0, 6);

  const sweepStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${sweepAngle.value}deg` }],
  }));

  return (
    <GalaxyBackground>
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.title}>Fronting Radar</Text>
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.accent.primary}
            />
          }
        >
          {/* Radar Display */}
          <View style={styles.radarContainer}>
            <Svg width={RADAR_SIZE} height={RADAR_SIZE}>
              {/* Radar rings */}
              <Circle
                cx={CENTER}
                cy={CENTER}
                r={CENTER - 10}
                stroke={colors.surface.border}
                strokeWidth={1}
                fill="transparent"
              />
              <Circle
                cx={CENTER}
                cy={CENTER}
                r={CENTER - 60}
                stroke={colors.surface.border}
                strokeWidth={1}
                fill="transparent"
              />
              <Circle
                cx={CENTER}
                cy={CENTER}
                r={CENTER - 110}
                stroke={colors.surface.border}
                strokeWidth={1}
                fill="transparent"
              />
              <Circle
                cx={CENTER}
                cy={CENTER}
                r={30}
                stroke={colors.accent.primary}
                strokeWidth={2}
                fill="rgba(139, 92, 246, 0.2)"
              />

              {/* Zone labels */}
              <SvgText
                x={CENTER}
                y={45}
                textAnchor="middle"
                fill={colors.text.muted}
                fontSize={11}
              >
                Near Front
              </SvgText>

              {/* Fronting alters in center */}
              {frontingAlters.map((alter, index) => {
                const angle = (index / Math.max(frontingAlters.length, 1)) * 360;
                const radius = 50;
                const x = CENTER + Math.cos((angle * Math.PI) / 180) * radius;
                const y = CENTER + Math.sin((angle * Math.PI) / 180) * radius;

                return (
                  <G key={alter.id}>
                    <Circle
                      cx={x}
                      cy={y}
                      r={20}
                      fill={alter.star_color}
                      opacity={0.8}
                    />
                    <Circle
                      cx={x}
                      cy={y}
                      r={25}
                      fill={alter.star_color}
                      opacity={0.3}
                    />
                    <SvgText
                      x={x}
                      y={y + 35}
                      textAnchor="middle"
                      fill={colors.text.primary}
                      fontSize={10}
                    >
                      {alter.name}
                    </SvgText>
                  </G>
                );
              })}

              {/* Near front alters in outer ring */}
              {nearFrontAlters.map((alter, index) => {
                const angle = (index / nearFrontAlters.length) * 360 - 90;
                const radius = CENTER - 60;
                const x = CENTER + Math.cos((angle * Math.PI) / 180) * radius;
                const y = CENTER + Math.sin((angle * Math.PI) / 180) * radius;

                return (
                  <G key={alter.id}>
                    <Circle
                      cx={x}
                      cy={y}
                      r={15}
                      fill={alter.star_color}
                      opacity={0.6}
                    />
                    <SvgText
                      x={x}
                      y={y + 25}
                      textAnchor="middle"
                      fill={colors.text.secondary}
                      fontSize={9}
                    >
                      {alter.name}
                    </SvgText>
                  </G>
                );
              })}
            </Svg>

            {/* Animated sweep line */}
            <Animated.View style={[styles.sweepLine, sweepStyle]}>
              <View style={styles.sweepGradient} />
            </Animated.View>
          </View>

          {/* Currently Fronting Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              <Ionicons name="radio-button-on" size={16} color={colors.accent.success} />
              {' '}Currently Fronting
            </Text>
            {frontingAlters.length === 0 ? (
              <Text style={styles.emptyText}>No one is currently fronting</Text>
            ) : (
              frontingAlters.map((alter) => (
                <TouchableOpacity
                  key={alter.id}
                  style={styles.alterCard}
                  onPress={() => handleSetFronting(alter)}
                >
                  <View style={[styles.alterDot, { backgroundColor: alter.star_color }]} />
                  <View style={styles.alterInfo}>
                    <Text style={styles.alterName}>{alter.name}</Text>
                    {alter.pronouns && (
                      <Text style={styles.alterPronouns}>{alter.pronouns}</Text>
                    )}
                  </View>
                  <View style={styles.frontingBadge}>
                    <Text style={styles.frontingText}>
                      {alter.is_co_fronting ? 'Co-fronting' : 'Fronting'}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </View>

          {/* Quick Switch Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              <Ionicons name="swap-horizontal" size={16} color={colors.accent.secondary} />
              {' '}Quick Switch
            </Text>
            <Text style={styles.sectionHint}>Tap to set fronting, hold for co-fronting</Text>
            <View style={styles.quickSwitchGrid}>
              {alters.map((alter) => (
                <TouchableOpacity
                  key={alter.id}
                  style={[
                    styles.quickSwitchButton,
                    alter.is_fronting && styles.quickSwitchActive,
                  ]}
                  onPress={() => handleSetFronting(alter)}
                  onLongPress={() => handleSetFronting(alter, true)}
                >
                  <View
                    style={[
                      styles.quickSwitchDot,
                      { backgroundColor: alter.star_color },
                    ]}
                  />
                  <Text style={styles.quickSwitchName} numberOfLines={1}>
                    {alter.name}
                  </Text>
                  {alter.is_fronting && (
                    <Ionicons
                      name="checkmark-circle"
                      size={14}
                      color={colors.accent.success}
                      style={styles.checkIcon}
                    />
                  )}
                </TouchableOpacity>
              ))}
            </View>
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
    padding: 20,
  },
  radarContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 30,
  },
  sweepLine: {
    position: 'absolute',
    width: RADAR_SIZE,
    height: RADAR_SIZE,
    alignItems: 'center',
  },
  sweepGradient: {
    width: 2,
    height: RADAR_SIZE / 2,
    backgroundColor: colors.accent.success,
    opacity: 0.6,
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 12,
  },
  sectionHint: {
    fontSize: 12,
    color: colors.text.muted,
    marginBottom: 12,
  },
  emptyText: {
    color: colors.text.muted,
    fontStyle: 'italic',
  },
  alterCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface.card,
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.surface.border,
  },
  alterDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginRight: 12,
  },
  alterInfo: {
    flex: 1,
  },
  alterName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
  },
  alterPronouns: {
    fontSize: 13,
    color: colors.text.secondary,
  },
  frontingBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  frontingText: {
    color: colors.accent.success,
    fontSize: 12,
    fontWeight: '600',
  },
  quickSwitchGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  quickSwitchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface.card,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.surface.border,
    minWidth: 100,
  },
  quickSwitchActive: {
    borderColor: colors.accent.success,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
  },
  quickSwitchDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 8,
  },
  quickSwitchName: {
    color: colors.text.primary,
    fontSize: 14,
    flex: 1,
  },
  checkIcon: {
    marginLeft: 5,
  },
});
