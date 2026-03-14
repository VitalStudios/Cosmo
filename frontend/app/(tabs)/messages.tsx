import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  ScrollView,
  TextInput,
  RefreshControl,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { GalaxyBackground } from '../../src/components/GalaxyBackground';
import { colors } from '../../src/theme/colors';
import { useStore, Alter, Message } from '../../src/store/useStore';
import { alterApi, messageApi } from '../../src/api/cosmicApi';

export default function MessagesScreen() {
  const { alters, messages, setAlters, setMessages, addMessage } = useStore();
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [newMessage, setNewMessage] = useState('');
  const [selectedFrom, setSelectedFrom] = useState<string | null>(null);
  const [showFromPicker, setShowFromPicker] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [altersData, messagesData] = await Promise.all([
        alterApi.getAll(),
        messageApi.getAll(),
      ]);
      setAlters(altersData);
      setMessages(messagesData);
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

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;

    try {
      const message = await messageApi.create({
        from_alter_id: selectedFrom || undefined,
        content: newMessage.trim(),
        is_system_wide: true,
      });
      addMessage(message);
      setNewMessage('');
    } catch (error) {
      Alert.alert('Error', 'Failed to send message');
    }
  };

  const getAlterById = (id?: string) => alters.find((a) => a.id === id);

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    }
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  // Group messages by date
  const groupedMessages = messages.reduce((groups: { [key: string]: Message[] }, message) => {
    const date = formatDate(message.created_at);
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(message);
    return groups;
  }, {});

  return (
    <GalaxyBackground>
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.title}>Internal Messages</Text>
          <Text style={styles.subtitle}>Leave notes for the system</Text>
        </View>

        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={100}
        >
          <ScrollView
            style={styles.messageList}
            contentContainerStyle={styles.messageListContent}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={colors.accent.primary}
              />
            }
          >
            {messages.length === 0 && !loading && (
              <View style={styles.emptyState}>
                <Ionicons name="chatbubbles-outline" size={60} color={colors.text.muted} />
                <Text style={styles.emptyText}>No messages yet</Text>
                <Text style={styles.emptySubtext}>Start a conversation with the system</Text>
              </View>
            )}

            {Object.entries(groupedMessages).map(([date, dateMessages]) => (
              <View key={date}>
                <View style={styles.dateDivider}>
                  <View style={styles.dividerLine} />
                  <Text style={styles.dateText}>{date}</Text>
                  <View style={styles.dividerLine} />
                </View>
                {dateMessages.map((message) => {
                  const fromAlter = getAlterById(message.from_alter_id);
                  return (
                    <View key={message.id} style={styles.messageCard}>
                      <View style={styles.messageHeader}>
                        <View style={styles.senderInfo}>
                          {fromAlter ? (
                            <>
                              <View
                                style={[
                                  styles.senderDot,
                                  { backgroundColor: fromAlter.star_color },
                                ]}
                              />
                              <Text style={styles.senderName}>{fromAlter.name}</Text>
                            </>
                          ) : (
                            <>
                              <Ionicons
                                name="person-circle"
                                size={20}
                                color={colors.text.muted}
                              />
                              <Text style={styles.senderName}>Anonymous</Text>
                            </>
                          )}
                        </View>
                        <Text style={styles.messageTime}>
                          {formatTime(message.created_at)}
                        </Text>
                      </View>
                      <Text style={styles.messageContent}>{message.content}</Text>
                      {message.is_system_wide && (
                        <View style={styles.systemBadge}>
                          <Ionicons name="globe" size={12} color={colors.accent.secondary} />
                          <Text style={styles.systemText}>System-wide</Text>
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            ))}
          </ScrollView>

          {/* Message Input */}
          <View style={styles.inputContainer}>
            <TouchableOpacity
              style={styles.fromButton}
              onPress={() => setShowFromPicker(!showFromPicker)}
            >
              {selectedFrom ? (
                <View style={styles.selectedFrom}>
                  <View
                    style={[
                      styles.fromDot,
                      { backgroundColor: getAlterById(selectedFrom)?.star_color || colors.text.muted },
                    ]}
                  />
                  <Text style={styles.fromText} numberOfLines={1}>
                    {getAlterById(selectedFrom)?.name}
                  </Text>
                </View>
              ) : (
                <Ionicons name="person-circle-outline" size={24} color={colors.text.muted} />
              )}
            </TouchableOpacity>
            <TextInput
              style={styles.input}
              value={newMessage}
              onChangeText={setNewMessage}
              placeholder="Leave a message for the system..."
              placeholderTextColor={colors.text.muted}
              multiline
              maxLength={500}
            />
            <TouchableOpacity
              style={[
                styles.sendButton,
                !newMessage.trim() && styles.sendButtonDisabled,
              ]}
              onPress={handleSendMessage}
              disabled={!newMessage.trim()}
            >
              <Ionicons
                name="send"
                size={20}
                color={newMessage.trim() ? colors.text.primary : colors.text.muted}
              />
            </TouchableOpacity>
          </View>

          {/* From Picker */}
          {showFromPicker && (
            <View style={styles.fromPicker}>
              <TouchableOpacity
                style={styles.fromOption}
                onPress={() => {
                  setSelectedFrom(null);
                  setShowFromPicker(false);
                }}
              >
                <Ionicons name="person-circle-outline" size={20} color={colors.text.muted} />
                <Text style={styles.fromOptionText}>Anonymous</Text>
              </TouchableOpacity>
              {alters.map((alter) => (
                <TouchableOpacity
                  key={alter.id}
                  style={styles.fromOption}
                  onPress={() => {
                    setSelectedFrom(alter.id);
                    setShowFromPicker(false);
                  }}
                >
                  <View
                    style={[
                      styles.fromOptionDot,
                      { backgroundColor: alter.star_color },
                    ]}
                  />
                  <Text style={styles.fromOptionText}>{alter.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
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
  subtitle: {
    fontSize: 14,
    color: colors.text.secondary,
    marginTop: 4,
  },
  messageList: {
    flex: 1,
  },
  messageListContent: {
    padding: 20,
    paddingBottom: 100,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 80,
  },
  emptyText: {
    color: colors.text.secondary,
    fontSize: 18,
    marginTop: 15,
  },
  emptySubtext: {
    color: colors.text.muted,
    fontSize: 14,
    marginTop: 5,
  },
  dateDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 15,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.surface.border,
  },
  dateText: {
    color: colors.text.muted,
    fontSize: 12,
    paddingHorizontal: 10,
  },
  messageCard: {
    backgroundColor: colors.surface.card,
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.surface.border,
  },
  messageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  senderInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  senderDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  senderName: {
    color: colors.text.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  messageTime: {
    color: colors.text.muted,
    fontSize: 12,
  },
  messageContent: {
    color: colors.text.secondary,
    fontSize: 15,
    lineHeight: 22,
  },
  systemBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 10,
  },
  systemText: {
    color: colors.accent.secondary,
    fontSize: 11,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: colors.background.medium,
    borderTopWidth: 1,
    borderTopColor: colors.surface.border,
    paddingHorizontal: 15,
    paddingVertical: 10,
    gap: 10,
  },
  fromButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedFrom: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  fromDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  fromText: {
    color: colors.text.primary,
    fontSize: 10,
    marginTop: 2,
  },
  input: {
    flex: 1,
    backgroundColor: colors.surface.card,
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    color: colors.text.primary,
    fontSize: 15,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: colors.surface.border,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.accent.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: colors.surface.card,
  },
  fromPicker: {
    position: 'absolute',
    bottom: 70,
    left: 15,
    backgroundColor: colors.background.medium,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.surface.border,
    padding: 10,
    maxHeight: 200,
    width: 180,
  },
  fromOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    gap: 10,
  },
  fromOptionDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  fromOptionText: {
    color: colors.text.primary,
    fontSize: 14,
  },
});
