import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { Colors } from '../../../constants/Colors.js';
import { useAuth } from '../../../hooks/useAuth';
import {
    leavePublicChat,
    leavePrivateGroupChat,
    deleteGroupChat,
    removeGroupMember,
    isGroupAdmin,
} from '../../../services/firestoreService';
import { subscribeToGroupChatDetails } from '../../../services/groupChatService';

export default function GroupSettingsScreen() {
    const { id: chatId, isPublic } = useLocalSearchParams();
    const { user } = useAuth();
    const router = useRouter();
    const [groupDetails, setGroupDetails] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);
    const [leavingGroup, setLeavingGroup] = useState(false);
    const [deletingGroup, setDeletingGroup] = useState(false);
    const isPublicGroup = isPublic === 'true';

    useEffect(() => {
        if (!chatId || !user?.uid) return;

        const unsubscribe = subscribeToGroupChatDetails(
            chatId,
            isPublicGroup,
            (details) => {
                setGroupDetails(details);
                setLoading(false);
            }
        );

        // Check admin status
        checkAdminStatus();

        return () => unsubscribe();
    }, [chatId, user, isPublicGroup]);

    const checkAdminStatus = async () => {
        if (!user?.uid || !chatId) return;
        
        try {
            const adminStatus = await isGroupAdmin(chatId, isPublicGroup, user.uid);
            setIsAdmin(adminStatus);
        } catch (error) {
            console.error('Error checking admin status:', error);
        }
    };

    const handleLeaveGroup = () => {
        Alert.alert(
            'Leave Group',
            'Are you sure you want to leave this group?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Leave',
                    style: 'destructive',
                    onPress: confirmLeaveGroup,
                },
            ]
        );
    };

    const confirmLeaveGroup = async () => {
        if (!user?.uid || !chatId) return;

        setLeavingGroup(true);

        try {
            if (isPublicGroup) {
                await leavePublicChat(user.uid, chatId);
            } else {
                await leavePrivateGroupChat(user.uid, chatId);
            }

            Alert.alert('Success', 'You have left the group', [
                {
                    text: 'OK',
                    onPress: () => {
                        router.replace('/(tabs)/chat');
                    },
                },
            ]);
        } catch (error) {
            console.error('Error leaving group:', error);
            Alert.alert('Error', 'Could not leave group. Please try again.');
        } finally {
            setLeavingGroup(false);
        }
    };

    const handleDeleteGroup = () => {
        Alert.alert(
            'Delete Group',
            'Are you sure you want to delete this group? This action cannot be undone.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: confirmDeleteGroup,
                },
            ]
        );
    };

    const confirmDeleteGroup = async () => {
        if (!chatId) return;

        setDeletingGroup(true);

        try {
            await deleteGroupChat(chatId, isPublicGroup);

            Alert.alert('Success', 'Group deleted successfully', [
                {
                    text: 'OK',
                    onPress: () => {
                        router.replace('/(tabs)/chat');
                    },
                },
            ]);
        } catch (error) {
            console.error('Error deleting group:', error);
            Alert.alert('Error', 'Could not delete group. Please try again.');
        } finally {
            setDeletingGroup(false);
        }
    };

    const handleRemoveMember = (memberId) => {
        const member = groupDetails?.memberProfiles?.find((m) => m.id === memberId);
        
        Alert.alert(
            'Remove Member',
            `Remove ${member?.displayName || 'this member'} from the group?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Remove',
                    style: 'destructive',
                    onPress: () => confirmRemoveMember(memberId),
                },
            ]
        );
    };

    const confirmRemoveMember = async (memberId) => {
        if (!chatId) return;

        try {
            await removeGroupMember(chatId, isPublicGroup, memberId);
            Alert.alert('Success', 'Member removed from group');
        } catch (error) {
            console.error('Error removing member:', error);
            Alert.alert('Error', 'Could not remove member. Please try again.');
        }
    };

    if (loading) {
        return (
            <>
                <Stack.Screen options={{ headerShown: false }} />
                <LinearGradient colors={Colors.gradient.primary} style={styles.container}>
                    <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="white" />
                    <Text style={styles.loadingText}>Loading group settings...</Text>
                </View>
            </LinearGradient>
            </>
        );
    }

    if (!groupDetails) {
        return (
            <>
                <Stack.Screen options={{ headerShown: false }} />
                <LinearGradient colors={Colors.gradient.primary} style={styles.container}>
                    <View style={styles.errorContainer}>
                    <Ionicons name="alert-circle-outline" size={64} color="rgba(255, 255, 255, 0.3)" />
                    <Text style={styles.errorText}>Group not found</Text>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => router.back()}
                    >
                        <Text style={styles.backButtonText}>Go Back</Text>
                    </TouchableOpacity>
                </View>
            </LinearGradient>
            </>
        );
    }

    const initials = (groupDetails.name || 'G')
        .split(' ')
        .map((word) => word[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);

    const isCreator = groupDetails.createdBy === user?.uid;

    return (
        <>
            <Stack.Screen options={{ headerShown: false }} />
            <LinearGradient colors={Colors.gradient.primary} style={styles.container}>
                {/* Header */}
                <View style={styles.header}>
                <TouchableOpacity
                    style={styles.headerBackButton}
                    onPress={() => router.back()}
                >
                    <Ionicons name="chevron-back" size={28} color="white" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Group Settings</Text>
                <View style={styles.placeholderButton} />
            </View>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                {/* Group Info */}
                <View style={styles.groupInfoSection}>
                    <View style={styles.groupAvatar}>
                        {groupDetails.image ? (
                            <Image
                                source={{ uri: groupDetails.image }}
                                style={styles.groupAvatarImage}
                            />
                        ) : (
                            <Text style={styles.groupAvatarText}>{initials}</Text>
                        )}
                    </View>
                    <Text style={styles.groupName}>{groupDetails.name}</Text>
                    {groupDetails.description && (
                        <Text style={styles.groupDescription}>{groupDetails.description}</Text>
                    )}
                    <View style={styles.groupStats}>
                        <View style={styles.groupStat}>
                            <Ionicons name="people" size={20} color={Colors.secondary} />
                            <Text style={styles.groupStatText}>
                                {groupDetails.memberCount} {groupDetails.memberCount === 1 ? 'Member' : 'Members'}
                            </Text>
                        </View>
                        <View style={styles.groupStat}>
                            <Ionicons
                                name={isPublicGroup ? 'earth' : 'lock-closed'}
                                size={20}
                                color={Colors.secondary}
                            />
                            <Text style={styles.groupStatText}>
                                {isPublicGroup ? 'Public' : 'Private'}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Members List */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Members</Text>
                    {groupDetails.memberProfiles?.map((member) => (
                        <View key={member.id} style={styles.memberItem}>
                            <View style={styles.memberAvatar}>
                                {member.profilePicture ? (
                                    <Image
                                        source={{ uri: member.profilePicture }}
                                        style={styles.memberAvatarImage}
                                    />
                                ) : (
                                    <Text style={styles.memberAvatarText}>
                                        {(member.displayName || 'U')
                                            .split(' ')
                                            .map((word) => word[0])
                                            .join('')
                                            .toUpperCase()
                                            .slice(0, 2)}
                                    </Text>
                                )}
                            </View>
                            <View style={styles.memberInfo}>
                                <Text style={styles.memberName}>{member.displayName}</Text>
                                <View style={styles.memberRoles}>
                                    {member.isCreator && (
                                        <View style={styles.roleTag}>
                                            <Text style={styles.roleTagText}>Creator</Text>
                                        </View>
                                    )}
                                    {member.isAdmin && !member.isCreator && (
                                        <View style={[styles.roleTag, styles.roleTagAdmin]}>
                                            <Text style={styles.roleTagText}>Admin</Text>
                                        </View>
                                    )}
                                </View>
                            </View>
                            {isAdmin && !member.isCreator && member.id !== user?.uid && (
                                <TouchableOpacity
                                    style={styles.removeMemberButton}
                                    onPress={() => handleRemoveMember(member.id)}
                                >
                                    <Ionicons name="remove-circle-outline" size={24} color="#FF6B6B" />
                                </TouchableOpacity>
                            )}
                        </View>
                    ))}
                </View>

                {/* Actions */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Actions</Text>
                    
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={handleLeaveGroup}
                        disabled={leavingGroup}
                    >
                        <Ionicons name="exit-outline" size={24} color="#FF6B6B" />
                        <Text style={[styles.actionButtonText, styles.actionButtonDangerText]}>
                            Leave Group
                        </Text>
                        {leavingGroup && <ActivityIndicator size="small" color="#FF6B6B" />}
                    </TouchableOpacity>

                    {isCreator && (
                        <TouchableOpacity
                            style={[styles.actionButton, styles.actionButtonDanger]}
                            onPress={handleDeleteGroup}
                            disabled={deletingGroup}
                        >
                            <Ionicons name="trash-outline" size={24} color="white" />
                            <Text style={styles.actionButtonText}>Delete Group</Text>
                            {deletingGroup && <ActivityIndicator size="small" color="white" />}
                        </TouchableOpacity>
                    )}
                </View>
                </ScrollView>
            </LinearGradient>
        </>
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
    headerBackButton: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    placeholderButton: {
        width: 40,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: 'white',
        fontFamily: 'InstrumentSerif-Regular',
    },
    scrollView: {
        flex: 1,
    },
    content: {
        padding: 20,
        paddingBottom: 40,
    },
    groupInfoSection: {
        alignItems: 'center',
        marginBottom: 30,
        paddingVertical: 20,
    },
    groupAvatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: 'rgba(155, 101, 226, 0.3)',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 15,
        borderWidth: 3,
        borderColor: 'rgba(255, 255, 255, 0.2)',
        overflow: 'hidden',
    },
    groupAvatarImage: {
        width: 100,
        height: 100,
        borderRadius: 50,
    },
    groupAvatarText: {
        fontSize: 32,
        fontWeight: 'bold',
        color: 'white',
    },
    groupName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: 'white',
        fontFamily: 'InstrumentSerif-Regular',
        marginBottom: 8,
        textAlign: 'center',
    },
    groupDescription: {
        fontSize: 15,
        color: 'rgba(255, 255, 255, 0.7)',
        fontFamily: 'Inter-VariableFont',
        textAlign: 'center',
        marginBottom: 15,
        paddingHorizontal: 20,
    },
    groupStats: {
        flexDirection: 'row',
        gap: 20,
        marginTop: 10,
    },
    groupStat: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    groupStatText: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.8)',
        fontFamily: 'Inter-VariableFont',
        fontWeight: '600',
    },
    section: {
        marginBottom: 30,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: 'white',
        fontFamily: 'InstrumentSerif-Regular',
        marginBottom: 15,
    },
    memberItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: 15,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.15)',
    },
    memberAvatar: {
        width: 45,
        height: 45,
        borderRadius: 22.5,
        backgroundColor: Colors.secondary,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
        overflow: 'hidden',
    },
    memberAvatarImage: {
        width: 45,
        height: 45,
        borderRadius: 22.5,
    },
    memberAvatarText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: 'white',
    },
    memberInfo: {
        flex: 1,
    },
    memberName: {
        fontSize: 16,
        fontWeight: '600',
        color: 'white',
        fontFamily: 'Inter-VariableFont',
        marginBottom: 4,
    },
    memberRoles: {
        flexDirection: 'row',
        gap: 6,
    },
    roleTag: {
        backgroundColor: Colors.secondary,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 8,
    },
    roleTagAdmin: {
        backgroundColor: 'rgba(255, 165, 0, 0.8)',
    },
    roleTagText: {
        fontSize: 11,
        fontWeight: '600',
        color: 'white',
        fontFamily: 'Inter-VariableFont',
    },
    removeMemberButton: {
        padding: 8,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: 16,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: 15,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.15)',
    },
    actionButtonDanger: {
        backgroundColor: 'rgba(255, 107, 107, 0.2)',
        borderColor: 'rgba(255, 107, 107, 0.4)',
    },
    actionButtonText: {
        flex: 1,
        fontSize: 16,
        fontWeight: '600',
        color: 'white',
        fontFamily: 'Inter-VariableFont',
    },
    actionButtonDangerText: {
        color: '#FF6B6B',
    },
    loadingContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    loadingText: {
        color: 'rgba(255, 255, 255, 0.7)',
        fontSize: 16,
        fontFamily: 'Inter-VariableFont',
        marginTop: 16,
    },
    errorContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 40,
    },
    errorText: {
        fontSize: 20,
        color: 'white',
        fontFamily: 'InstrumentSerif-Regular',
        marginTop: 20,
        marginBottom: 20,
    },
    backButton: {
        paddingHorizontal: 30,
        paddingVertical: 12,
        backgroundColor: Colors.secondary,
        borderRadius: 25,
    },
    backButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: 'white',
        fontFamily: 'Inter-VariableFont',
    },
});

