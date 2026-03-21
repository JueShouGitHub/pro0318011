import React from 'react';
import { TouchableOpacity, StyleSheet, Animated, Image } from 'react-native';

interface HatProps {
  index: number;
  onPress: (index: number) => void;
  isActive: boolean;
  hasBall: boolean;
  disabled: boolean;
  scaleAnim: Animated.Value;
  hatWidth: number;
  hatHeight: number;
  ballSize: number;
  hatMargin: number;
}

export const Hat: React.FC<HatProps> = ({
  index,
  onPress,
  isActive,
  hasBall,
  disabled,
  scaleAnim,
  hatWidth,
  hatHeight,
  ballSize,
  hatMargin,
}) => {
  React.useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: isActive ? 1.1 : 1,
      useNativeDriver: true,
    }).start();
  }, [isActive, scaleAnim]);

  return (
    <TouchableOpacity
      onPress={() => onPress(index)}
      disabled={disabled}
      activeOpacity={0.8}
    >
      <Animated.View style={[styles.hat, { transform: [{ scale: scaleAnim }], marginHorizontal: hatMargin }]}>
        <Image 
          source={require('../assets/hat.png')} 
          style={[styles.hatImage, { width: hatWidth, height: hatHeight }]}
          resizeMode="contain"
        />
        {hasBall && (
          <Animated.View 
            style={[styles.ball, styles.ballShadow, { width: ballSize, height: ballSize, borderRadius: ballSize / 2, top: hatHeight * 0.33 }]}
            // @ts-ignore
            animation="bounceIn"
            duration={500}
          >
            <Image 
              source={require('../assets/ball.png')} 
              style={{ width: '100%', height: '100%' }}
              resizeMode="contain"
            />
          </Animated.View>
        )}
      </Animated.View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  hat: {
    alignItems: 'center',
  },
  hatImage: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  ball: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  ballShadow: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
});
