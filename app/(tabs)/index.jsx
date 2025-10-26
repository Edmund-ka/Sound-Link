import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../constants/Colors'; 

//MOCK DATA 
const MOCK_FRIEND_LISTENING = [
  {
    id: 'u1', 
    name: 'Alex', 
    song: 'Maui Wowie',
     artist: 'Kid Cudi', 
     cover: require('../../assets/images/homepage/alex.png'),
  },
  {
    id: 'u2',
    name: 'Jay',
    song: 'Peekaboo',
    artist: 'Kendrick Lamar',
    cover: require('../../assets/images/homepage/jay.png'),
  },
  {
    id: 'u3',
    name: 'Sam',
    song: 'No Pole',
    artist: 'Don Toliver',
    cover: require('../../assets/images/homepage/sam.png'),
  },
  {
    id: 'u4',
    name: 'Mo',
    song: 'FE!N',
    artist: 'Travis Scott',
    cover: require('../../assets/images/homepage/mo.png'),
  },
];

const TOP_LISTENS = [
  { id: 'a1', name: 'KAYTRANADA', cover: require('../../assets/images/homepage/kaytra.png') },
  { id: 'a2', name: 'Kendrick Lamar', cover: require('../../assets/images/homepage/artist2kdot.jpg') },
  { id: 'a3', name: 'Tyler, The Creator', cover: require('../../assets/images/homepage/artist3tyler.jpg') },
  { id: 'a4', name: 'Cochise', cover: require('../../assets/images/homepage/artist4cochise.jpg') },
];

const SOUND_PICKS = [
  { id: 'p1', name: 'The Lo-fis', cover: require('../../assets/images/homepage/infrunami.jpg') },
  { id: 'p2', name: 'Ego Death', cover: require('../../assets/images/homepage/theinternet.jpeg') },
  { id: 'p3', name: 'ZUU', cover: require('../../assets/images/homepage/denzelcurry.jpg') },
  { id: 'p4', name: 'A Great Chaos', cover: require('../../assets/images/homepage/kencarson.jpg') },
];

function FriendListeningRail() {
  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.friendCard}
      activeOpacity={0.8}
      onPress={() => console.log(`Tapped ${item.name}`)}
    >
      {item.cover ? (
        <Image source={item.cover} style={styles.friendImage} resizeMode="cover" />
      ) : (
        <View style={[styles.friendImage, styles.coverFallback]} />
      )}
      <Text numberOfLines={1} style={styles.friendSong}>{item.song}</Text>
      <Text numberOfLines={1} style={styles.friendByline}>@ {item.name} is listening </Text>
    </TouchableOpacity>
  );

  return (
    <FlatList
      horizontal
      data={MOCK_FRIEND_LISTENING}
      keyExtractor={(it) => it.id}
      renderItem={renderItem}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingRight: 12 }}
    />
  );
}

export default function HomeScreen() {
  return (
    <LinearGradient
      colors={Colors.gradient.primary}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.screen}
    >
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <Text style={styles.title}>Home</Text>
        <Text style={styles.subtitle}>Main Feed</Text>
        <Text style={styles.description}>Your main music feed will appear here</Text>

        {/* Search */}
        <View style={styles.section}>
  <View style={styles.searchBar}>
    <Text style={styles.searchText}>Search music, artists, or friends...</Text>
  </View>
</View>


        {/* Top Listens */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Top Listens</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.hRow}
          >
            {TOP_LISTENS.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.listenCard}
                activeOpacity={0.8}
                onPress={() => console.log('Open artist', item.name)}
                accessibilityLabel={`Open ${item.name}`}
              >
                <Image
                  source={typeof item.cover === 'string' ? { uri: item.cover } : item.cover}
                  style={styles.listenImage}
                  resizeMode="cover"
                />
                <Text numberOfLines={1} style={styles.listenName}>
                  {item.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Sound Picks */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sound Picks 4 You</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.hRow}
          >
            {SOUND_PICKS.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.pickCard}
                activeOpacity={0.8}
                onPress={() => console.log('Open playlist', item.name)}
                accessibilityLabel={`Open playlist ${item.name}`}
              >
                <Image
                  source={typeof item.cover === 'string' ? { uri: item.cover } : item.cover}
                  style={styles.pickImage}
                  resizeMode="cover"
                />
                <Text numberOfLines={1} style={styles.pickName}>
                  {item.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Friends Listening */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Friends Listening</Text>
          <FriendListeningRail />
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </LinearGradient>
  );
}

const CARD_BORDER = { borderWidth: 1, borderColor: Colors.gray[700] };
const SURFACE_BG = { backgroundColor: Colors.gray[900] };

const styles = StyleSheet.create({
  screen: { flex: 1 },

  container: {
    paddingHorizontal: 16,
    paddingTop: 80,
    paddingBottom: 40,
    flexGrow: 1,
  },

  // Typography
  title: {
    fontFamily: 'InstrumentSerif-Regular',
    fontSize: 36,
    color: Colors.common.white,
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: 'InstrumentSerif-Italic',
    fontSize: 18,
    color: Colors.gray[400],
    marginBottom: 8,
  },
  description: {
    fontFamily: 'InstrumentSerif-Regular',
    fontSize: 16,
    color: Colors.gray[400],
    fontStyle: 'italic',
    marginBottom: 16,
  },

  section: { marginTop: 20 },
  sectionTitle: {
    fontFamily: 'InstrumentSerif-Regular',
    color: Colors.common.white,
    fontSize: 20,
    marginBottom: 12,
  },

  //Search bar style
searchBar: {
  height: 42,
  borderRadius: 14,
  flexDirection: 'row',
  alignItems: 'center',
  paddingHorizontal: 14,
  backgroundColor: Colors.gray[900],
  borderWidth: 1,
  borderColor: Colors.gray[700],
},
searchText: {
  fontFamily: 'Inter-VariableFont',
  fontSize: 14,
  color: Colors.gray[400],
},

  // Horizontal rows
  hRow: { paddingRight: 12 },

  // Top Listens
  listenCard: {
    width: 110,
    marginRight: 14,
    alignItems: 'center',
  },
  listenImage: {
    width: 110,
    height: 110,
    borderRadius: 14,
    backgroundColor: Colors.gray[900],
    borderWidth: 1,
    borderColor: Colors.gray[700],
    marginBottom: 6,
    overflow: 'hidden',
  },
  listenName: {
    fontFamily: 'Inter-VariableFont',
    fontSize: 12,
    color: Colors.gray[300],
    textAlign: 'center',
    width: 100,
  },

  // Sound Picks
  pickCard: {
    width: 120,
    marginRight: 14,
    alignItems: 'center',
  },
  pickImage: {
    width: 120,
    height: 120,
    borderRadius: 14,
    backgroundColor: Colors.gray[900],
    borderWidth: 1,
    borderColor: Colors.gray[700],
    marginBottom: 6,
    overflow: 'hidden',
  },
  pickName: {
    fontFamily: 'Inter-VariableFont',
    fontSize: 12,
    color: Colors.gray[300],
    textAlign: 'center',
    width: 110,
  },

  // Friends Listening 
  friendCard: {
    width: 120,              
    marginRight: 14,
    alignItems: 'center',
    padding: 0,              
  },
  friendImage: {
    width: 120,
    height: 120,
    borderRadius: 14,
    backgroundColor: Colors.gray[900],
    borderWidth: 1,
    borderColor: Colors.gray[700],
    marginBottom: 6,
    overflow: 'hidden',
  },
  friendSong: {
    fontFamily: 'InstrumentSerif-Regular',
    fontSize: 13,
    color: Colors.common.white,
    textAlign: 'center',
    width: 110,
    marginBottom: 2,
  },
  friendByline: {
    fontFamily: 'Inter-VariableFont',
    fontSize: 12,
    color: Colors.gray[400],
    textAlign: 'center',
    width: 110,
  },

  // (legacy styles kept in case they're used elsewhere)
  cardWrapper: { marginRight: 14 },
  albumCard: {
    width: 115,
    height: 130,
    borderRadius: 14,
    ...SURFACE_BG,
    ...CARD_BORDER,
  },
  playlistCard: {
    width: 150,
    height: 130,
    borderRadius: 14,
    ...SURFACE_BG,
    ...CARD_BORDER,
  },
  coverFallback: { backgroundColor: Colors.gray[800] },
});
