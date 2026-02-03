import AntDesign from '@expo/vector-icons/AntDesign';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../../constants/Colors.js';
import { useAuth } from '../../../hooks/useAuth';
import { useNavigation } from 'expo-router';

// Mock notification data - replace with real data from Firestore
const mockNotifications = [
    {
        id: '1',
        type: 'like',
        title: 'New Like',
        message: 'John Doe liked your music taste',
        timestamp: '2 hours ago',
        read: false,
        icon: 'heart',
    },
    {
        id: '2',
        type: 'match',
        title: 'Music Match',
        message: 'You have a 95% music similarity with Sarah Smith',
        timestamp: '5 hours ago',
        read: false,
        icon: 'musical-notes',
    },
    {
        id: '3',
        type: 'friend',
        title: 'Friend Request',
        message: 'Mike Johnson wants to connect with you',
        timestamp: '1 day ago',
        read: true,
        icon: 'person-add',
    },
    {
        id: '4',
        type: 'playlist',
        title: 'Playlist Shared',
        message: 'Emma shared a playlist with you',
        timestamp: '2 days ago',
        read: true,
        icon: 'list',
    },
];

export default function NotificationsScreen() {
    const router = useRouter();
    const navigation = useNavigation();
    const { user } = useAuth();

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

    const handleNotificationPress = (notification) => {
        router.push({
            pathname: '/(tabs)/profile/notification/[id]',
            params: { id: notification.id },
        });
    };

    const getNotificationIcon = (iconName) => {
        switch (iconName) {
            case 'heart':
                return <AntDesign name="heart" size={24} color={Colors.secondary} />;
            case 'musical-notes':
                return <Ionicons name="musical-notes" size={24} color={Colors.secondary} />;
            case 'person-add':
                return <Ionicons name="person-add" size={24} color={Colors.secondary} />;
            case 'list':
                return <Ionicons name="list" size={24} color={Colors.secondary} />;
            default:
                return <FontAwesome5 name="bell" size={24} color={Colors.secondary} />;
        }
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
                    
                    <Text style={styles.headerTitle}>Notifications</Text>
                    
                    <View style={styles.placeholderButton} />
                </View>

                {/* Notifications List */}
                <ScrollView 
                    style={styles.content}
                    showsVerticalScrollIndicator={false}
                >
                    {mockNotifications.length === 0 ? (
                        <View style={styles.emptyState}>
                            <FontAwesome5 name="bell-slash" size={64} color="rgba(255, 255, 255, 0.3)" />
                            <Text style={styles.emptyStateTitle}>No Notifications</Text>
                            <Text style={styles.emptyStateText}>
                                You're all caught up! New notifications will appear here.
                            </Text>
                        </View>
                    ) : (
                        <View style={styles.notificationsList}>
                            {mockNotifications.map((notification) => (
                                <TouchableOpacity
                                    key={notification.id}
                                    style={[
                                        styles.notificationItem,
                                        !notification.read && styles.notificationItemUnread
                                    ]}
                                    onPress={() => handleNotificationPress(notification)}
                                    activeOpacity={0.7}
                                >
                                    <View style={styles.notificationIconContainer}>
                                        {getNotificationIcon(notification.icon)}
                                    </View>
                                    
                                    <View style={styles.notificationContent}>
                                        <View style={styles.notificationHeader}>
                                            <Text style={styles.notificationTitle}>
                                                {notification.title}
                                            </Text>
                                            {!notification.read && (
                                                <View style={styles.unreadDot} />
                                            )}
                                        </View>
                                        <Text style={styles.notificationMessage} numberOfLines={2}>
                                            {notification.message}
                                        </Text>
                                        <Text style={styles.notificationTimestamp}>
                                            {notification.timestamp}
                                        </Text>
                                    </View>
                                    
                                    <Ionicons 
                                        name="chevron-forward" 
                                        size={20} 
                                        color="rgba(255, 255, 255, 0.4)" 
                                    />
                                </TouchableOpacity>
                            ))}
                        </View>
                    )}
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
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 100,
        paddingHorizontal: 40,
    },
    emptyStateTitle: {
        color: 'white',
        fontSize: 24,
        fontWeight: 'bold',
        marginTop: 20,
        marginBottom: 8,
        fontFamily: 'InstrumentSerif-Regular',
    },
    emptyStateText: {
        color: 'rgba(255, 255, 255, 0.6)',
        fontSize: 16,
        textAlign: 'center',
        fontFamily: 'InstrumentSerif-Regular',
    },
    notificationsList: {
        padding: 16,
        gap: 12,
    },
    notificationItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    notificationItemUnread: {
        backgroundColor: 'rgba(155, 101, 226, 0.1)',
        borderColor: 'rgba(155, 101, 226, 0.3)',
    },
    notificationIconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: 'rgba(155, 101, 226, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    notificationContent: {
        flex: 1,
    },
    notificationHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    notificationTitle: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
        fontFamily: 'InstrumentSerif-Regular',
        flex: 1,
    },
    unreadDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: Colors.secondary,
        marginLeft: 8,
    },
    notificationMessage: {
        color: 'rgba(255, 255, 255, 0.7)',
        fontSize: 14,
        marginBottom: 4,
        fontFamily: 'InstrumentSerif-Regular',
    },
    notificationTimestamp: {
        color: 'rgba(255, 255, 255, 0.5)',
        fontSize: 12,
        fontFamily: 'InstrumentSerif-Regular',
    },
});
