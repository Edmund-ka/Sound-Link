import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter, useNavigation } from 'expo-router';
import React, { useState, useRef, useEffect } from 'react';
import { 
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

// Mock messages data - in a real app, this would come from a database
const mockMessages = {
    'john-doe': [
        { id: 1, text: "Hey! How are you?", sender: 'them', time: '10:30 AM' },
        { id: 2, text: "I'm good! Just listening to some new music", sender: 'me', time: '10:32 AM' },
        { id: 3, text: "Check out this new track I found!", sender: 'them', time: '10:33 AM' },
        { id: 4, text: "It's from an indie artist, really good stuff", sender: 'them', time: '10:33 AM' },
        { id: 5, text: "Awesome! I'll check it out", sender: 'me', time: '10:35 AM' },
    ],
    'sarah-music': [
        { id: 1, text: "The concert last night was incredible!", sender: 'them', time: '9:15 AM' },
        { id: 2, text: "I wish I could have been there!", sender: 'me', time: '9:20 AM' },
        { id: 3, text: "Next time for sure!", sender: 'them', time: '9:22 AM' },
    ],
};

export default function ChatDetailScreen() {
    const { id, name, avatar } = useLocalSearchParams();
    const router = useRouter();
    const navigation = useNavigation();
    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState(mockMessages[id] || []);
    const scrollViewRef = useRef(null);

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

    const handleSend = () => {
        if (message.trim()) {
            const newMessage = {
                id: messages.length + 1,
                text: message.trim(),
                sender: 'me',
                time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
            };
            setMessages([...messages, newMessage]);
            setMessage('');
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
                    <View style={[styles.avatar, avatar?.length > 2 && styles.groupAvatar]}>
                        <Text style={styles.avatarText}>{avatar}</Text>
                    </View>
                    <Text style={styles.headerTitle}>{name}</Text>
                </View>

                <TouchableOpacity style={styles.moreButton}>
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
                {messages.map((msg) => (
                    <View
                        key={msg.id}
                        style={[
                            styles.messageWrapper,
                            msg.sender === 'me' ? styles.myMessageWrapper : styles.theirMessageWrapper
                        ]}
                    >
                        <View
                            style={[
                                styles.messageBubble,
                                msg.sender === 'me' ? styles.myMessage : styles.theirMessage
                            ]}
                        >
                            <Text style={styles.messageText}>{msg.text}</Text>
                        </View>
                        <Text style={styles.messageTime}>{msg.time}</Text>
                    </View>
                ))}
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
                        style={[styles.sendButton, message.trim() && styles.sendButtonActive]}
                        onPress={handleSend}
                        disabled={!message.trim()}
                    >
                        <Ionicons 
                            name="send" 
                            size={22} 
                            color={message.trim() ? 'white' : 'rgba(255, 255, 255, 0.5)'} 
                        />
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
});

