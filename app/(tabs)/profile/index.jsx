import AntDesign from '@expo/vector-icons/AntDesign';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { doc, onSnapshot } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../../constants/Colors.js';
import { useAuth } from '../../../hooks/useAuth';
import { db } from '../../../utils/firebase.js';

export default function Profile(){
    const { user, signOut } = useAuth();
    const router = useRouter();
    const [userData, setUserData] = useState(null);

    useEffect(() => {
        if (!user?.uid) return;

        // Subscribe to user document for real-time updates
        const userRef = doc(db, 'users', user.uid);
        const unsubscribe = onSnapshot(userRef, (snap) => {
            const data = snap.data();
            setUserData(data);
        }, (error) => {
            console.error('Error fetching user data:', error);
        });

        return () => unsubscribe();
    }, [user]);

    const handleSignOut = async () => {
        try {
            await signOut();
        } catch (error) {
            Alert.alert('Error', 'Failed to sign out');
        }
    };

    return(
        
        <LinearGradient colors={Colors.gradient.primary} style={styles.container}>
            <SafeAreaView edges={['top']} style={styles.safeArea}>

              <View style={styles.header}>
                  <Text style={styles.title}>Profile</Text>
                     <TouchableOpacity 
                         activeOpacity={0.6} 
                         style={styles.notificationButton}
                         onPress={() => router.push('/(tabs)/profile/notifications')}
                     >
                         <FontAwesome5 name="bell" size={24} color="white" />
                     </TouchableOpacity>
              </View>

              <ScrollView 
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
              >
                <View style={styles.profileContainer}>
                  <TouchableOpacity activeOpacity={0.7} style={styles.profilePicWrapper}>
                      {userData?.profilePicture ? (
                          <Image source={{ uri: userData.profilePicture }} style={styles.profilePic} />
                      ) : (
                          <View style={styles.placeholder}>
                              <AntDesign name="camera" size={32} color="white" />
                          </View>
                      )}
                  </TouchableOpacity>
                  
                  {/* User Info */}
                  <View style={styles.userInfo}>
                    <Text style={styles.userName}>
                      {userData?.displayName || user?.displayName || 'User'}
                    </Text>
                    {userData?.linked?.spotify?.connected ? (
                      <View style={styles.spotifyBadge}>
                        <Ionicons name="musical-notes" size={24} color="#1DB954" />
                        <Text style={styles.spotifyBadgeText}>Spotify Connected</Text>
                      </View>
                    ) : (
                      <View style={styles.spotifyBadgeNotConnected}>
                        <Ionicons name="musical-notes-outline" size={24} color="#ff4444" />
                        <Text style={styles.spotifyBadgeTextNotConnected}>Spotify Not Connected</Text>
                      </View>
                    )}
                  </View>
                </View>

                <View style={styles.optionsContainer}>
                <TouchableOpacity 
                    style={styles.optionRow} 
                    onPress={() => router.push({
                        pathname: '/(tabs)/profile/[id]',
                        params: { id: 'edit-profile' }
                    })}
                >
                    <FontAwesome name="user-o" size={24} color="white" />
                       <Text style={styles.optionText}>Edit Profile</Text>
                           <AntDesign name="right" size={20} color="white"/>
                </TouchableOpacity>

                <TouchableOpacity 
                    style={styles.optionRow}
                    onPress={() => router.push({
                        pathname: '/(tabs)/profile/[id]',
                        params: { id: 'favorites' }
                    })}
                >
                    <AntDesign name="heart" size={24} color="white" />
                       <Text style={styles.optionText}>Favorites & Likes</Text>
                           <AntDesign name="right" size={20} color="white"/>
                </TouchableOpacity>

                <TouchableOpacity 
                    style={styles.optionRow}
                    onPress={() => router.push({
                        pathname: '/(tabs)/profile/[id]',
                        params: { id: 'settings' }
                    })}
                >
                    <AntDesign name="setting" size={24} color="white" />
                       <Text style={styles.optionText}>Settings</Text>
                           <AntDesign name="right" size={20} color="white"/>
                </TouchableOpacity>

                <TouchableOpacity 
                    style={styles.optionRow}
                    onPress={() => router.push({
                        pathname: '/(tabs)/profile/[id]',
                        params: { id: 'link-account' }
                    })}
                >
                   <AntDesign name="link" size={24} color="white" />
                      <Text style={styles.optionText}>Link Account</Text>
                      <View style={styles.linkAccountStatusContainer}>
                          {userData?.linked?.spotify?.connected ? (
                              <View style={styles.linkAccountStatus}>
                                  <Ionicons name="checkmark-circle" size={18} color="#1DB954" />
                                  <Text style={styles.linkAccountStatusText}>
                                      Connected
                                  </Text>
                              </View>
                          ) : (
                              <View style={styles.linkAccountStatusNotConnected}>
                                  <Ionicons name="close-circle" size={18} color="rgba(255, 255, 255, 0.6)" />
                                  <Text style={styles.linkAccountStatusTextNotConnected}>
                                      Not Connected
                                  </Text>
                              </View>
                          )}
                          <AntDesign name="right" size={20} color="white" style={styles.linkAccountArrow}/>
                      </View>
                </TouchableOpacity>

                
                  <TouchableOpacity 
                    style={styles.optionRow}
                    onPress={() => router.push({
                        pathname: '/(tabs)/profile/[id]',
                        params: { id: 'terms-of-service' }
                    })}
                  >
                  <Ionicons name="book-outline" size={24} color="white" />
                       <Text style={styles.optionText}>Terms of Service</Text>
                           <AntDesign name="right" size={20} color="white"/>
                  </TouchableOpacity>

                  <TouchableOpacity 
                    style={styles.optionRow}
                    onPress={() => router.push({
                        pathname: '/(tabs)/profile/[id]',
                        params: { id: 'privacy-policy' }
                    })}
                  >
                    <AntDesign name="lock" size={24} color="white" />
                       <Text style={styles.optionText}>Privacy Policy</Text>
                           <AntDesign name="right" size={20} color="white"/>
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.optionRow}>
                  <MaterialCommunityIcons name="information-outline" size={24} color="white" />
                    <Text style={styles.optionText}>Version</Text>
                    <Text style={styles.versionText}>1.0.0</Text>
                  </TouchableOpacity>
                  
                </View>

                <View style={styles.logContainer}>
                  <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}  activeOpacity={0.8}>
                        <Text style={styles.signOutText}>Sign Out</Text>
                    </TouchableOpacity>
                </View>
              </ScrollView>

             </SafeAreaView>
        </LinearGradient>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    safeArea: {
        flex: 1,
      },
    scrollView: {
        flex: 1,
        paddingHorizontal: 16,
      },
    header:{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
    },

    title: {
        fontSize: 30,
        fontWeight: 'bold',
        textAlign: 'left',
        color: 'white',
        flex: 1,
        fontFamily: 'InstrumentSerif-Regular',
    },
    notificationButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    profileContainer: {
        alignItems: 'center',
        marginTop: 20, // space below header
        marginBottom: 10,
      },
      profilePicWrapper: {
        width: 150,
        height: 150,
        borderRadius: 140, // makes it perfectly circular
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderWidth: 2,
        borderColor: 'white',
        overflow: 'hidden', // ensures image stays inside the circle
        justifyContent: 'center',
        alignItems: 'center',
      },
      profilePic: {
        width: '100%',
        height: '100%',
      },
      placeholder: {
        justifyContent: 'center',
        alignItems: 'center',
        flex: 1,
      },
      userInfo: {
        alignItems: 'center',
        marginTop: 16,
      },
      userName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: 'white',
        fontFamily: 'InstrumentSerif-Regular',
        marginBottom: 8,
      },
      spotifyBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(29, 185, 84, 0.2)',
        paddingHorizontal: 15,
        paddingVertical: 6,
        borderRadius: 15,
        gap: 7,
      },
      spotifyBadgeText: {
        color: '#1DB954',
        fontSize: 20,
        fontWeight: 'bold',
        fontFamily: 'InstrumentSerif-Regular',
      },
      spotifyBadgeNotConnected: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 68, 68, 0.2)',
        paddingHorizontal: 15,
        paddingVertical: 6,
        borderRadius: 15,
        gap: 7,
      },
      spotifyBadgeTextNotConnected: {
        color: '#ff4444',
        fontSize: 20,
        fontWeight: 'bold',
        fontFamily: 'InstrumentSerif-Regular',
      },
      optionsContainer: {
        marginTop: 20,
        display: 'flex',
        gap: 10,
      },
      optionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',

        borderRadius: 8,
        paddingVertical: 14,
        paddingHorizontal: 16,
        marginVertical: 6,
      },
      optionText: {
        flex: 1,
        marginLeft: 12,
        fontSize: 18,
        color: 'white',
        fontFamily: 'InstrumentSerif-Regular',
      },
      versionText: {
        color: 'rgba(255, 255, 255, 0.6)',
        fontSize: 18,
        fontFamily: 'InstrumentSerif-Regular',
      },
      linkAccountStatusContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
      },
      linkAccountStatus: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
      },
      linkAccountStatusText: {
        color: '#1DB954',
        fontSize: 14,
        fontWeight: '600',
        fontFamily: 'InstrumentSerif-Regular',
      },
      linkAccountStatusNotConnected: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
      },
      linkAccountStatusTextNotConnected: {
        color: 'rgba(255, 255, 255, 0.6)',
        fontSize: 14,
        fontWeight: '600',
        fontFamily: 'InstrumentSerif-Regular',
      },
      linkAccountArrow: {
        marginLeft: 4,
      },

      logContainer: {
        alignItems: 'center',
        marginTop: 30,
        marginBottom: 100,
        marginHorizontal: 10,
      },

      signOutButton: {
        backgroundColor: 'rgba(255, 0, 0, 0.2)',
        paddingVertical: 12,
        paddingHorizontal: 35,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: 'rgba(255, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
    },
    signOutText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: 'InstrumentSerif-Regular',
    },
})

