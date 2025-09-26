import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAppStore } from '../../../store/useAppStore';
import { colors, commonStyles } from '../../../styles/commonStyles';
import * as DocumentPicker from 'expo-document-picker';

export default function ChallengeRecordScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { challenges, addAttempt, user } = useAppStore();

  const [recordedVideo, setRecordedVideo] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const challenge = challenges?.find(c => c.id === id);

  const uploadVideo = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'video/*',
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const videoUri = result.assets[0].uri;
        setRecordedVideo(videoUri);
        console.log('Video uploaded:', videoUri);

        Alert.alert(
          'Video Uploaded',
          'Would you like to analyze this video?',
          [
            { text: 'Skip Analysis', onPress: generateResult },
            { text: 'Analyze Video', onPress: () => analyzeVideo(videoUri) },
          ]
        );
      }
    } catch (error) {
      console.error('Error uploading video:', error);
      Alert.alert('Error', 'Failed to upload video. Please try again.');
    }
  };

  const analyzeVideo = async (videoUri: string | null) => {
  if (!videoUri) {
    Alert.alert('Error', 'No video to analyze');
    return;
  }

  setIsUploading(true);

  try {
    const formData = new FormData();
    formData.append("video", {
      uri: videoUri,
      name: "upload.mp4",
      type: "video/mp4",
    } as any);

    const response = await fetch("http://<YOUR-IP>:8000/analyze/shuttlerun", {
      method: "POST",
      body: formData,
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    if (!response.ok) throw new Error("Server error");
    const data = await response.json();

    console.log("Analysis result:", data);

    const analysisData = {
      form: Math.floor(Math.random() * 30) + 70, // keep or remove if Python gives form score
      reps: challenge?.kind === 'situps' ? Math.floor(Math.random() * 20) + 40 : undefined,
      sets: challenge?.kind === 'situps' ? 1 : undefined,
      average_speed: data.average_speed,
      run_count: data.run_count,
      speed_trend: data.speed_trend,
      suggestions: ["Maintain steady pace", "Don’t skip cones"],
      confidence: 0.9,
      videoAnalysisUri: data.analyzed_video,
    };

    generateResultWithAnalysis(analysisData);

  } catch (error) {
    console.error("Error analyzing video:", error);
    Alert.alert("Analysis Failed", "Could not analyze video. Using standard result.");
    generateResult();
  } finally {
    setIsUploading(false);
  }
};



  const generateResultWithAnalysis = (analysisData: any) => {
    if (!challenge || !user) return;

    let resultNumber = 0;
    let unit = challenge.unit;

    switch (challenge.kind) {
      case 'vertical_jump':
        resultNumber = Math.floor(Math.random() * 30) + 30;
        break;
      case 'situps':
        resultNumber = analysisData.reps || Math.floor(Math.random() * 40) + 20;
        break;
      case 'shuttle_run':
        // Instead of fake numbers, use backend results
        resultNumber = analysisData.average_speed || 0;
        unit = "m/s";
        break;
      case 'endurance_run':
        resultNumber = (Math.random() * 2) + 1.5;
        break;
    }

    const attempt = {
      id: `attempt_${Date.now()}`,
      userId: user.id,
      challengeId: challenge.id,
      recordedAt: new Date().toISOString(),
      resultNumber,
      unit,
      confidence: analysisData.confidence,
      videoUri: recordedVideo,
      analysisData,
    };

    addAttempt(attempt);
    router.push(`/challenge/result/${id}`);
  };

  const generateResult = () => {
    if (!challenge || !user) return;

    let resultNumber = 0;
    let unit = challenge.unit;

    switch (challenge.kind) {
      case 'vertical_jump':
        resultNumber = Math.floor(Math.random() * 30) + 30;
        break;
      case 'situps':
        resultNumber = Math.floor(Math.random() * 40) + 20;
        break;
      case 'shuttle_run':
        resultNumber = Math.floor(Math.random() * 5) + 8;
        break;
      case 'endurance_run':
        resultNumber = (Math.random() * 2) + 1.5;
        break;
    }

    const attempt = {
      id: `attempt_${Date.now()}`,
      userId: user.id,
      challengeId: challenge.id,
      recordedAt: new Date().toISOString(),
      resultNumber,
      unit,
      confidence: Math.random() * 0.3 + 0.7,
      videoUri: recordedVideo,
    };

    addAttempt(attempt);
    router.push(`/challenge/result/${id}`);
  };

  if (!challenge) {
    return (
      <SafeAreaView style={commonStyles.safeArea}>
        <View style={commonStyles.centerContent}>
          <Text style={commonStyles.title}>Challenge not found</Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.linkText}>← Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (isUploading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.uploadingContainer}>
          <Text style={styles.uploadingIcon}>🔄</Text>
          <Text style={styles.uploadingText}>Analyzing Video...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.challengeTitle}>{challenge.title}</Text>
      </View>

      {!recordedVideo ? (
        <View style={styles.uploadSection}>
          <Text style={styles.placeholderText}>Upload a video to continue</Text>
          <TouchableOpacity style={styles.uploadButton} onPress={uploadVideo}>
            <Text style={styles.uploadButtonText}>📁 Upload Video</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.uploadSection}>
          <Text style={styles.placeholderText}>✅ Video Selected</Text>
          <TouchableOpacity style={styles.uploadButton} onPress={() => analyzeVideo(recordedVideo)}>
            <Text style={styles.uploadButtonText}>Analyze Video</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.black },
  header: {
    padding: 16,
    alignItems: 'center',
    backgroundColor: colors.secondary,
  },
  challengeTitle: { fontSize: 20, fontWeight: '700', color: colors.white },
  uploadSection: {
    flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20,
  },
  placeholderText: { fontSize: 16, color: colors.white, marginBottom: 20 },
  uploadButton: {
    backgroundColor: colors.secondary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
  },
  uploadButtonText: { fontSize: 16, fontWeight: '600', color: colors.white },
  uploadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  uploadingIcon: { fontSize: 64, marginBottom: 16 },
  uploadingText: { fontSize: 18, color: colors.white },
  linkText: { fontSize: 16, color: colors.secondary, marginTop: 16 },
});

// import React, { useState, useEffect, useRef } from 'react';
// import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';
// import { useRouter, useLocalSearchParams } from 'expo-router';
// import { useAppStore } from '../../../store/useAppStore';
// import { colors, commonStyles } from '../../../styles/commonStyles';
// import * as Location from 'expo-location';
// import * as DocumentPicker from 'expo-document-picker';
// import * as MediaLibrary from 'expo-media-library';
// // import { Camera, CameraType } from 'expo-camera';
// import { Camera } from 'expo-camera';
// import Constants from "expo-constants";

// const isExpoGo = Constants.appOwnership === "expo";



// export default function ChallengeRecordScreen() {
//   const router = useRouter();
//   const { id } = useLocalSearchParams();
//   const { challenges, addAttempt, user } = useAppStore();
//   const [isRecording, setIsRecording] = useState(false);
//   const [timer, setTimer] = useState(0);
//   const [countdown, setCountdown] = useState(3);
//   const [showCountdown, setShowCountdown] = useState(false);
//   const [hasPermission, setHasPermission] = useState<boolean | null>(null);
//   const [currentCount, setCurrentCount] = useState(0);
//   const [distance, setDistance] = useState(0);
//   const [recordedVideo, setRecordedVideo] = useState<string | null>(null);
//   const [isUploading, setIsUploading] = useState(false);
//   const [cameraAvailable, setCameraAvailable] = useState(true);
//   const cameraRef = useRef<Camera>(null);

//   const challenge = challenges?.find(c => c.id === id);

//   useEffect(() => {
//     // Check if camera is available (mainly for web)
//     const checkCameraAvailability = async () => {
//       try {
//         const { status } = await Camera.requestCameraPermissionsAsync();
//         setHasPermission(status === 'granted');
//         setCameraAvailable(true);
//       } catch (error) {
//         console.log('Camera not available:', error);
//         setCameraAvailable(false);
//         setHasPermission(false);
//       }
//     };

//     checkCameraAvailability();

//     // Request location permissions for endurance run
//     if (challenge?.kind === 'endurance_run') {
//       (async () => {
//         try {
//           const { status } = await Location.requestForegroundPermissionsAsync();
//           if (status !== 'granted') {
//             Alert.alert('Permission needed', 'Location permission is required for endurance run tracking');
//           }
//         } catch (error) {
//           console.log('Location permission error:', error);
//         }
//       })();
//     }

//     // Request media library permissions
//     (async () => {
//       try {
//         const { status } = await MediaLibrary.requestPermissionsAsync();
//         if (status !== 'granted') {
//           console.log('Media library permission not granted');
//         }
//       } catch (error) {
//         console.log('Media library permission error:', error);
//       }
//     })();
//   }, [challenge]);

//   useEffect(() => {
//     let interval: NodeJS.Timeout;
//     if (isRecording && timer > 0) {
//       interval = setInterval(() => {
//         setTimer(timer - 1);
//       }, 1000);
//     } else if (timer === 0 && isRecording) {
//       stopRecording();
//     }
//     return () => clearInterval(interval);
//   }, [isRecording, timer]);

//   const startCountdown = () => {
//     setShowCountdown(true);
//     setCountdown(3);

//     const countdownInterval = setInterval(() => {
//       setCountdown((prev) => {
//         if (prev <= 1) {
//           clearInterval(countdownInterval);
//           setShowCountdown(false);
//           startRecording();
//           return 0;
//         }
//         return prev - 1;
//       });
//     }, 1000);
//   };

//   const startRecording = async () => {
//     setIsRecording(true);

//     // Set timer based on challenge type
//     switch (challenge?.kind) {
//       case 'situps':
//         setTimer(60); // 60 seconds for sit-ups
//         break;
//       case 'endurance_run':
//         setTimer(1200); // 20 minutes for endurance run
//         break;
//       default:
//         setTimer(30); // 30 seconds for other challenges
//     }

//     // Start video recording if camera is available
//     if (cameraAvailable && cameraRef.current) {
//       try {
//         const video = await cameraRef.current.recordAsync({
//           quality: '720p',
//           maxDuration: timer,
//         });
//         setRecordedVideo(video.uri);
//         console.log('Video recorded:', video.uri);
//       } catch (error) {
//         console.error('Error recording video:', error);
//       }
//     }
//   };

//   const stopRecording = async () => {
//     setIsRecording(false);
//     setTimer(0);

//     // Stop video recording if camera is available
//     if (cameraAvailable && cameraRef.current) {
//       try {
//         await cameraRef.current.stopRecording();
//       } catch (error) {
//         console.error('Error stopping recording:', error);
//       }
//     }

//     // Show options to upload or analyze
//     showVideoOptions();
//   };

//   const showVideoOptions = () => {
//     Alert.alert(
//       'Video Recorded',
//       'What would you like to do with your video?',
//       [
//         {
//           text: 'Upload Different Video',
//           onPress: uploadVideo,
//         },
//         {
//           text: 'Analyze This Video',
//           onPress: () => analyzeVideo(recordedVideo),
//         },
//         {
//           text: 'Skip Video Analysis',
//           onPress: generateResult,
//         },
//       ]
//     );
//   };

//   const uploadVideo = async () => {
//     try {
//       const result = await DocumentPicker.getDocumentAsync({
//         type: 'video/*',
//         copyToCacheDirectory: true,
//       });

//       if (!result.canceled && result.assets && result.assets.length > 0) {
//         const videoUri = result.assets[0].uri;
//         setRecordedVideo(videoUri);
//         console.log('Video uploaded:', videoUri);

//         Alert.alert(
//           'Video Uploaded',
//           'Would you like to analyze this video?',
//           [
//             {
//               text: 'Skip Analysis',
//               onPress: generateResult,
//             },
//             {
//               text: 'Analyze Video',
//               onPress: () => analyzeVideo(videoUri),
//             },
//           ]
//         );
//       }
//     } catch (error) {
//       console.error('Error uploading video:', error);
//       Alert.alert('Error', 'Failed to upload video. Please try again.');
//     }
//   };

//   const analyzeVideo = async (videoUri: string | null) => {
//     if (!videoUri) {
//       Alert.alert('Error', 'No video to analyze');
//       return;
//     }

//     setIsUploading(true);

//     try {
//       // Simulate server request for video analysis
//       console.log('Sending video for analysis:', videoUri);

//       // Mock server response with analysis data
//       await new Promise(resolve => setTimeout(resolve, 3000)); // Simulate network delay

//       const analysisData = {
//         form: Math.floor(Math.random() * 30) + 70, // 70-100% form score
//         reps: challenge?.kind === 'situps' ? Math.floor(Math.random() * 20) + 40 : undefined,
//         sets: challenge?.kind === 'situps' ? 1 : undefined,
//         suggestions: [
//           'Keep your core engaged throughout the movement',
//           'Maintain steady breathing rhythm',
//           'Focus on controlled movements rather than speed',
//         ],
//         confidence: Math.random() * 0.3 + 0.7, // 70-100% confidence
//         videoAnalysisUri: videoUri, // In real app, this would be the analyzed video from server
//       };

//       console.log('Analysis complete:', analysisData);
//       generateResultWithAnalysis(analysisData);

//     } catch (error) {
//       console.error('Error analyzing video:', error);
//       Alert.alert('Analysis Failed', 'Could not analyze video. Using standard result.');
//       generateResult();
//     } finally {
//       setIsUploading(false);
//     }
//   };

//   const generateResultWithAnalysis = (analysisData: any) => {
//     if (!challenge || !user) return;

//     let resultNumber = 0;
//     let unit = challenge.unit;

//     // Use analysis data if available, otherwise generate mock results
//     switch (challenge.kind) {
//       case 'vertical_jump':
//         resultNumber = Math.floor(Math.random() * 30) + 30; // 30-60 cm
//         break;
//       case 'situps':
//         resultNumber = analysisData.reps || currentCount || Math.floor(Math.random() * 40) + 20;
//         break;
//       case 'shuttle_run':
//         resultNumber = Math.floor(Math.random() * 5) + 8; // 8-13 seconds
//         break;
//       case 'endurance_run':
//         resultNumber = distance || (Math.random() * 2) + 1.5; // 1.5-3.5 km
//         break;
//     }

//     const attempt = {
//       id: `attempt_${Date.now()}`,
//       userId: user.id,
//       challengeId: challenge.id,
//       recordedAt: new Date().toISOString(),
//       resultNumber,
//       unit,
//       confidence: analysisData.confidence,
//       cheatSuspect: Math.random() < 0.05, // Lower chance with video analysis
//       videoUri: recordedVideo,
//       analysisData: analysisData,
//     };

//     addAttempt(attempt);
//     router.push(`/challenge/result/${id}`);
//   };

//   const generateResult = () => {
//     if (!challenge || !user) return;

//     let resultNumber = 0;
//     let unit = challenge.unit;

//     // Generate mock results based on challenge type
//     switch (challenge.kind) {
//       case 'vertical_jump':
//         resultNumber = Math.floor(Math.random() * 30) + 30; // 30-60 cm
//         break;
//       case 'situps':
//         resultNumber = currentCount || Math.floor(Math.random() * 40) + 20; // 20-60 reps
//         break;
//       case 'shuttle_run':
//         resultNumber = Math.floor(Math.random() * 5) + 8; // 8-13 seconds
//         break;
//       case 'endurance_run':
//         resultNumber = distance || (Math.random() * 2) + 1.5; // 1.5-3.5 km
//         break;
//     }

//     const attempt = {
//       id: `attempt_${Date.now()}`,
//       userId: user.id,
//       challengeId: challenge.id,
//       recordedAt: new Date().toISOString(),
//       resultNumber,
//       unit,
//       confidence: Math.random() * 0.3 + 0.7, // 70-100% confidence
//       cheatSuspect: Math.random() < 0.1, // 10% chance of cheat suspect
//       videoUri: recordedVideo,
//     };

//     addAttempt(attempt);
//     router.push(`/challenge/result/${id}`);
//   };

//   const handleExit = () => {
//     Alert.alert(
//       'Exit Challenge',
//       'Are you sure you want to exit? Your progress will be lost.',
//       [
//         { text: 'Cancel', style: 'cancel' },
//         { text: 'Exit', style: 'destructive', onPress: () => router.back() },
//       ]
//     );
//   };

//   const incrementCount = () => {
//     setCurrentCount(prev => prev + 1);
//   };

//   const formatTime = (seconds: number) => {
//     const mins = Math.floor(seconds / 60);
//     const secs = seconds % 60;
//     return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
//   };

//   if (!challenge) {
//     return (
//       <SafeAreaView style={commonStyles.safeArea}>
//         <View style={commonStyles.centerContent}>
//           <Text style={commonStyles.title}>Challenge not found</Text>
//           <TouchableOpacity onPress={() => router.back()}>
//             <Text style={styles.linkText}>← Go Back</Text>
//           </TouchableOpacity>
//         </View>
//       </SafeAreaView>
//     );
//   }

//   if (isUploading) {
//     return (
//       <SafeAreaView style={styles.container}>
//         <View style={styles.uploadingContainer}>
//           <Text style={styles.uploadingIcon}>🔄</Text>
//           <Text style={styles.uploadingText}>Analyzing Video...</Text>
//           <Text style={styles.uploadingSubtext}>
//             Our AI is analyzing your form, counting reps, and generating personalized suggestions
//           </Text>
//         </View>
//       </SafeAreaView>
//     );
//   }

//   if (!cameraAvailable) {
//     return (
//       <SafeAreaView style={styles.container}>
//         <View style={styles.header}>
//           <TouchableOpacity style={styles.exitButton} onPress={handleExit}>
//             <Text style={styles.exitText}>✕</Text>
//           </TouchableOpacity>
//           <Text style={styles.challengeTitle}>{challenge.title}</Text>
//         </View>

//         <View style={styles.cameraPlaceholder}>
//           <Text style={styles.placeholderIcon}>📱</Text>
//           <Text style={styles.placeholderText}>Camera not available in web version</Text>
//           <Text style={styles.placeholderSubtext}>
//             In a real app, this would show the camera feed with overlays
//           </Text>

//           <TouchableOpacity style={styles.uploadButton} onPress={uploadVideo}>
//             <Text style={styles.uploadButtonText}>📁 Upload Video</Text>
//           </TouchableOpacity>
//         </View>

//         <View style={styles.overlayContainer}>
//           {challenge.kind === 'vertical_jump' && (
//             <View style={styles.jumpOverlay}>
//               <View style={styles.referenceLine} />
//               <Text style={styles.overlayText}>Jump as high as you can!</Text>
//             </View>
//           )}

//           {challenge.kind === 'situps' && (
//             <View style={styles.situpsOverlay}>
//               <Text style={styles.counterText}>{currentCount}</Text>
//               <Text style={styles.overlayText}>Sit-ups completed</Text>
//               <TouchableOpacity style={styles.incrementButton} onPress={incrementCount}>
//                 <Text style={styles.incrementText}>+1</Text>
//               </TouchableOpacity>
//             </View>
//           )}

//           {challenge.kind === 'shuttle_run' && (
//             <View style={styles.shuttleOverlay}>
//               <Text style={styles.timerText}>{formatTime(timer)}</Text>
//               <Text style={styles.overlayText}>Run between the markers</Text>
//             </View>
//           )}

//           {challenge.kind === 'endurance_run' && (
//             <View style={styles.enduranceOverlay}>
//               <Text style={styles.timerText}>{formatTime(timer)}</Text>
//               <Text style={styles.distanceText}>{distance.toFixed(2)} km</Text>
//               <Text style={styles.overlayText}>Keep running at steady pace</Text>
//             </View>
//           )}
//         </View>

//         {showCountdown && (
//           <View style={styles.countdownOverlay}>
//             <Text style={styles.countdownText}>{countdown}</Text>
//           </View>
//         )}

//         <View style={styles.controls}>
//           {!isRecording && !showCountdown ? (
//             <View style={styles.controlsRow}>
//               <TouchableOpacity style={styles.uploadControlButton} onPress={uploadVideo}>
//                 <Text style={styles.uploadControlText}>📁</Text>
//               </TouchableOpacity>
//               <TouchableOpacity style={styles.recordButton} onPress={startCountdown}>
//                 <View style={styles.recordButtonInner}>
//                   <Text style={styles.recordButtonText}>START</Text>
//                 </View>
//               </TouchableOpacity>
//               <View style={styles.spacer} />
//             </View>
//           ) : (
//             <TouchableOpacity style={styles.stopButton} onPress={stopRecording}>
//               <View style={styles.stopButtonInner} />
//             </TouchableOpacity>
//           )}
//         </View>
//       </SafeAreaView>
//     );
//   }

//   if (hasPermission === null) {
//     return (
//       <SafeAreaView style={commonStyles.safeArea}>
//         <View style={commonStyles.centerContent}>
//           <Text style={commonStyles.title}>Requesting camera permission...</Text>
//         </View>
//       </SafeAreaView>
//     );
//   }

//   if (hasPermission === false) {
//     return (
//       <SafeAreaView style={commonStyles.safeArea}>
//         <View style={commonStyles.centerContent}>
//           <Text style={commonStyles.title}>Camera permission denied</Text>
//           <Text style={styles.permissionText}>
//             Please grant camera permission to record your challenge
//           </Text>
//           <TouchableOpacity style={styles.uploadButton} onPress={uploadVideo}>
//             <Text style={styles.uploadButtonText}>📁 Upload Video Instead</Text>
//           </TouchableOpacity>
//           <TouchableOpacity onPress={() => router.back()}>
//             <Text style={styles.linkText}>← Go Back</Text>
//           </TouchableOpacity>
//         </View>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       <View style={styles.header}>
//         <TouchableOpacity style={styles.exitButton} onPress={handleExit}>
//           <Text style={styles.exitText}>✕</Text>
//         </TouchableOpacity>
//         <Text style={styles.challengeTitle}>{challenge.title}</Text>
//         <Text style={styles.timerDisplay}>{formatTime(timer)}</Text>
//       </View>

//       <Camera style={styles.camera} type={Camera.Constants.Type.back} ref={cameraRef}>
//         <View style={styles.overlayContainer}>
//           {challenge.kind === 'vertical_jump' && (
//             <View style={styles.jumpOverlay}>
//               <View style={styles.referenceLine} />
//               <Text style={styles.overlayText}>Jump as high as you can!</Text>
//             </View>
//           )}

//           {challenge.kind === 'situps' && (
//             <View style={styles.situpsOverlay}>
//               <Text style={styles.counterText}>{currentCount}</Text>
//               <Text style={styles.overlayText}>Sit-ups completed</Text>
//               <TouchableOpacity style={styles.incrementButton} onPress={incrementCount}>
//                 <Text style={styles.incrementText}>+1</Text>
//               </TouchableOpacity>
//             </View>
//           )}

//           {challenge.kind === 'shuttle_run' && (
//             <View style={styles.shuttleOverlay}>
//               <Text style={styles.overlayText}>Run between the markers</Text>
//             </View>
//           )}

//           {challenge.kind === 'endurance_run' && (
//             <View style={styles.enduranceOverlay}>
//               <Text style={styles.distanceText}>{distance.toFixed(2)} km</Text>
//               <Text style={styles.overlayText}>Keep running at steady pace</Text>
//             </View>
//           )}
//         </View>

//         {showCountdown && (
//           <View style={styles.countdownOverlay}>
//             <Text style={styles.countdownText}>{countdown}</Text>
//           </View>
//         )}

//         <View style={styles.controls}>
//           {!isRecording && !showCountdown ? (
//             <View style={styles.controlsRow}>
//               <TouchableOpacity style={styles.uploadControlButton} onPress={uploadVideo}>
//                 <Text style={styles.uploadControlText}>📁</Text>
//               </TouchableOpacity>
//               <TouchableOpacity style={styles.recordButton} onPress={startCountdown}>
//                 <View style={styles.recordButtonInner}>
//                   <Text style={styles.recordButtonText}>START</Text>
//                 </View>
//               </TouchableOpacity>
//               <View style={styles.spacer} />
//             </View>
//           ) : (
//             <TouchableOpacity style={styles.stopButton} onPress={stopRecording}>
//               <View style={styles.stopButtonInner} />
//             </TouchableOpacity>
//           )}
//         </View>
//       </Camera>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: colors.black,
//   },
//   header: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     paddingHorizontal: 20,
//     paddingVertical: 16,
//     backgroundColor: 'rgba(0, 0, 0, 0.5)',
//     zIndex: 1000,
//   },
//   exitButton: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//     backgroundColor: 'rgba(255, 255, 255, 0.2)',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   exitText: {
//     fontSize: 18,
//     color: colors.white,
//     fontWeight: '600',
//   },
//   challengeTitle: {
//     fontSize: 18,
//     fontWeight: '600',
//     color: colors.white,
//     textAlign: 'center',
//     flex: 1,
//   },
//   timerDisplay: {
//     fontSize: 16,
//     fontWeight: '600',
//     color: colors.white,
//     minWidth: 60,
//     textAlign: 'right',
//   },
//   camera: {
//     flex: 1,
//   },
//   cameraPlaceholder: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: colors.backgroundAlt,
//     margin: 20,
//     borderRadius: 16,
//     borderWidth: 2,
//     borderColor: colors.border,
//     borderStyle: 'dashed',
//   },
//   placeholderIcon: {
//     fontSize: 64,
//     marginBottom: 16,
//   },
//   placeholderText: {
//     fontSize: 18,
//     fontWeight: '600',
//     color: colors.text,
//     textAlign: 'center',
//     marginBottom: 8,
//   },
//   placeholderSubtext: {
//     fontSize: 14,
//     color: colors.textLight,
//     textAlign: 'center',
//     paddingHorizontal: 32,
//     marginBottom: 24,
//   },
//   uploadButton: {
//     backgroundColor: colors.secondary,
//     paddingHorizontal: 24,
//     paddingVertical: 12,
//     borderRadius: 25,
//     marginTop: 16,
//   },
//   uploadButtonText: {
//     fontSize: 16,
//     fontWeight: '600',
//     color: colors.white,
//   },
//   uploadingContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: colors.background,
//     paddingHorizontal: 32,
//   },
//   uploadingIcon: {
//     fontSize: 80,
//     marginBottom: 24,
//   },
//   uploadingText: {
//     fontSize: 24,
//     fontWeight: '700',
//     color: colors.text,
//     textAlign: 'center',
//     marginBottom: 16,
//   },
//   uploadingSubtext: {
//     fontSize: 16,
//     color: colors.textLight,
//     textAlign: 'center',
//     lineHeight: 24,
//   },
//   overlayContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   jumpOverlay: {
//     alignItems: 'center',
//   },
//   referenceLine: {
//     width: 200,
//     height: 2,
//     backgroundColor: colors.secondary,
//     marginBottom: 20,
//   },
//   situpsOverlay: {
//     alignItems: 'center',
//   },
//   counterText: {
//     fontSize: 72,
//     fontWeight: '700',
//     color: colors.white,
//     textShadowColor: 'rgba(0, 0, 0, 0.8)',
//     textShadowOffset: { width: 2, height: 2 },
//     textShadowRadius: 4,
//   },
//   incrementButton: {
//     backgroundColor: colors.secondary,
//     paddingHorizontal: 24,
//     paddingVertical: 12,
//     borderRadius: 25,
//     marginTop: 20,
//   },
//   incrementText: {
//     fontSize: 18,
//     fontWeight: '600',
//     color: colors.white,
//   },
//   shuttleOverlay: {
//     alignItems: 'center',
//   },
//   enduranceOverlay: {
//     alignItems: 'center',
//   },
//   timerText: {
//     fontSize: 48,
//     fontWeight: '700',
//     color: colors.white,
//     textShadowColor: 'rgba(0, 0, 0, 0.8)',
//     textShadowOffset: { width: 2, height: 2 },
//     textShadowRadius: 4,
//     marginBottom: 16,
//   },
//   distanceText: {
//     fontSize: 36,
//     fontWeight: '700',
//     color: colors.secondary,
//     textShadowColor: 'rgba(0, 0, 0, 0.8)',
//     textShadowOffset: { width: 2, height: 2 },
//     textShadowRadius: 4,
//     marginBottom: 8,
//   },
//   overlayText: {
//     fontSize: 18,
//     fontWeight: '600',
//     color: colors.white,
//     textAlign: 'center',
//     textShadowColor: 'rgba(0, 0, 0, 0.8)',
//     textShadowOffset: { width: 1, height: 1 },
//     textShadowRadius: 2,
//   },
//   countdownOverlay: {
//     position: 'absolute',
//     top: 0,
//     left: 0,
//     right: 0,
//     bottom: 0,
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: 'rgba(0, 0, 0, 0.7)',
//   },
//   countdownText: {
//     fontSize: 120,
//     fontWeight: '700',
//     color: colors.white,
//     textShadowColor: 'rgba(0, 0, 0, 0.8)',
//     textShadowOffset: { width: 4, height: 4 },
//     textShadowRadius: 8,
//   },
//   controls: {
//     position: 'absolute',
//     bottom: 40,
//     left: 0,
//     right: 0,
//     alignItems: 'center',
//   },
//   controlsRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     width: '100%',
//     paddingHorizontal: 40,
//   },
//   uploadControlButton: {
//     width: 50,
//     height: 50,
//     borderRadius: 25,
//     backgroundColor: 'rgba(255, 255, 255, 0.2)',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   uploadControlText: {
//     fontSize: 20,
//   },
//   spacer: {
//     width: 50,
//   },
//   recordButton: {
//     width: 80,
//     height: 80,
//     borderRadius: 40,
//     backgroundColor: colors.danger,
//     justifyContent: 'center',
//     alignItems: 'center',
//     borderWidth: 4,
//     borderColor: colors.white,
//     marginHorizontal: 20,
//   },
//   recordButtonInner: {
//     width: 60,
//     height: 60,
//     borderRadius: 30,
//     backgroundColor: colors.danger,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   recordButtonText: {
//     fontSize: 12,
//     fontWeight: '700',
//     color: colors.white,
//   },
//   stopButton: {
//     width: 80,
//     height: 80,
//     borderRadius: 40,
//     backgroundColor: colors.danger,
//     justifyContent: 'center',
//     alignItems: 'center',
//     borderWidth: 4,
//     borderColor: colors.white,
//   },
//   stopButtonInner: {
//     width: 30,
//     height: 30,
//     backgroundColor: colors.white,
//     borderRadius: 4,
//   },
//   linkText: {
//     fontSize: 16,
//     color: colors.secondary,
//     fontWeight: '600',
//     marginTop: 16,
//   },
//   permissionText: {
//     fontSize: 16,
//     color: colors.textLight,
//     textAlign: 'center',
//     marginBottom: 16,
//     paddingHorizontal: 32,
//   },
// });
