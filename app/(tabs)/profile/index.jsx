import AntDesign from '@expo/vector-icons/AntDesign';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { doc, onSnapshot } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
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
                     <TouchableOpacity activeOpacity={0.6}>
                         <FontAwesome name="bell" size={24} color="white" />
                     </TouchableOpacity>
              </View>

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
              </View>

              <View style={styles.optionsContainer}>
                <TouchableOpacity 
                    style={styles.optionRow} 
                    onPress={() => router.push({
                        pathname: '/(tabs)/profile/[id]',
                        params: { id: 'edit-profile' }
                    })}
                >
                    <AntDesign name="user" size={24} color="white" />
                       <Text style={styles.optionText}>Edit Profile</Text>
                           <AntDesign name="right" size={24} color="white"/>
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
                           <AntDesign name="right" size={24} color="white"/>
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
                           <AntDesign name="right" size={24} color="white"/>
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
                          <AntDesign name="right" size={24} color="white"/>
                </TouchableOpacity>

                
              </View>

              <View style={styles.logContainer}>
                <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}  activeOpacity={0.8}>
                      <Text style={styles.signOutText}>Sign Out</Text>
                  </TouchableOpacity>
              </View>

             </SafeAreaView>
        </LinearGradient>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    safeArea: {
        paddingHorizontal: 16,
        paddingBottom: 8,
      },
    header:{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },

    title: {
        fontSize: 30,
        fontWeight: 'bold',
        textAlign: 'left',
        color: 'white',
        flex: 1,  
    },
    profileContainer: {
        alignItems: 'center',
        marginTop: 30, // space below header
      },
      profilePicWrapper: {
        width: 200,
        height: 200,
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
      optionsContainer: {
        marginTop: 40,
      },
      optionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: 'rgba(255,255,255,0.05)',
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
      },
      logContainer: {
        alignItems: 'center',
        marginTop: 50,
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
        alignSelf: 'center',
    },
    signOutText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },
})

