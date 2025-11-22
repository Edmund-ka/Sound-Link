import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MUSIC_GENRES } from '../constants/Genres';

/**
 * Card component for displaying public group chats
 */
export default function PublicChatCard({ chat, onPress }) {
  // Get genre emoji
  const genreInfo = MUSIC_GENRES.find(g => g.id === chat.genre);
  const genreEmoji = genreInfo?.emoji || '🎵';
  const genreName = genreInfo?.name || chat.genre;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.cardContent}>
        {/* Chat Image or Icon */}
        {chat.image ? (
          <Image source={{ uri: chat.image }} style={styles.chatImage} />
        ) : (
          <View style={styles.chatImagePlaceholder}>
            <Text style={styles.genreEmoji}>{genreEmoji}</Text>
          </View>
        )}

        {/* Chat Info */}
        <View style={styles.chatInfo}>
          <Text style={styles.chatName} numberOfLines={1}>
            {chat.name}
          </Text>
          <Text style={styles.chatDescription} numberOfLines={2}>
            {chat.description || 'Join to chat about music!'}
          </Text>

          {/* Footer with genre and member count */}
          <View style={styles.footer}>
            <View style={styles.genreTag}>
              <Text style={styles.genreText}>{genreName}</Text>
            </View>
            <View style={styles.memberInfo}>
              <Ionicons name="people" size={14} color="rgba(255, 255, 255, 0.7)" />
              <Text style={styles.memberCount}>
                {chat.memberCount || 0}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 16,
    marginRight: 16,
    width: 280,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  cardContent: {
    flexDirection: 'row',
    padding: 12,
  },
  chatImage: {
    width: 70,
    height: 70,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  chatImagePlaceholder: {
    width: 70,
    height: 70,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  genreEmoji: {
    fontSize: 32,
  },
  chatInfo: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'space-between',
  },
  chatName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
    fontFamily: 'Inter-VariableFont',
    marginBottom: 4,
  },
  chatDescription: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.7)',
    fontFamily: 'Inter-VariableFont',
    lineHeight: 18,
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  genreTag: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  genreText: {
    fontSize: 11,
    color: 'white',
    fontWeight: '600',
    fontFamily: 'Inter-VariableFont',
  },
  memberInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  memberCount: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    fontFamily: 'Inter-VariableFont',
  },
});

