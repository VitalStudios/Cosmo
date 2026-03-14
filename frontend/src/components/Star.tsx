import React from 'react';
import { View, StyleSheet, TouchableOpacity, Text, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  useSharedValue,
} from 'react-native-reanimated';
import { colors } from '../theme/colors';

interface StarProps {
  name: string;
  color: string;
  size: number;
  isFronting: boolean;
  isCoFronting: boolean;
  onPress: () => void;
  style?: any;
}

export const Star: React.FC<StarProps> = ({
  name,
  color,
  size,
  isFronting,
  isCoFronting,
  onPress,
  style,
}) => {
  const pulseScale = useSharedValue(1);

  React.useEffect(() => {
    if (isFronting) {
      pulseScale.value = withRepeat(
        withSequence(
          withTiming(1.15, { duration: 1200 }),
          withTiming(1, { duration: 1200 })
        ),
        -1,
        true
      );
    } else {
      pulseScale.value = withTiming(1, { duration: 300 });
    }
  }, [isFronting]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  const baseSize = 44 * size;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[styles.container, style]}
    >
      <Animated.View style={[styles.starWrapper, animatedStyle]}>
        {/* Outer glow layer */}
        <View
          style={[
            styles.glowOuter,
            {
              width: baseSize * 2,
              height: baseSize * 2,
              backgroundColor: color,
              opacity: isFronting ? 0.25 : 0.15,
              borderRadius: baseSize,
            },
          ]}
        />
        
        {/* Middle glow layer */}
        <View
          style={[
            styles.glowMiddle,
            {
              width: baseSize * 1.5,
              height: baseSize * 1.5,
              backgroundColor: color,
              opacity: isFronting ? 0.4 : 0.25,
              borderRadius: baseSize * 0.75,
            },
          ]}
        />
        
        {/* Star core with gradient effect */}
        <View
          style={[
            styles.core,
            {
              width: baseSize,
              height: baseSize,
              backgroundColor: color,
              borderRadius: baseSize / 2,
              borderWidth: 2,
              borderColor: 'rgba(255,255,255,0.3)',
            },
          ]}
        >
          <Ionicons
            name="star"
            size={baseSize * 0.45}
            color="rgba(255,255,255,0.95)"
          />
        </View>
        
        {/* Fronting indicator */}
        {(isFronting || isCoFronting) && (
          <View style={styles.frontingBadge}>
            <View style={styles.frontingDot}>
              <Ionicons
                name="radio-button-on"
                size={14}
                color={colors.accent.success}
              />
            </View>
          </View>
        )}
      </Animated.View>
      
      {/* Name label */}
      <Text style={styles.name} numberOfLines={1}>
        {name}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 80,
    minHeight: 80,
  },
  starWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  glowOuter: {
    position: 'absolute',
  },
  glowMiddle: {
    position: 'absolute',
  },
  core: {
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#fff',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.6,
        shadowRadius: 15,
      },
      android: {
        elevation: 8,
      },
      web: {
        boxShadow: '0 0 20px rgba(255,255,255,0.5)',
      },
    }),
  },
  frontingBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
  },
  frontingDot: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 10,
    padding: 1,
  },
  name: {
    color: colors.text.primary,
    fontSize: 12,
    fontWeight: '500',
    marginTop: 10,
    textAlign: 'center',
    maxWidth: 85,
    ...Platform.select({
      web: {
        textShadow: '0 1px 3px rgba(0,0,0,0.8)',
      },
      default: {
        textShadowColor: 'rgba(0,0,0,0.8)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 3,
      },
    }),
  },
});
