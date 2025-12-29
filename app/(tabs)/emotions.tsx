import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts } from 'expo-font';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState, useEffect } from 'react';
import { FlatList, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { SquircleView } from 'react-native-figma-squircle';
import Svg, { Circle, Defs, Stop, LinearGradient as SvgLinearGradient, Path } from 'react-native-svg';
import { OvercastIcon, CheckmarkIcon } from '@/components/SvgInventory';

type FeelingColor = 'yellow' | 'green' | 'blue' | 'red';

interface EmotionHistoryItem {
  id: string;
  name: string;
  description: string;
  color: FeelingColor;
  timestamp: number; // Unix timestamp in milliseconds
}

const getColorInfo = (color: FeelingColor) => {
  switch (color) {
    case 'yellow':
      return {
        bg: '#FF6B6B',
        text: '#FF6B6B',
        border: '#FF6B6B',
        gradient: { start: '#FF8787', end: '#E74C3C' }
      };
    case 'green':
      return {
        bg: '#6C5CE7',
        text: '#6C5CE7',
        border: '#6C5CE7',
        gradient: { start: '#7F8CFF', end: '#5F4B8B' }
      };
    case 'blue':
      return {
        bg: '#9B59B6',
        text: '#9B59B6',
        border: '#9B59B6',
        gradient: { start: '#A569BD', end: '#8E44AD' }
      };
    case 'red':
      return {
        bg: '#FF8C42',
        text: '#FF8C42',
        border: '#FF8C42',
        gradient: { start: '#FFB347', end: '#FF7F50' }
      };
  }
};

const formatDate = (timestamp: number): string => {
  const date = new Date(timestamp);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const emotionDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  if (emotionDate.getTime() === today.getTime()) {
    return 'Today';
  } else if (emotionDate.getTime() === yesterday.getTime()) {
    return 'Yesterday';
  } else {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined });
  }
};

const formatTime = (timestamp: number): string => {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
};

export default function EmotionsHistoryScreen() {
  const [emotionHistory, setEmotionHistory] = useState<EmotionHistoryItem[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [countdown, setCountdown] = useState({ hours: 0, minutes: 0, seconds: 0 });
  const [fontsLoaded] = useFonts({
    'Cause-Thin': require('@/assets/fonts/Cause/static/Cause-Thin.ttf'),
    'Cause-Regular': require('@/assets/fonts/Cause/static/Cause-Regular.ttf'),
    'Cause-Bold': require('@/assets/fonts/Cause/static/Cause-Bold.ttf'),
  });

  const loadEmotionHistory = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem('emotionHistory');
      if (stored) {
        const parsed = JSON.parse(stored);
        // Sort by timestamp, most recent first
        const sorted = parsed.sort((a: EmotionHistoryItem, b: EmotionHistoryItem) => b.timestamp - a.timestamp);
        setEmotionHistory(sorted);
      } else {
        setEmotionHistory([]);
      }
    } catch (error) {
      console.error('Error loading emotion history:', error);
      setEmotionHistory([]);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadEmotionHistory();
    }, [loadEmotionHistory])
  );

  // Get the week dates (Sunday to Saturday)
  const getWeekDates = (date: Date): Date[] => {
    const dates: Date[] = [];
    const day = date.getDay();
    const diff = date.getDate() - day; // Adjust to Sunday
    const sunday = new Date(date);
    sunday.setDate(diff);
    
    for (let i = 0; i < 7; i++) {
      const d = new Date(sunday);
      d.setDate(sunday.getDate() + i);
      dates.push(d);
    }
    return dates;
  };

  const weekDates = getWeekDates(new Date(selectedDate));
  const dayNames = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

  // Filter emotions by selected date
  const filteredEmotions = emotionHistory.filter((item) => {
    const itemDate = new Date(item.timestamp);
    const selected = new Date(selectedDate);
    return (
      itemDate.getDate() === selected.getDate() &&
      itemDate.getMonth() === selected.getMonth() &&
      itemDate.getFullYear() === selected.getFullYear()
    );
  });

  const isDateSelected = (date: Date): boolean => {
    return (
      date.getDate() === selectedDate.getDate() &&
      date.getMonth() === selectedDate.getMonth() &&
      date.getFullYear() === selectedDate.getFullYear()
    );
  };

  const isToday = (date: Date): boolean => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const hasEmotionsForDate = (date: Date): boolean => {
    return emotionHistory.some((item) => {
      const itemDate = new Date(item.timestamp);
      return (
        itemDate.getDate() === date.getDate() &&
        itemDate.getMonth() === date.getMonth() &&
        itemDate.getFullYear() === date.getFullYear()
      );
    });
  };

  const getTomorrow = (): Date => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    return tomorrow;
  };

  const isTomorrow = (date: Date): boolean => {
    const tomorrow = getTomorrow();
    return (
      date.getDate() === tomorrow.getDate() &&
      date.getMonth() === tomorrow.getMonth() &&
      date.getFullYear() === tomorrow.getFullYear()
    );
  };

  const getDateText = (date: Date): string => {
    if (isToday(date)) {
      return 'LIFE.';
    } else if (isTomorrow(date)) {
      return 'tomorrow.';
    } else {
      const monthNames = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
      const month = monthNames[date.getMonth()];
      const day = date.getDate();
      return `${month} ${day}.`;
    }
  };

  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const tomorrow = getTomorrow();
      const diff = tomorrow.getTime() - now.getTime();

      if (diff > 0) {
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setCountdown({ hours, minutes, seconds });
      } else {
        setCountdown({ hours: 0, minutes: 0, seconds: 0 });
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, []);

  if (!fontsLoaded) {
    return null;
  }

  const renderEmotionCard = ({ item }: { item: EmotionHistoryItem }) => {
    const colorInfo = getColorInfo(item.color);
    const gradientId = `gradient-${item.id}`;
    const dateStr = formatDate(item.timestamp);
    const timeStr = formatTime(item.timestamp);

    return (
      <SquircleView 
        squircleParams={{
          cornerSmoothing: 0.5,
          cornerRadius: 16,
          fillColor: '#1A1A1A',
        }}
        style={styles.emotionCard}
      >
        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <View style={styles.iconContainer}>
              <Svg width={56} height={56} viewBox="0 0 24 24">
                <Defs>
                  <SvgLinearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                    <Stop offset="0%" stopColor={colorInfo.gradient.start} stopOpacity="1" />
                    <Stop offset="100%" stopColor={colorInfo.gradient.end} stopOpacity="1" />
                  </SvgLinearGradient>
                </Defs>
                <Circle cx="12" cy="12" r="11" fill={`url(#${gradientId})`} />
              </Svg>
            </View>
            <View style={styles.emotionInfo}>
              <Text style={[styles.emotionName, { color: colorInfo.text }]}>{item.name}</Text>
              {item.description && (
                <Text style={styles.emotionDescription}>{item.description}</Text>
              )}
            </View>
          </View>
          <View style={styles.timestampContainer}>
            <Text style={styles.dateText}>{dateStr}</Text>
            <Text style={styles.timeText}>{timeStr}</Text>
          </View>
        </View>
      </SquircleView>
    );
  };

  const counter = 0; // Streak counter - you can make this dynamic if needed

  return (
    <SafeAreaView style={styles.container}>
      {/* Header with Profile and Streak */}
      <View style={styles.headerContainer}>
        <View style={styles.profileCircle} />
        <View style={styles.dateTextContainer}>
          <Text style={[
            styles.dateText,
            isToday(selectedDate) && styles.dateTextLife
          ]}>{getDateText(selectedDate)}</Text>
        </View>
        <View style={styles.topRightContainer}>
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
            <Path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M12.963 2.286a.75.75 0 0 0-1.071-.136 9.742 9.742 0 0 0-3.539 6.176 7.547 7.547 0 0 1-1.705-1.715.75.75 0 0 0-1.152-.082A9 9 0 1 0 15.68 4.534a7.46 7.46 0 0 1-2.717-2.248ZM15.75 14.25a3.75 3.75 0 1 1-7.313-1.172c.628.465 1.35.81 2.133 1a5.99 5.99 0 0 1 1.925-3.546 3.75 3.75 0 0 1 3.255 3.718Z"
              fill="#FFFFFF"
            />
          </Svg>
          <Text style={styles.counterText}>{counter}</Text>
        </View>
      </View>

      {/* Calendar Week Selector */}
      <View style={styles.calendarContainer}>
        <View style={styles.calendarRow}>
          {weekDates.map((date, index) => {
            const dayName = dayNames[index];
            const dayNumber = date.getDate();
            const isSelected = isDateSelected(date);
            const dayNumberStr = dayNumber.toString().padStart(2, '0');
            const hasEmotions = hasEmotionsForDate(date);
            const isTomorrowDate = isTomorrow(date);
            
            return (
              <Pressable
                key={`${date.getTime()}`}
                onPress={() => setSelectedDate(new Date(date))}
                style={styles.calendarDay}
              >
                <View style={[
                  styles.calendarDayContent, 
                  isSelected && styles.calendarDayContentSelected,
                  isTomorrowDate && styles.calendarDayContentGreyed
                ]}>
                  <Text style={[
                    styles.calendarDayName,
                    isTomorrowDate && styles.calendarDayNameGreyed
                  ]}>{dayName}</Text>
                  {hasEmotions ? (
                    <View style={styles.checkmarkContainer}>
                      <CheckmarkIcon size={16} color={isTomorrowDate ? "#666666" : "#FFFFFF"} />
                    </View>
                  ) : (
                    <Text style={[
                      styles.calendarDayNumber,
                      isTomorrowDate && styles.calendarDayNumberGreyed
                    ]}>{dayNumberStr}</Text>
                  )}
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>

      {isTomorrow(selectedDate) ? (
        <View style={styles.countdownContainer}>
          <Text style={styles.countdownLabel}>Tomorrows activites will be available in</Text>
          <Text style={styles.countdownText}>
            {countdown.hours}hr {countdown.minutes}min {countdown.seconds}sec
          </Text>
        </View>
      ) : filteredEmotions.length === 0 ? (
        <View style={styles.emptyState}>
          <OvercastIcon size={120} />
          <Text style={styles.emptyText}>
            {isToday(selectedDate) ? 'Today' : 'No emotions selected this day'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredEmotions}
          renderItem={renderEmotionCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  headerContainer: {
    position: 'absolute',
    top: 70,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    zIndex: 2000,
  },
  profileCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  dateTextContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
  topRightContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 8,
    height: 36,
  },
  counterText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  calendarContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    marginTop: 70,
  },
  dateText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontFamily: 'Cause-Thin',
    textAlign: 'center',
  },
  dateTextLife: {
    fontSize: 24,
    letterSpacing: 8,
  },
  calendarRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  calendarDay: {
    alignItems: 'center',
    flex: 1,
  },
  calendarDayContent: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    minWidth: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calendarDayContentSelected: {
    backgroundColor: '#333333',
  },
  calendarDayContentGreyed: {
    opacity: 0.4,
  },
  calendarDayName: {
    color: '#FFFFFF',
    fontSize: 12,
    fontFamily: 'Cause-Regular',
    marginBottom: 2,
  },
  calendarDayNameGreyed: {
    color: '#666666',
  },
  calendarDayNumber: {
    color: '#FFFFFF',
    fontSize: 18,
    fontFamily: 'Cause-Regular',
  },
  calendarDayNumberGreyed: {
    color: '#666666',
  },
  checkmarkContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  emotionCard: {
    marginBottom: 16,
    padding: 20,
  },
  cardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 56,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  emotionInfo: {
    flex: 1,
  },
  emotionName: {
    fontSize: 18,
    fontFamily: 'Cause-Bold',
    marginBottom: 4,
  },
  emotionDescription: {
    fontSize: 14,
    color: '#999999',
    fontFamily: 'Cause-Regular',
    lineHeight: 20,
  },
  timestampContainer: {
    alignItems: 'flex-end',
    marginLeft: 16,
  },
  dateText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontFamily: 'Cause-Regular',
    marginBottom: 4,
  },
  timeText: {
    fontSize: 12,
    color: '#999999',
    fontFamily: 'Cause-Regular',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 0,
    marginTop: -100,
  },
  emptyText: {
    fontSize: 16,
    color: '#666666',
    fontFamily: 'Cause-Thin',
    marginTop: 20,
  },
  countdownContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  countdownLabel: {
    fontSize: 14,
    color: '#999999',
    fontFamily: 'Cause-Regular',
    marginBottom: 8,
    textAlign: 'center',
  },
  countdownText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontFamily: 'Cause-Regular',
    textAlign: 'center',
  },
});

