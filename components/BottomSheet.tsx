
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { PanGestureHandler, State } from 'react-native-gesture-handler';
import {
  View,
  Text,
  StyleSheet,
  Button,
  Modal,
  Animated,
  TouchableWithoutFeedback,
  Dimensions
} from 'react-native';
import { colors } from '../styles/commonStyles';

interface SimpleBottomSheetProps {
  children?: React.ReactNode;
  isVisible?: boolean;
  onClose?: () => void;
}

const SNAP_POINTS = [0, 0.5, 1];

export default function SimpleBottomSheet({
  children,
  isVisible = false,
  onClose
}: SimpleBottomSheetProps) {
  const translateY = useRef(new Animated.Value(Dimensions.get('window').height)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const gestureTranslateY = useRef(new Animated.Value(0)).current;
  const [isSheetVisible, setIsSheetVisible] = useState(false);

  const handleBackdropPress = useCallback(() => {
    if (onClose) {
      onClose();
    }
  }, [onClose]);

  const snapToPoint = useCallback((point: number) => {
    const screenHeight = Dimensions.get('window').height;
    const targetY = screenHeight * (1 - point);
    
    Animated.parallel([
      Animated.spring(translateY, {
        toValue: targetY,
        useNativeDriver: true,
        tension: 100,
        friction: 8,
      }),
      Animated.timing(backdropOpacity, {
        toValue: point > 0 ? 0.5 : 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      if (point === 0) {
        setIsSheetVisible(false);
      }
    });
  }, [translateY, backdropOpacity]);

  const getClosestSnapPoint = useCallback((currentY: number, velocityY: number) => {
    const screenHeight = Dimensions.get('window').height;
    const currentPoint = 1 - currentY / screenHeight;
    
    if (velocityY > 500) return 0; // Fast downward swipe
    if (velocityY < -500) return 1; // Fast upward swipe
    
    // Find closest snap point
    return SNAP_POINTS.reduce((closest, point) => {
      return Math.abs(point - currentPoint) < Math.abs(closest - currentPoint) ? point : closest;
    });
  }, []);

  const onGestureEvent = useCallback((event: any) => {
    gestureTranslateY.setValue(event.nativeEvent.translationY);
  }, [gestureTranslateY]);

  const onHandlerStateChange = useCallback((event: any) => {
    if (event.nativeEvent.state === State.END) {
      const { translationY, velocityY } = event.nativeEvent;
      const screenHeight = Dimensions.get('window').height;
      const currentY = screenHeight * 0.5 + translationY; // Assuming starting at 50%
      
      const targetPoint = getClosestSnapPoint(currentY, velocityY);
      snapToPoint(targetPoint);
      
      gestureTranslateY.setValue(0);
    }
  }, [getClosestSnapPoint, snapToPoint, gestureTranslateY]);

  useEffect(() => {
    if (isVisible) {
      setIsSheetVisible(true);
      snapToPoint(0.5);
    } else {
      snapToPoint(0);
    }
  }, [isVisible, snapToPoint]);

  return (
    <Modal
      visible={isSheetVisible}
      transparent
      animationType="none"
      onRequestClose={handleBackdropPress}
    >
      <View style={styles.container}>
        <TouchableWithoutFeedback onPress={handleBackdropPress}>
          <Animated.View 
            style={[
              styles.backdrop,
              { opacity: backdropOpacity }
            ]} 
          />
        </TouchableWithoutFeedback>
        
        <PanGestureHandler
          onGestureEvent={onGestureEvent}
          onHandlerStateChange={onHandlerStateChange}
        >
          <Animated.View
            style={[
              styles.sheet,
              {
                transform: [
                  { translateY: translateY },
                  { translateY: gestureTranslateY }
                ]
              }
            ]}
          >
            <View style={styles.handle} />
            <View style={styles.content}>
              {children}
            </View>
          </Animated.View>
        </PanGestureHandler>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'black',
  },
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    minHeight: '50%',
    maxHeight: '90%',
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: colors.textLight,
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 20,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
});
