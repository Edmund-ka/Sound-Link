import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter, useNavigation } from 'expo-router';
import React, { useState, useRef, useEffect } from 'react';
import { 
    ActivityIndicator,
    Alert,
    Image,
    KeyboardAvoidingView, 
    Platform, 
    ScrollView, 
    StyleSheet, 
    Text, 
    TextInput, 
    TouchableOpacity, 
    View 
} from 'react-native';
import { Colors } from '../../../constants/Colors.js';
import { useAuth } from '../../../hooks/useAuth';
import { getUserProfile, createChat, sendMessage, getGroupChat, sendGroupMessage } from '../../../services/firestoreService';
import { subscribeToChatMessages, formatMessageDetailTime } from '../../../services/chatService';
import { subscribeToGroupChatMessages, formatGroupMessageDetailTime } from '../../../services/groupChatService';

export default function ChatDetailScreen() {
    const { id: paramChatId, friendId, isGroup, isPublic } = useLocalSearchParams();
    const { user } = useAuth();
    const router = useRouter();
    const navigation = useNavigation();
    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState([]);
    const [chatId, setChatId] = useState(paramChatId !== 'new' ? paramChatId : null);
    const [friendProfile, setFriendProfile] = useState(null);
    const [groupChat, setGroupChat] = useState(null);
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const scrollViewRef = useRef(null);
    const unsubscribeRef = useRef(null);
    
    const isGroupChat = isGroup === 'true';
    const isPublicGroup = isPublic === 'true';

    // Load chat (1-on-1 or group) and setup
    useEffect(() => {
        if (!user?.uid) return;
        if (!isGroupChat && !friendId) return;
        if (isGroupChat && !chatId) return;
        
        const initializeChat = async () => {
            try {
                setLoading(true);
                
                if (isGroupChat) {
                    // Load group chat
                    const group = await getGroupChat(chatId, isPublicGroup);
                    setGroupChat(group);
                    
                    // Subscribe to group messages
                    const unsubscribe = subscribeToGroupChatMessages(
                        chatId, 
                        isPublicGroup, 
                        (newMessages) => {
                            setMessages(newMessages);
                            setLoading(false);
                        }
                    );
                    
                    unsubscribeRef.current = unsubscribe;
                } else {
                    // Load 1-on-1 chat
                    const profile = await getUserProfile(friendId);
                    setFriendProfile(profile);
                    
                    // Get or create chat if needed
                    let activeChatId = chatId;
                    if (!activeChatId || activeChatId === 'new') {
                        activeChatId = await createChat(user.uid, friendId);
                        setChatId(activeChatId);
                    }
                    
                    // Subscribe to messages
                    if (activeChatId) {
                        const unsubscribe = subscribeToChatMessages(activeChatId, (newMessages) => {
                            setMessages(newMessages);
                            setLoading(false);
                        });
                        
                        unsubscribeRef.current = unsubscribe;
                    }
                }
            } catch (error) {
                console.error('Error initializing chat:', error);
                setLoading(false);
                Alert.alert('Error', 'Could not load chat. Please try again.');
            }
        };
        
        initializeChat();
        
        // Cleanup
        return () => {
            if (unsubscribeRef.current) {
                unsubscribeRef.current();
            }
        };
    }, [user, friendId, chatId, isGroupChat, isPublicGroup]);

    // Hide tab bar on this screen
    useEffect(() => {
        const parent = navigation.getParent();
        if (parent) {
            parent.setOptions({
                tabBarStyle: { display: 'none' },
            });
        }

        // Show tab bar when leaving this screen
        return () => {
            if (parent) {
                parent.setOptions({
                    tabBarStyle: {
                        display: 'flex',
                        position: 'absolute',
                        bottom: 20,
                        left: 20,
                        right: 20,
                        height: 75,
                        borderRadius: 40,
                        backgroundColor: 'rgba(255, 255, 255, 0.08)',
                        borderWidth: 0,
                        borderColor: 'rgba(255, 255, 255, 0.2)',
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 8 },
                        shadowOpacity: 0.35,
                        shadowRadius: 16,
                        marginHorizontal: 15,
                        elevation: 8,
                        overflow: 'hidden',
                        paddingBottom: Platform.OS === 'ios' ? 20 : 10,
                        paddingTop: 10,
                    },
                });
            }
        };
    }, [navigation]);

    // Scroll to bottom when messages change
    useEffect(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
    }, [messages]);

    const handleSend = async () => {
        if (!message.trim() || !chatId || !user?.uid || sending) return;
        
        const messageText = message.trim();
        setMessage(''); // Clear input immediately
        setSending(true);
        
        try {
            if (isGroupChat) {
                await sendGroupMessage(chatId, isPublicGroup, user.uid, messageText);
            } else {
                await sendMessage(chatId, user.uid, messageText);
            }
        } catch (error) {
            console.error('Error sending message:', error);
            Alert.alert('Error', 'Could not send message. Please try again.');
            setMessage(messageText); // Restore message on error
        } finally {
            setSending(false);
        }
    };

    const handleGroupInfo = () => {
        if (isGroupChat && chatId) {
            router.push({
                pathname: '/groups/settings/[id]',
                params: { id: chatId, isPublic: isPublicGroup ? 'true' : 'false' }
            });
        }
    };

    return (
        <LinearGradient
            colors={Colors.gradient.primary}
            style={styles.container}
        >
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity 
                    style={styles.backButton} 
                    onPress={() => router.back()}
                >
                    <Ionicons name="chevron-back" size={28} color="white" />
                </TouchableOpacity>
                
                <View style={styles.headerCenter}>
                    {loading ? (
                        <ActivityIndicator size="small" color="white" />
                    ) : isGroupChat && groupChat ? (
                        <>
                            <View style={[styles.avatar, styles.groupAvatar]}>
                                {groupChat.image ? (
                                    <Image 
                                        source={{ uri: groupChat.image }} 
                                        style={styles.avatarImage}
                                    />
                                ) : (
                                    <Text style={styles.avatarText}>
                                        {(groupChat.name || 'Group')
                                            .split(' ')
                                            .map(word => word[0])
                                            .join('')
                                            .toUpperCase()
                                            .slice(0, 2)}
                                    </Text>
                                )}
                            </View>
                            <View style={styles.groupHeaderInfo}>
                                <Text style={styles.headerTitle}>
                                    {groupChat.name || 'Group Chat'}
                                </Text>
                                <Text style={styles.groupMemberCount}>
                                    {groupChat.memberCount} {groupChat.memberCount === 1 ? 'member' : 'members'}
                                </Text>
                            </View>
                        </>
                    ) : friendProfile ? (
                        <>
                            <View style={styles.avatar}>
                                {friendProfile.profilePicture ? (
                                    <Image 
                                        source={{ uri: friendProfile.profilePicture }} 
                                        style={styles.avatarImage}
                                    />
                                ) : (
                                    <Text style={styles.avatarText}>
                                        {(friendProfile.displayName || 'User')
                                            .split(' ')
                                            .map(word => word[0])
                                            .join('')
                                            .toUpperCase()
                                            .slice(0, 2)}
                                    </Text>
                                )}
                            </View>
                            <Text style={styles.headerTitle}>
                                {friendProfile.displayName || 'User'}
                            </Text>
                        </>
                    ) : (
                        <Text style={styles.headerTitle}>Chat</Text>
                    )}
                </View>

                <TouchableOpacity 
                    style={styles.moreButton}
                    onPress={isGroupChat ? handleGroupInfo : null}
                >
                    <Ionicons name="ellipsis-vertical" size={24} color="white" />
                </TouchableOpacity>
            </View>

            {/* Messages */}
            <ScrollView 
                ref={scrollViewRef}
                style={styles.messagesContainer}
                contentContainerStyle={styles.messagesContent}
                showsVerticalScrollIndicator={false}
            >
                {loading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="white" />
                        <Text style={styles.loadingText}>Loading messages...</Text>
                    </View>
                ) : messages.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="chatbubbles-outline" size={64} color="rgba(255, 255, 255, 0.3)" />
                        <Text style={styles.emptyText}>No messages yet</Text>
                        <Text style={styles.emptySubtext}>Send a message to start the conversation</Text>
                    </View>
                ) : (
                    messages.map((msg) => {
                        const isMyMessage = msg.from === user?.uid;
                        return (
                            <View
                                key={msg.id}
                                style={[
                                    styles.messageWrapper,
                                    isMyMessage ? styles.myMessageWrapper : styles.theirMessageWrapper
                                ]}
                            >
                                {isGroupChat && !isMyMessage && msg.senderName && (
                                    <Text style={styles.senderName}>{msg.senderName}</Text>
                                )}
                                <View
                                    style={[
                                        styles.messageBubble,
                                        isMyMessage ? styles.myMessage : styles.theirMessage
                                    ]}
                                >
                                    <Text style={styles.messageText}>{msg.text}</Text>
                                </View>
                                <Text style={styles.messageTime}>
                                    {isGroupChat 
                                        ? formatGroupMessageDetailTime(msg.createdAt)
                                        : formatMessageDetailTime(msg.createdAt)}
                                </Text>
                            </View>
                        );
                    })
                )}
            </ScrollView>

            {/* Input Area */}
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={90}
            >
                <View style={styles.inputContainer}>
                    <TouchableOpacity style={styles.attachButton}>
                        <Ionicons name="add-circle-outline" size={38} color="white" />
                    </TouchableOpacity>
                    
                    <View style={styles.inputWrapper}>
                        <TextInput
                            style={styles.input}
                            placeholder="Type a message..."
                            placeholderTextColor="rgba(255, 255, 255, 0.5)"
                            value={message}
                            onChangeText={setMessage}
                            multiline
                        />
                    </View>

                    <TouchableOpacity 
                        style={[styles.sendButton, message.trim() && !sending && styles.sendButtonActive]}
                        onPress={handleSend}
                        disabled={!message.trim() || sending}
                    >
                        {sending ? (
                            <ActivityIndicator size="small" color="white" />
                        ) : (
                            <Ionicons 
                                name="send" 
                                size={22} 
                                color={message.trim() ? 'white' : 'rgba(255, 255, 255, 0.5)'} 
                            />
                        )}
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        paddingTop: 60,
        paddingHorizontal: 15,
        paddingBottom: 15,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    },
    backButton: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerCenter: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
    },
    avatar: {
        width: 35,
        height: 35,
        borderRadius: 17.5,
        backgroundColor: Colors.secondary,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },
    avatarImage: {
        width: 35,
        height: 35,
        borderRadius: 17.5,
    },
    groupAvatar: {
        backgroundColor: 'rgba(155, 101, 226, 0.3)',
    },
    avatarText: {
        color: 'white',
        fontSize: 14,
        fontWeight: 'bold',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: 'white',
        fontFamily: 'InstrumentSerif-Regular',
    },
    groupHeaderInfo: {
        alignItems: 'center',
    },
    groupMemberCount: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.7)',
        fontFamily: 'Inter-VariableFont',
        marginTop: 2,
    },
    moreButton: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    messagesContainer: {
        flex: 1,
    },
    messagesContent: {
        padding: 20,
        paddingBottom: 10,
    },
    messageWrapper: {
        marginBottom: 15,
        maxWidth: '80%',
    },
    myMessageWrapper: {
        alignSelf: 'flex-end',
        alignItems: 'flex-end',
    },
    theirMessageWrapper: {
        alignSelf: 'flex-start',
        alignItems: 'flex-start',
    },
    messageBubble: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 20,
        marginBottom: 4,
    },
    myMessage: {
        backgroundColor: Colors.secondary,
        borderBottomRightRadius: 4,
    },
    theirMessage: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderBottomLeftRadius: 4,
    },
    messageText: {
        color: 'white',
        fontSize: 16,
        fontFamily: 'Inter-VariableFont',
        lineHeight: 22,
    },
    senderName: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.7)',
        fontFamily: 'Inter-VariableFont',
        fontWeight: '600',
        marginBottom: 4,
        paddingHorizontal: 4,
    },
    messageTime: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.6)',
        fontFamily: 'Inter-VariableFont',
        paddingHorizontal: 4,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        paddingHorizontal: 15,
        paddingVertical: 15,
        paddingBottom: Platform.OS === 'ios' ? 30 : 15,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255, 255, 255, 0.1)',
        gap: 10,
    },
    attachButton: {
        width: 44,
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
    },
    inputWrapper: {
        flex: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: 25,
        paddingHorizontal: 18,
        paddingVertical: 10,
        minHeight: 44,
        justifyContent: 'center',
    },
    input: {
        color: 'white',
        fontSize: 16,
        fontFamily: 'Inter-VariableFont',
        maxHeight: 100,
        textAlign: 'left',
    },
    sendButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    sendButtonActive: {
        backgroundColor: Colors.secondary,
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
});

