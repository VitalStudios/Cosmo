import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { colors } from '../theme/colors';

const { width, height } = Dimensions.get('window');

interface GalaxyBackgroundProps {
  children?: React.ReactNode;
}

export const GalaxyBackground: React.FC<GalaxyBackgroundProps> = ({ children }) => {
  // Generate random background stars
  const backgroundStars = React.useMemo(() => {
    const stars = [];
    for (let i = 0; i < 80; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.5 + 0.5,
        opacity: Math.random() * 0.5 + 0.3,
      });
    }
    return stars;
  }, []);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[
          colors.background.dark,
          colors.background.medium,
          colors.background.dark,
        ]}
        locations={[0, 0.5, 1]}
        style={styles.gradient}
      />
      
      {/* Nebula effect */}
      <View style={styles.nebulaContainer}>
        <LinearGradient
          colors={[
            'transparent',
            'rgba(107, 33, 168, 0.15)',
            'rgba(30, 64, 175, 0.1)',
            'transparent',
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.nebula}
        />
      </View>
      
      {/* Background stars */}
      <Svg style={styles.stars} width={width} height={height}>
        <Defs>
          <RadialGradient id="starGlow" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="white" stopOpacity="1" />
            <Stop offset="100%" stopColor="white" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        {backgroundStars.map((star, i) => (
          <Circle
            key={i}
            cx={star.x}
            cy={star.y}
            r={star.r}
            fill="white"
            opacity={star.opacity}
          />
        ))}
      </Svg>
      
      {/* Central galaxy glow */}
      <View style={styles.centerGlow} />
      
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.dark,
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
  nebulaContainer: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.8,
  },
  nebula: {
    flex: 1,
  },
  stars: {
    ...StyleSheet.absoluteFillObject,
  },
  centerGlow: {
    position: 'absolute',
    top: '40%',
    left: '35%',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.nebula.purple,
    opacity: 0.15,
    shadowColor: colors.nebula.purple,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 50,
  },
});
