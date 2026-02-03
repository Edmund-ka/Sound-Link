import AntDesign from '@expo/vector-icons/AntDesign';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../../../constants/Colors.js';

// Mock notification data - replace with real data from Firestore
const mockNotifications = {
    '1': {
        id: '1',
        type: 'like',
        title: 'New Like',
        message: 'John Doe liked your music taste',
        fullMessage: 'John Doe has liked your music taste profile. You both share similar interests in indie rock and electronic music. Consider connecting with them to discover more music together!',
        timestamp: '2 hours ago',
        date: 'December 15, 2024 at 3:45 PM',
        read: false,
        icon: 'heart',
        actionText: 'View Profile',
    },
    '2': {
        id: '2',
        type: 'match',
        title: 'Music Match',
        message: 'You have a 95% music similarity with Sarah Smith',
        fullMessage: 'Congratulations! You have a 95% music similarity with Sarah Smith. This is one of your highest matches on Sound-Link. You both enjoy:\n\n• Indie Pop\n• Alternative Rock\n• Electronic Dance Music\n• Jazz Fusion\n\nConsider sending them a message to start a conversation about your shared music interests!',
        timestamp: '5 hours ago',
        date: 'December 15, 2024 at 12:30 PM',
        read: false,
        icon: 'musical-notes',
        actionText: 'Connect',
    },
    '3': {
        id: '3',
        type: 'friend',
        title: 'Friend Request',
        message: 'Mike Johnson wants to connect with you',
        fullMessage: 'Mike Johnson has sent you a friend request. They have been active on Sound-Link for 6 months and share 78% music similarity with you. Accept their request to start sharing music and discovering new artists together.',
        timestamp: '1 day ago',
        date: 'December 14, 2024 at 2:15 PM',
        read: true,
        icon: 'person-add',
        actionText: 'Respond',
    },
    '4': {
        id: '4',
        type: 'playlist',
        title: 'Playlist Shared',
        message: 'Emma shared a playlist with you',
        fullMessage: 'Emma has shared her "Chill Vibes" playlist with you. This playlist contains 45 songs and features artists like Tame Impala, Glass Animals, and Khruangbin. Check it out to discover new music that matches your taste!',
        timestamp: '2 days ago',
        date: 'December 13, 2024 at 10:20 AM',
        read: true,
        icon: 'list',
        actionText: 'View Playlist',
    },
};

export default function NotificationDetailScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const navigation = useNavigation();

    const notification = mockNotifications[id] || mockNotifications['1'];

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
                        paddingBottom: 20,
                        paddingTop: 10,
                    },
                });
            }
        };
    }, [navigation]);

    const getNotificationIcon = (iconName) => {
        switch (iconName) {
            case 'heart':
                return <AntDesign name="heart" size={32} color={Colors.secondary} />;
            case 'musical-notes':
                return <Ionicons name="musical-notes" size={32} color={Colors.secondary} />;
            case 'person-add':
                return <Ionicons name="person-add" size={32} color={Colors.secondary} />;
            case 'list':
                return <Ionicons name="list" size={32} color={Colors.secondary} />;
            default:
                return <FontAwesome5 name="bell" size={32} color={Colors.secondary} />;
        }
    };

    const handleAction = () => {
        // Handle action based on notification type
        // This would navigate to the appropriate screen
        console.log('Action pressed for notification:', notification.type);
    };

    return (
        <LinearGradient colors={Colors.gradient.primary} style={styles.container}>
            <SafeAreaView edges={['top']} style={styles.safeArea}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity 
                        style={styles.backButton} 
                        onPress={() => router.back()}
                    >
                        <Ionicons name="chevron-back" size={28} color="white" />
                    </TouchableOpacity>
                    
                    <Text style={styles.headerTitle}>Notification</Text>
                    
                    <View style={styles.placeholderButton} />
                </View>

                {/* Content */}
                <ScrollView 
                    style={styles.content}
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.notificationDetail}>
                        {/* Icon */}
                        <View style={styles.iconContainer}>
                            {getNotificationIcon(notification.icon)}
                        </View>

                        {/* Title */}
                        <Text style={styles.detailTitle}>{notification.title}</Text>

                        {/* Timestamp */}
                        <Text style={styles.detailTimestamp}>{notification.date}</Text>

                        {/* Full Message */}
                        <View style={styles.messageContainer}>
                            <Text style={styles.detailMessage}>{notification.fullMessage}</Text>
                        </View>

                        {/* Action Button */}
                        <TouchableOpacity 
                            style={styles.actionButton}
                            onPress={handleAction}
                            activeOpacity={0.8}
                        >
                            <Text style={styles.actionButtonText}>{notification.actionText}</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </SafeAreaView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    safeArea: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    },
    backButton: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: 'white',
        flex: 1,
        textAlign: 'center',
        fontFamily: 'InstrumentSerif-Regular',
    },
    placeholderButton: {
        width: 40,
    },
    content: {
        flex: 1,
    },
    notificationDetail: {
        padding: 24,
        alignItems: 'center',
    },
    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(155, 101, 226, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
        borderWidth: 2,
        borderColor: 'rgba(155, 101, 226, 0.3)',
    },
    detailTitle: {
        color: 'white',
        fontSize: 28,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 8,
        fontFamily: 'InstrumentSerif-Regular',
    },
    detailTimestamp: {
        color: 'rgba(255, 255, 255, 0.6)',
        fontSize: 14,
        marginBottom: 32,
        fontFamily: 'InstrumentSerif-Regular',
    },
    messageContainer: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: 16,
        padding: 20,
        marginBottom: 32,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        width: '100%',
    },
    detailMessage: {
        color: 'rgba(255, 255, 255, 0.9)',
        fontSize: 16,
        lineHeight: 24,
        fontFamily: 'InstrumentSerif-Regular',
    },
    actionButton: {
        backgroundColor: Colors.secondary,
        borderRadius: 12,
        paddingVertical: 16,
        paddingHorizontal: 32,
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    actionButtonText: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'InstrumentSerif-Regular',
    },
});
