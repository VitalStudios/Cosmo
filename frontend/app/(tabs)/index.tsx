import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Text,
  Modal,
  TextInput,
  ScrollView,
  RefreshControl,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import Svg, { Line } from 'react-native-svg';
import { GalaxyBackground } from '../../src/components/GalaxyBackground';
import { Star } from '../../src/components/Star';
import { colors, starColorOptions } from '../../src/theme/colors';
import { useStore, Alter, Connection } from '../../src/store/useStore';
import { alterApi, connectionApi } from '../../src/api/cosmicApi';

const { width, height } = Dimensions.get('window');
const MAP_HEIGHT = height - 200;

export default function GalaxyScreen() {
  const { alters, connections, setAlters, setConnections, addAlter } = useStore();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newAlterName, setNewAlterName] = useState('');
  const [newAlterColor, setNewAlterColor] = useState(colors.stars.white);
  const [selectedAlter, setSelectedAlter] = useState<Alter | null>(null);
  const [connectMode, setConnectMode] = useState(false);
  const [connectFrom, setConnectFrom] = useState<Alter | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [altersData, connectionsData] = await Promise.all([
        alterApi.getAll(),
        connectionApi.getAll(),
      ]);
      setAlters(altersData);
      setConnections(connectionsData);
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

  const handleAddAlter = async () => {
    if (!newAlterName.trim()) return;
    
    try {
      // Position new alters randomly but not too close to edges
      const position = {
        x: 0.2 + Math.random() * 0.6,
        y: 0.2 + Math.random() * 0.6,
      };
      
      const newAlter = await alterApi.create({
        name: newAlterName.trim(),
        star_color: newAlterColor,
        position,
      });
      
      addAlter(newAlter);
      setShowAddModal(false);
      setNewAlterName('');
      setNewAlterColor(colors.stars.white);
    } catch (error) {
      Alert.alert('Error', 'Failed to create alter');
    }
  };

  const handleStarPress = (alter: Alter) => {
    if (connectMode) {
      if (!connectFrom) {
        setConnectFrom(alter);
      } else if (connectFrom.id !== alter.id) {
        createConnection(connectFrom.id, alter.id);
        setConnectFrom(null);
        setConnectMode(false);
      }
    } else {
      router.push(`/alter/${alter.id}`);
    }
  };

  const createConnection = async (from: string, to: string) => {
    try {
      const existing = connections.find(
        (c) =>
          (c.alter1_id === from && c.alter2_id === to) ||
          (c.alter1_id === to && c.alter2_id === from)
      );
      
      if (existing) {
        Alert.alert('Connection Exists', 'These alters are already connected');
        return;
      }
      
      const newConn = await connectionApi.create({
        alter1_id: from,
        alter2_id: to,
        strength: 0.5,
      });
      
      setConnections([...connections, newConn]);
    } catch (error) {
      Alert.alert('Error', 'Failed to create connection');
    }
  };

  const getAlterById = (id: string) => alters.find((a) => a.id === id);

  const frontingAlters = alters.filter((a) => a.is_fronting);
  const nonFrontingAlters = alters.filter((a) => !a.is_fronting);

  return (
    <GalaxyBackground>
      <SafeAreaView style={styles.container} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Galaxy Map</Text>
          <View style={styles.headerButtons}>
            <TouchableOpacity
              style={[
                styles.iconButton,
                connectMode && styles.iconButtonActive,
              ]}
              onPress={() => {
                setConnectMode(!connectMode);
                setConnectFrom(null);
              }}
            >
              <Ionicons
                name="git-network"
                size={22}
                color={connectMode ? colors.accent.primary : colors.text.primary}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => setShowAddModal(true)}
            >
              <Ionicons name="add" size={24} color={colors.text.primary} />
            </TouchableOpacity>
          </View>
        </View>

        {connectMode && (
          <View style={styles.connectBanner}>
            <Ionicons name="information-circle" size={18} color={colors.accent.secondary} />
            <Text style={styles.connectText}>
              {connectFrom
                ? `Tap another star to connect with ${connectFrom.name}`
                : 'Tap a star to start connecting'}
            </Text>
          </View>
        )}

        {/* Galaxy Map */}
        <ScrollView
          style={styles.mapContainer}
          contentContainerStyle={styles.mapContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.accent.primary}
            />
          }
        >
          <View style={[styles.map, { height: MAP_HEIGHT }]}>
            {/* Connection lines */}
            <Svg style={StyleSheet.absoluteFill} width={width} height={MAP_HEIGHT}>
              {connections.map((conn) => {
                const alter1 = getAlterById(conn.alter1_id);
                const alter2 = getAlterById(conn.alter2_id);
                if (!alter1 || !alter2) return null;

                const x1 = alter1.position.x * width;
                const y1 = alter1.position.y * MAP_HEIGHT;
                const x2 = alter2.position.x * width;
                const y2 = alter2.position.y * MAP_HEIGHT;

                return (
                  <Line
                    key={conn.id}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={colors.accent.primary}
                    strokeWidth={conn.strength * 3}
                    strokeOpacity={0.3 + conn.strength * 0.4}
                    strokeDasharray={conn.strength < 0.5 ? '5,5' : undefined}
                  />
                );
              })}
            </Svg>

            {/* Fronting alters near center */}
            {frontingAlters.map((alter, index) => {
              const centerX = 0.4 + (index * 0.1);
              const centerY = 0.4 + (index * 0.05);
              return (
                <View
                  key={alter.id}
                  style={[
                    styles.starContainer,
                    {
                      left: centerX * width - 40,
                      top: centerY * MAP_HEIGHT - 40,
                    },
                  ]}
                >
                  <Star
                    name={alter.name}
                    color={alter.star_color}
                    size={alter.star_size * 1.2}
                    isFronting={alter.is_fronting}
                    isCoFronting={alter.is_co_fronting}
                    onPress={() => handleStarPress(alter)}
                  />
                </View>
              );
            })}

            {/* Non-fronting alters at their positions */}
            {nonFrontingAlters.map((alter) => (
              <View
                key={alter.id}
                style={[
                  styles.starContainer,
                  {
                    left: alter.position.x * width - 40,
                    top: alter.position.y * MAP_HEIGHT - 40,
                  },
                ]}
              >
                <Star
                  name={alter.name}
                  color={alter.star_color}
                  size={alter.star_size}
                  isFronting={false}
                  isCoFronting={false}
                  onPress={() => handleStarPress(alter)}
                />
              </View>
            ))}

            {/* Empty state */}
            {alters.length === 0 && !loading && (
              <View style={styles.emptyState}>
                <Ionicons name="planet" size={60} color={colors.text.muted} />
                <Text style={styles.emptyText}>Your galaxy is empty</Text>
                <Text style={styles.emptySubtext}>Tap + to add your first star</Text>
              </View>
            )}
          </View>
        </ScrollView>

        {/* Add Alter Modal */}
        <Modal
          visible={showAddModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowAddModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Add New Star</Text>
              
              <Text style={styles.inputLabel}>Name</Text>
              <TextInput
                style={styles.input}
                value={newAlterName}
                onChangeText={setNewAlterName}
                placeholder="Enter name..."
                placeholderTextColor={colors.text.muted}
              />
              
              <Text style={styles.inputLabel}>Star Color</Text>
              <View style={styles.colorPicker}>
                {starColorOptions.map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.colorOption,
                      { backgroundColor: option.value },
                      newAlterColor === option.value && styles.colorOptionSelected,
                    ]}
                    onPress={() => setNewAlterColor(option.value)}
                  />
                ))}
              </View>
              
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => setShowAddModal(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.addButton}
                  onPress={handleAddAlter}
                >
                  <Text style={styles.addButtonText}>Add Star</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </GalaxyBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  headerButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButtonActive: {
    backgroundColor: 'rgba(139, 92, 246, 0.3)',
  },
  connectBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(6, 182, 212, 0.2)',
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginHorizontal: 20,
    borderRadius: 10,
    gap: 8,
  },
  connectText: {
    color: colors.accent.secondary,
    fontSize: 14,
  },
  mapContainer: {
    flex: 1,
  },
  mapContent: {
    flexGrow: 1,
  },
  map: {
    width: width,
    position: 'relative',
  },
  starContainer: {
    position: 'absolute',
    width: 80,
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 100,
  },
  emptyText: {
    color: colors.text.secondary,
    fontSize: 20,
    marginTop: 15,
  },
  emptySubtext: {
    color: colors.text.muted,
    fontSize: 14,
    marginTop: 5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalContent: {
    width: width - 40,
    backgroundColor: colors.background.medium,
    borderRadius: 20,
    padding: 25,
    borderWidth: 1,
    borderColor: colors.surface.border,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.text.primary,
    textAlign: 'center',
    marginBottom: 20,
  },
  inputLabel: {
    color: colors.text.secondary,
    fontSize: 14,
    marginBottom: 8,
    marginTop: 10,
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
  colorPicker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 5,
  },
  colorOption: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorOptionSelected: {
    borderColor: colors.text.primary,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 15,
    marginTop: 25,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: colors.surface.card,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: colors.text.secondary,
    fontSize: 16,
    fontWeight: '600',
  },
  addButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: colors.accent.primary,
    alignItems: 'center',
  },
  addButtonText: {
    color: colors.text.primary,
    fontSize: 16,
    fontWeight: '600',
  },
});
