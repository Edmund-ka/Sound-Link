import AntDesign from '@expo/vector-icons/AntDesign';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Image, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { IconSymbol } from '../../../components/ui/icon-symbol.jsx';
import { Colors } from '../../../constants/Colors.js';
import { useRouter } from 'expo-router';
import { useAuth } from '../../../hooks/useAuth';
import { subscribeToUserFriends } from '../../../services/chatService';
import { formatMessageTime } from '../../../services/chatService';
import { subscribeToUserGroupChats, formatGroupMessageTime } from '../../../services/groupChatService';

export default function ChatScreen() {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('friends');
    const [searchExpanded, setSearchExpanded] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [friends, setFriends] = useState([]);
    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingGroups, setLoadingGroups] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const searchInputRef = useRef(null);
    const refreshTrigger = useRef(0);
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

    // Subscribe to friends and their chats with real-time updates
    useEffect(() => {
        if (!user?.uid) return;
        
        console.log('Setting up real-time listener for friends...');
        setLoading(true);
        
        // Subscribe to real-time updates
        const unsubscribe = subscribeToUserFriends(user.uid, (friendsWithChats) => {
            console.log('Real-time update - Friends with chats:', friendsWithChats.length);
            setFriends(friendsWithChats);
            setLoading(false);
            setRefreshing(false);
        });
        
        // Cleanup subscription on unmount
        return () => {
            console.log('Cleaning up friends listener');
            unsubscribe();
        };
    }, [user, refreshTrigger.current]);

    // Subscribe to user's group chats with real-time updates
    useEffect(() => {
        if (!user?.uid) return;
        
        console.log('Setting up real-time listener for group chats...');
        setLoadingGroups(true);
        
        // Subscribe to real-time updates
        const unsubscribe = subscribeToUserGroupChats(user.uid, (groupChats) => {
            console.log('Real-time update - Group chats:', groupChats.length);
            setGroups(groupChats);
            setLoadingGroups(false);
            setRefreshing(false);
        });
        
        // Cleanup subscription on unmount
        return () => {
            console.log('Cleaning up group chats listener');
            unsubscribe();
        };
    }, [user, refreshTrigger.current]);

    const onRefresh = () => {
        setRefreshing(true);
        // Trigger re-subscription by updating the ref
        refreshTrigger.current += 1;
    };

    const handleChatPress = (friendId, chatId) => {
        if (chatId) {
            // Chat exists, navigate to it
            router.push({
                pathname: '/(tabs)/chat/[id]',
                params: { id: chatId, friendId: friendId }
            });
        } else {
            // No chat yet, will be created when user sends first message
            router.push({
                pathname: '/(tabs)/chat/[id]',
                params: { id: 'new', friendId: friendId }
            });
        }
    };

    const handleGroupChatPress = (groupId, isPublic) => {
        router.push({
            pathname: '/(tabs)/chat/[id]',
            params: { 
                id: groupId, 
                isGroup: 'true',
                isPublic: isPublic ? 'true' : 'false'
            }
        });
    };

    const handleCreateGroup = () => {
        router.push('/groups/create');
    };
    
    // Filter friends based on search query
    const filteredFriends = friends.filter(friend => {
        if (!searchQuery.trim()) return true;
        const displayName = (friend.friendProfile.displayName || 'User').toLowerCase();
        const query = searchQuery.toLowerCase();
        return displayName.includes(query);
    });

    // Filter groups based on search query
    const filteredGroups = groups.filter(group => {
        if (!searchQuery.trim()) return true;
        const groupName = (group.name || '').toLowerCase();
        const query = searchQuery.toLowerCase();
        return groupName.includes(query);
    });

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
                    <TouchableOpacity 
                        style={styles.headerIcon}
                        onPress={activeTab === 'groups' ? handleCreateGroup : null}
                    >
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
            
            <ScrollView 
                style={styles.chatList} 
                contentContainerStyle={{ paddingBottom: 110 }} 
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor="white"
                        colors={['white']}
                    />
                }
            >
                {activeTab === 'friends' ? (
                    // Friends Tab Content
                    <View style={styles.section}>
                        {loading ? (
                            <View style={styles.loadingContainer}>
                                <ActivityIndicator size="large" color="white" />
                                <Text style={styles.loadingText}>Loading chats...</Text>
                            </View>
                        ) : filteredFriends.length === 0 ? (
                            <View style={styles.emptyContainer}>
                                <Ionicons name="chatbubbles-outline" size={64} color="rgba(255, 255, 255, 0.3)" />
                                <Text style={styles.emptyText}>
                                    {searchQuery.trim() ? 'No friends found' : 'No friends yet'}
                                </Text>
                                <Text style={styles.emptySubtext}>
                                    {searchQuery.trim() ? 'Try a different search' : 'Add friends from the Discover page to start chatting'}
                                </Text>
                            </View>
                        ) : (
                            filteredFriends.map((friend) => {
                                const displayName = friend.friendProfile.displayName || 'User';
                                const initials = displayName
                                    .split(' ')
                                    .map(word => word[0])
                                    .join('')
                                    .toUpperCase()
                                    .slice(0, 2);
                                
                                return (
                                    <TouchableOpacity 
                                        key={friend.friendId} 
                                        style={styles.chatItem} 
                                        onPress={() => handleChatPress(friend.friendId, friend.chatId)}
                                    >
                                        <View style={styles.avatar}>
                                            {friend.friendProfile.profilePicture ? (
                                                <Image 
                                                    source={{ uri: friend.friendProfile.profilePicture }} 
                                                    style={styles.avatarImage}
                                                />
                                            ) : (
                                                <Text style={styles.avatarText}>{initials}</Text>
                                            )}
                                        </View>
                                        <View style={styles.chatContent}>
                                            <Text style={styles.chatName}>{displayName}</Text>
                                            <Text style={styles.lastMessage} numberOfLines={1}>
                                                {friend.lastMessage 
                                                    ? friend.lastMessage.text 
                                                    : 'No messages yet'}
                                            </Text>
                                        </View>
                                        {friend.lastMessage && (
                                            <View style={styles.chatMeta}>
                                                <Text style={styles.time}>
                                                    {formatMessageTime(friend.lastMessage.createdAt)}
                                                </Text>
                                            </View>
                                        )}
                                    </TouchableOpacity>
                                );
                            })
                        )}
                    </View>
                ) : (
                    // Group Chats Tab Content
                    <View style={styles.section}>
                        {loadingGroups ? (
                            <View style={styles.loadingContainer}>
                                <ActivityIndicator size="large" color="white" />
                                <Text style={styles.loadingText}>Loading groups...</Text>
                            </View>
                        ) : filteredGroups.length === 0 ? (
                            <View style={styles.emptyContainer}>
                                <Ionicons name="people-outline" size={64} color="rgba(255, 255, 255, 0.3)" />
                                <Text style={styles.emptyText}>
                                    {searchQuery.trim() ? 'No groups found' : 'No group chats yet'}
                                </Text>
                                <Text style={styles.emptySubtext}>
                                    {searchQuery.trim() ? 'Try a different search' : 'Create a group or find recommended groups on the Discover page'}
                                </Text>
                            </View>
                        ) : (
                            <>
                                {filteredGroups.map((group) => {
                                    const groupName = group.name || 'Group Chat';
                                    const initials = groupName
                                        .split(' ')
                                        .map(word => word[0])
                                        .join('')
                                        .toUpperCase()
                                        .slice(0, 2);
                                    
                                    return (
                                        <TouchableOpacity 
                                            key={group.id} 
                                            style={styles.chatItem} 
                                            onPress={() => handleGroupChatPress(group.id, group.isPublic)}
                                        >
                                            <View style={styles.groupAvatar}>
                                                {group.image ? (
                                                    <Image 
                                                        source={{ uri: group.image }} 
                                                        style={styles.avatarImage}
                                                    />
                                                ) : (
                                                    <Text style={styles.avatarText}>{initials}</Text>
                                                )}
                                            </View>
                                            <View style={styles.chatContent}>
                                                <View style={styles.groupNameContainer}>
                                                    <Text style={styles.chatName}>{groupName}</Text>
                                                    {!group.isPublic && (
                                                        <Ionicons name="lock-closed" size={14} color="rgba(255, 255, 255, 0.6)" style={styles.lockIcon} />
                                                    )}
                                                </View>
                                                <Text style={styles.lastMessage} numberOfLines={1}>
                                                    {group.lastMessage 
                                                        ? group.lastMessage.text 
                                                        : `${group.memberCount} members`}
                                                </Text>
                                            </View>
                                            {group.lastMessage && (
                                                <View style={styles.chatMeta}>
                                                    <Text style={styles.time}>
                                                        {formatGroupMessageTime(group.lastMessage.createdAt)}
                                                    </Text>
                                                </View>
                                            )}
                                        </TouchableOpacity>
                                    );
                                })}
                            </>
                        )}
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
        overflow: 'hidden',
    },
    avatarImage: {
        width: 50,
        height: 50,
        borderRadius: 25,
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
    loadingContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
    },
    loadingText: {
        color: 'rgba(255, 255, 255, 0.7)',
        fontSize: 16,
        fontFamily: 'Inter-VariableFont',
        marginTop: 16,
    },
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 80,
        paddingHorizontal: 40,
    },
    emptyText: {
        color: 'white',
        fontSize: 20,
        fontFamily: 'InstrumentSerif-Regular',
        marginTop: 20,
        textAlign: 'center',
    },
    emptySubtext: {
        color: 'rgba(255, 255, 255, 0.6)',
        fontSize: 14,
        fontFamily: 'Inter-VariableFont',
        marginTop: 8,
        textAlign: 'center',
        lineHeight: 20,
    },
    groupNameContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    lockIcon: {
        marginLeft: 4,
    },
});

