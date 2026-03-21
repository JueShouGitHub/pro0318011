import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Animated, ImageBackground, Dimensions, useWindowDimensions } from 'react-native';
import { Hat } from './Hat';
import { GameState, GameAction } from '../types';
import { initialGameState, gameStateReducer } from '../state/gameStateMachine';

export const HatTrickGame: React.FC = () => {
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const isPortrait = screenHeight > screenWidth;
  const containerHorizontalPadding = 20;
  const hatsContainerHorizontalPadding = isPortrait ? 10 : 20;
  const hatMargin = isPortrait ? 5 : 10;
  const availableHatRowWidth =
    screenWidth - containerHorizontalPadding * 2 - hatsContainerHorizontalPadding * 2;
  const totalHatMargins = hatMargin * 2 * 3;
  const hatWidth = (availableHatRowWidth - totalHatMargins) / 3;
  const hatHeight = hatWidth * 1.2;
  const ballSize = hatWidth * 0.4;
  
  const [gameState, setGameState] = useState(initialGameState);
  const [showBall, setShowBall] = useState(false);
  const [shuffleCount, setShuffleCount] = useState(0);
  const [activeHat, setActiveHat] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  
  // 动画值
  const scaleAnims = useRef([
    new Animated.Value(1),
    new Animated.Value(1),
    new Animated.Value(1),
  ]).current;
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const titleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // 标题动画
    Animated.timing(titleAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    if (gameState.currentState === 'shuffling') {
      setShowBall(false);
      setActiveHat(null);
      setMessage('');
      
      // 重置动画
      scaleAnims.forEach(anim => anim.setValue(1));
      
      const shuffleInterval = setInterval(() => {
        setActiveHat(prev => (prev === null ? 0 : (prev + 1) % 3));
        setShuffleCount(prev => {
          if (prev >= 14) {
            clearInterval(shuffleInterval);
            setGameState(prevState => ({
              ...prevState,
              currentState: 'guessing',
            }));
            return 0;
          }
          return prev + 1;
        });
      }, 150);

      return () => clearInterval(shuffleInterval);
    }
  }, [gameState.currentState]);

  useEffect(() => {
    if (gameState.currentState === 'result') {
      // 显示结果消息
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start();
    } else {
      fadeAnim.setValue(0);
    }
  }, [gameState.currentState, fadeAnim]);

  const handleAction = (action: GameAction, guess?: number) => {
    setGameState(prevState => gameStateReducer(prevState, action, guess));
  };

  const handleHatPress = (index: number) => {
    if (gameState.currentState === 'guessing') {
      const isCorrect = index === gameState.correctHat;
      setMessage(isCorrect ? 'Correct!' : 'Wrong!');
      handleAction('guess', index);
      setShowBall(true);
    }
  };

  const handleNextRound = () => {
    handleAction('shuffle');
  };

  const handleReset = () => {
    handleAction('reset');
    setShowBall(false);
    setActiveHat(null);
    setMessage('');
  };

  const handleStart = () => {
    handleAction('start');
  };

  return (
    <ImageBackground 
      source={require('../assets/background.png')} 
      style={styles.background}
    >
      <SafeAreaView style={styles.container}>
        <Animated.Text 
          style={[
            styles.title, 
            isPortrait && styles.portraitTitle,
            { 
              transform: [{ scale: titleAnim }],
              opacity: titleAnim 
            }
          ]}
        >
        Bubble Trick
        </Animated.Text>
        
        <View style={styles.scoreContainer}>
          <Text style={styles.scoreLabel}>Score</Text>
          <Text style={styles.score}>{gameState.score}</Text>
        </View>

        <View style={[styles.hatsContainer, isPortrait && styles.portraitHatsContainer]}>
          {[0, 1, 2].map((index) => (
            <Hat
              key={index}
              index={index}
              onPress={handleHatPress}
              isActive={activeHat === index}
              hasBall={showBall && index === gameState.correctHat}
              disabled={gameState.currentState !== 'guessing'}
              scaleAnim={scaleAnims[index]}
              hatWidth={hatWidth}
              hatHeight={hatHeight}
              ballSize={ballSize}
              hatMargin={hatMargin}
            />
          ))}
        </View>

        <Animated.Text style={[styles.message, { opacity: fadeAnim }]}>
          {message}
        </Animated.Text>

        <View style={[styles.buttonsContainer, isPortrait && styles.portraitButtonsContainer]}>
          {gameState.currentState === 'idle' && (
            <TouchableOpacity 
              style={[styles.button, styles.startButton]} 
              onPress={handleStart}
              activeOpacity={0.8}
            >
              <Text style={styles.buttonText}>Start Game</Text>
            </TouchableOpacity>
          )}

          {gameState.currentState === 'result' && (
            <>
              <TouchableOpacity 
                style={[styles.button, styles.nextButton]} 
                onPress={handleNextRound}
                activeOpacity={0.8}
              >
                <Text style={styles.buttonText}>Next Round</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.button, styles.resetButton]} 
                onPress={handleReset}
                activeOpacity={0.8}
              >
                <Text style={styles.buttonText}>Reset Game</Text>
              </TouchableOpacity>
            </>
          )}

          {gameState.currentState === 'guessing' && (
            <Text style={styles.instruction}>🧐 Choose the hat with the ball</Text>
          )}

          {gameState.currentState === 'shuffling' && (
            <Text style={styles.instruction}>🔄 Shuffling...</Text>
          )}
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: {
    flex: 1,
    resizeMode: 'cover',
  },
  container: {
    flex: 1,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 40,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#2c3e50',
    textAlign: 'center',
  },
  portraitTitle: {
    fontSize: 32,
  },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 30,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  scoreLabel: {
    fontSize: 20,
    color: '#7f8c8d',
    marginRight: 10,
  },
  score: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#3498db',
  },
  hatsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 60,
    paddingHorizontal: 20,
  },
  portraitHatsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 40,
    paddingHorizontal: 10,
  },
  message: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 30,
    color: '#e74c3c',
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    paddingHorizontal: 20,
  },
  portraitButtonsContainer: {
    flexDirection: 'column',
    gap: 15,
  },
  button: {
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 30,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    minWidth: 120,
    alignItems: 'center',
  },
  startButton: {
    backgroundColor: '#27ae60',
    paddingHorizontal: 50,
  },
  nextButton: {
    backgroundColor: '#3498db',
  },
  resetButton: {
    backgroundColor: '#e74c3c',
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  instruction: {
    fontSize: 24,
    color: '#2c3e50',
    textAlign: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
});
