import AntDesign from '@expo/vector-icons/AntDesign';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useRef, useState } from 'react';
import { Animated, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { IconSymbol } from '../../../components/ui/icon-symbol.jsx';
import { Colors } from '../../../constants/Colors.js';
import { useRouter } from 'expo-router';

export default function ChatScreen() {
    const [activeTab, setActiveTab] = useState('friends');
    const [searchExpanded, setSearchExpanded] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const searchInputRef = useRef(null);
    const searchHeight = useRef(new Animated.Value(0)).current;
    const router = useRouter();

    const toggleSearch = () => {
        if (searchExpanded) {
            // Close search
            setSearchQuery('');
            Animated.timing(searchHeight, {
                toValue: 0,
                duration: 300,
                useNativeDriver: false,
            }).start(() => {
                setSearchExpanded(false);
            });
        } else {
            // Open search
            setSearchExpanded(true);
            Animated.timing(searchHeight, {
                toValue: 60,
                duration: 300,
                useNativeDriver: false,
            }).start(() => {
                searchInputRef.current?.focus();
            });
        }
    };

    const collapseSearch = () => {
        setSearchQuery('');
        Animated.timing(searchHeight, {
            toValue: 0,
            duration: 300,
            useNativeDriver: false,
        }).start(() => {
            setSearchExpanded(false);
        });
    };

    const handleChatPress = (chatId, chatName, chatAvatar) => {
        router.push({
            pathname: '/(tabs)/chat/[id]',
            params: { id: chatId, name: chatName, avatar: chatAvatar }
        });
    };

    return (
        <LinearGradient
            colors={Colors.gradient.primary}
            style={styles.container}
        >
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Messages</Text>
                <View style={styles.headerIcons}>
                    <TouchableOpacity 
                        style={[styles.headerIcon, searchExpanded && styles.headerIconActive]} 
                        onPress={toggleSearch}
                    >
                        <IconSymbol name="magnifyingglass" size={24} color="white" />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.headerIcon}>
                        <AntDesign name="plus" size={20} color="white" />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Search Bar - Appears below header when expanded */}
            <Animated.View style={[styles.searchBarContainer, { height: searchHeight, opacity: searchHeight.interpolate({ inputRange: [0, 60], outputRange: [0, 1] }) }]}>
                <View style={styles.searchInputContainer}>
                    <IconSymbol name="magnifyingglass" size={20} color="rgba(255, 255, 255, 0.6)" />
                    <TextInput
                        ref={searchInputRef}
                        style={styles.searchInput}
                        placeholder="Search messages..."
                        placeholderTextColor="rgba(255, 255, 255, 0.5)"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        returnKeyType="search"
                        editable={searchExpanded}
                        pointerEvents={searchExpanded ? 'auto' : 'none'}
                    />
                    <TouchableOpacity 
                        onPress={collapseSearch} 
                        style={styles.closeButton}
                        disabled={!searchExpanded}
                    >
                        <Ionicons name="close" size={20} color="white" />
                    </TouchableOpacity>
                </View>
            </Animated.View>

            {/* Toggle Tabs */}
            <View style={styles.tabContainer}>
                <TouchableOpacity 
                    style={[styles.tab, activeTab === 'friends' && styles.activeTab]}
                    onPress={() => setActiveTab('friends')}
                >
                    <Text style={[styles.tabText, activeTab === 'friends' && styles.activeTabText]}>
                        Friends
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity 
                    style={[styles.tab, activeTab === 'groups' && styles.activeTab]}
                    onPress={() => setActiveTab('groups')}
                >
                    <Text style={[styles.tabText, activeTab === 'groups' && styles.activeTabText]}>
                        Group Chats
                    </Text>
                </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.chatList} contentContainerStyle={{ paddingBottom: 110 }} showsVerticalScrollIndicator={false}>
                {activeTab === 'friends' ? (
                    // Friends Tab Content
                    <View style={styles.section}>
                        <TouchableOpacity style={styles.chatItem} onPress={() => handleChatPress('john-doe', 'John Doe', 'JD')}>
                            <View style={styles.avatar}>
                                <Text style={styles.avatarText}>JD</Text>
                            </View>
                            <View style={styles.chatContent}>
                                <Text style={styles.chatName}>John Doe</Text>
                                <Text style={styles.lastMessage}>Hey! Check out this new track...</Text>
                            </View>
                            <View style={styles.chatMeta}>
                                <Text style={styles.time}>2m</Text>
                                <View style={styles.unreadBadge}>
                                    <Text style={styles.unreadCount}>2</Text>
                                </View>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.chatItem} onPress={() => handleChatPress('sarah-music', 'Sarah Music', 'SM')}>
                            <View style={styles.avatar}>
                                <Text style={styles.avatarText}>SM</Text>
                            </View>
                            <View style={styles.chatContent}>
                                <Text style={styles.chatName}>Sarah Music</Text>
                                <Text style={styles.lastMessage}>The concert was amazing!</Text>
                            </View>
                            <View style={styles.chatMeta}>
                                <Text style={styles.time}>1h</Text>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.chatItem} onPress={() => handleChatPress('mike-johnson', 'Mike Johnson', 'MJ')}>
                            <View style={styles.avatar}>
                                <Text style={styles.avatarText}>MJ</Text>
                            </View>
                            <View style={styles.chatContent}>
                                <Text style={styles.chatName}>Mike Johnson</Text>
                                <Text style={styles.lastMessage}>Thanks for the playlist!</Text>
                            </View>
                            <View style={styles.chatMeta}>
                                <Text style={styles.time}>3h</Text>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.chatItem} onPress={() => handleChatPress('alex-lee', 'Alex Lee', 'AL')}>
                            <View style={styles.avatar}>
                                <Text style={styles.avatarText}>AL</Text>
                            </View>
                            <View style={styles.chatContent}>
                                <Text style={styles.chatName}>Alex Lee</Text>
                                <Text style={styles.lastMessage}>New album dropped today!</Text>
                            </View>
                            <View style={styles.chatMeta}>
                                <Text style={styles.time}>5h</Text>
                                <View style={styles.unreadBadge}>
                                    <Text style={styles.unreadCount}>1</Text>
                                </View>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.chatItem} onPress={() => handleChatPress('emma-wilson', 'Emma Wilson', 'EM')}>
                            <View style={styles.avatar}>
                                <Text style={styles.avatarText}>EM</Text>
                            </View>
                            <View style={styles.chatContent}>
                                <Text style={styles.chatName}>Emma Wilson</Text>
                                <Text style={styles.lastMessage}>Can't wait for the concert!</Text>
                            </View>
                            <View style={styles.chatMeta}>
                                <Text style={styles.time}>6h</Text>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.chatItem} onPress={() => handleChatPress('david-johnson', 'David Johnson', 'DJ')}>
                            <View style={styles.avatar}>
                                <Text style={styles.avatarText}>DJ</Text>
                            </View>
                            <View style={styles.chatContent}>
                                <Text style={styles.chatName}>David Johnson</Text>
                                <Text style={styles.lastMessage}>Check out my new mix</Text>
                            </View>
                            <View style={styles.chatMeta}>
                                <Text style={styles.time}>8h</Text>
                                <View style={styles.unreadBadge}>
                                    <Text style={styles.unreadCount}>3</Text>
                                </View>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.chatItem} onPress={() => handleChatPress('lisa-chen', 'Lisa Chen', 'LS')}>
                            <View style={styles.avatar}>
                                <Text style={styles.avatarText}>LS</Text>
                            </View>
                            <View style={styles.chatContent}>
                                <Text style={styles.chatName}>Lisa Chen</Text>
                                <Text style={styles.lastMessage}>Thanks for the recommendation!</Text>
                            </View>
                            <View style={styles.chatMeta}>
                                <Text style={styles.time}>1d</Text>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.chatItem} onPress={() => handleChatPress('ryan-taylor', 'Ryan Taylor', 'RT')}>
                            <View style={styles.avatar}>
                                <Text style={styles.avatarText}>RT</Text>
                            </View>
                            <View style={styles.chatContent}>
                                <Text style={styles.chatName}>Ryan Taylor</Text>
                                <Text style={styles.lastMessage}>The festival was incredible!</Text>
                            </View>
                            <View style={styles.chatMeta}>
                                <Text style={styles.time}>2d</Text>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.chatItem} onPress={() => handleChatPress('kate-martinez', 'Kate Martinez', 'KM')}>
                            <View style={styles.avatar}>
                                <Text style={styles.avatarText}>KM</Text>
                            </View>
                            <View style={styles.chatContent}>
                                <Text style={styles.chatName}>Kate Martinez</Text>
                                <Text style={styles.lastMessage}>New playlist is fire 🔥</Text>
                            </View>
                            <View style={styles.chatMeta}>
                                <Text style={styles.time}>3d</Text>
                                <View style={styles.unreadBadge}>
                                    <Text style={styles.unreadCount}>2</Text>
                                </View>
                            </View>
                        </TouchableOpacity>
                    </View>
                ) : (
                    // Group Chats Tab Content
                    <View style={styles.section}>
                        <TouchableOpacity style={styles.chatItem} onPress={() => handleChatPress('indie-music-lovers', 'Indie Music Lovers', '🎵')}>
                            <View style={styles.groupAvatar}>
                                <Text style={styles.avatarText}>🎵</Text>
                            </View>
                            <View style={styles.chatContent}>
                                <Text style={styles.chatName}>Indie Music Lovers</Text>
                                <Text style={styles.lastMessage}>Alex: New album dropped today!</Text>
                            </View>
                            <View style={styles.chatMeta}>
                                <Text style={styles.time}>5m</Text>
                                <View style={styles.unreadBadge}>
                                    <Text style={styles.unreadCount}>5</Text>
                                </View>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.chatItem} onPress={() => handleChatPress('rock-roll-crew', 'Rock & Roll Crew', '🎸')}>
                            <View style={styles.groupAvatar}>
                                <Text style={styles.avatarText}>🎸</Text>
                            </View>
                            <View style={styles.chatContent}>
                                <Text style={styles.chatName}>Rock & Roll Crew</Text>
                                <Text style={styles.lastMessage}>Emma: Who's going to the show?</Text>
                            </View>
                            <View style={styles.chatMeta}>
                                <Text style={styles.time}>1h</Text>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.chatItem} onPress={() => handleChatPress('hip-hop-heads', 'Hip Hop Heads', '🎤')}>
                            <View style={styles.groupAvatar}>
                                <Text style={styles.avatarText}>🎤</Text>
                            </View>
                            <View style={styles.chatContent}>
                                <Text style={styles.chatName}>Hip Hop Heads</Text>
                                <Text style={styles.lastMessage}>DJ Mike: Fresh beats incoming</Text>
                            </View>
                            <View style={styles.chatMeta}>
                                <Text style={styles.time}>2h</Text>
                                <View style={styles.unreadBadge}>
                                    <Text style={styles.unreadCount}>1</Text>
                                </View>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.chatItem} onPress={() => handleChatPress('jazz-enthusiasts', 'Jazz Enthusiasts', '🎹')}>
                            <View style={styles.groupAvatar}>
                                <Text style={styles.avatarText}>🎹</Text>
                            </View>
                            <View style={styles.chatContent}>
                                <Text style={styles.chatName}>Jazz Enthusiasts</Text>
                                <Text style={styles.lastMessage}>Lisa: Check out this Miles Davis track</Text>
                            </View>
                            <View style={styles.chatMeta}>
                                <Text style={styles.time}>4h</Text>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.chatItem} onPress={() => handleChatPress('electronic-music-fans', 'Electronic Music Fans', '🎧')}>
                            <View style={styles.groupAvatar}>
                                <Text style={styles.avatarText}>🎧</Text>
                            </View>
                            <View style={styles.chatContent}>
                                <Text style={styles.chatName}>Electronic Music Fans</Text>
                                <Text style={styles.lastMessage}>DJ Mike: New synth sounds incoming</Text>
                            </View>
                            <View style={styles.chatMeta}>
                                <Text style={styles.time}>6h</Text>
                                <View style={styles.unreadBadge}>
                                    <Text style={styles.unreadCount}>4</Text>
                                </View>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.chatItem} onPress={() => handleChatPress('blues-soul', 'Blues & Soul', '🎺')}>
                            <View style={styles.groupAvatar}>
                                <Text style={styles.avatarText}>🎺</Text>
                            </View>
                            <View style={styles.chatContent}>
                                <Text style={styles.chatName}>Blues & Soul</Text>
                                <Text style={styles.lastMessage}>Sarah: This B.B. King solo is legendary</Text>
                            </View>
                            <View style={styles.chatMeta}>
                                <Text style={styles.time}>8h</Text>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.chatItem} onPress={() => handleChatPress('classical-music-society', 'Classical Music Society', '🎻')}>
                            <View style={styles.groupAvatar}>
                                <Text style={styles.avatarText}>🎻</Text>
                            </View>
                            <View style={styles.chatContent}>
                                <Text style={styles.chatName}>Classical Music Society</Text>
                                <Text style={styles.lastMessage}>Emma: Beethoven's 9th never gets old</Text>
                            </View>
                            <View style={styles.chatMeta}>
                                <Text style={styles.time}>1d</Text>
                                <View style={styles.unreadBadge}>
                                    <Text style={styles.unreadCount}>2</Text>
                                </View>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.chatItem} onPress={() => handleChatPress('drum-circle', 'Drum Circle', '🥁')}>
                            <View style={styles.groupAvatar}>
                                <Text style={styles.avatarText}>🥁</Text>
                            </View>
                            <View style={styles.chatContent}>
                                <Text style={styles.chatName}>Drum Circle</Text>
                                <Text style={styles.lastMessage}>Alex: Practice session this weekend?</Text>
                            </View>
                            <View style={styles.chatMeta}>
                                <Text style={styles.time}>2d</Text>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.chatItem} onPress={() => handleChatPress('acoustic-sessions', 'Acoustic Sessions', '🎤')}>
                            <View style={styles.groupAvatar}>
                                <Text style={styles.avatarText}>🎤</Text>
                            </View>
                            <View style={styles.chatContent}>
                                <Text style={styles.chatName}>Acoustic Sessions</Text>
                                <Text style={styles.lastMessage}>Mike: Open mic night was amazing!</Text>
                            </View>
                            <View style={styles.chatMeta}>
                                <Text style={styles.time}>3d</Text>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.chatItem} onPress={() => handleChatPress('music-producers', 'Music Producers', '🎵')}>
                            <View style={styles.groupAvatar}>
                                <Text style={styles.avatarText}>🎵</Text>
                            </View>
                            <View style={styles.chatContent}>
                                <Text style={styles.chatName}>Music Producers</Text>
                                <Text style={styles.lastMessage}>Lisa: New beat pack available</Text>
                            </View>
                            <View style={styles.chatMeta}>
                                <Text style={styles.time}>4d</Text>
                                <View style={styles.unreadBadge}>
                                    <Text style={styles.unreadCount}>1</Text>
                                </View>
                            </View>
                        </TouchableOpacity>
                    </View>
                )}
            </ScrollView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        paddingTop: 60,
        paddingHorizontal: 20,
        paddingBottom: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 30,
        fontWeight: 'bold',
        color: 'white',
        fontFamily: 'InstrumentSerif-Regular',
    },
    headerIcons: {
        flexDirection: 'row',
        gap: 15,
        alignItems: 'center',
    },
    headerIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerIconActive: {
        backgroundColor: Colors.secondary,
    },
    searchBarContainer: {
        paddingHorizontal: 20,
        marginBottom: 10,
        overflow: 'hidden',
    },
    searchInputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: 25,
        paddingHorizontal: 15,
        paddingVertical: 15,
        gap: 10,
        marginTop: 0,
    },
    searchInput: {
        flex: 1,
        color: 'white',
        fontSize: 16,
        fontFamily: 'Inter-VariableFont',
        paddingVertical: 0,
    },
    closeButton: {
        padding: 2,
    },
    plusText: {
        color: 'white',
        fontSize: 24,
        fontWeight: 'bold',
    },
    tabContainer: {
        flexDirection: 'row',
        marginHorizontal: 20,
        marginBottom: 15,
        borderRadius: 25,
        padding: 2,
        gap: 10,
        backdropFilter: 'blur(20px)',
    },
    tab: {
        flex: 1,
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 20,
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(10px)',
    },
    activeTab: {
        backgroundColor: Colors.secondary,
    },
    tabText: {
        fontSize: 16,
        fontWeight: '600',
        color: 'white',
        opacity: 0.7,
        fontFamily: 'InstrumentSerif-Regular',
    },
    activeTabText: {
        opacity: 1,
        color: 'white',
    },
    chatList: {
        flex: 1,
        paddingHorizontal: 10,
    },
    section: {
        marginBottom: 30,
    },
    chatItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 15,
        paddingHorizontal: 15,
        marginBottom: 10,
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: Colors.secondary,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 15,
    },
    groupAvatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: 'rgba(155, 101, 226, 0.3)',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 15,
    },
    avatarText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },
    chatContent: {
        flex: 1,
    },
    chatName: {
        fontSize: 16,
        fontWeight: '600',
        color: 'white',
        marginBottom: 4,
        fontFamily: 'InstrumentSerif-Regular',
    },
    lastMessage: {
        fontSize: 14,
        color: 'white',
        opacity: 0.7,
        fontFamily: 'Inter-VariableFont',
    },
    chatMeta: {
        alignItems: 'flex-end',
    },
    time: {
        fontSize: 12,
        color: 'white',
        opacity: 0.6,
        marginBottom: 5,
        fontFamily: 'Inter-VariableFont',
    },
    unreadBadge: {
        backgroundColor: Colors.secondary,
        borderRadius: 10,
        minWidth: 20,
        height: 20,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 6,
    },
    unreadCount: {
        color: 'white',
        fontSize: 12,
        fontWeight: 'bold',
    },
});

