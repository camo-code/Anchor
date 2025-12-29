import { useFonts } from 'expo-font';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Keyboard, Modal, Pressable, SafeAreaView, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import Animated, { cancelAnimation, Easing, interpolateColor, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs, Path, Stop, LinearGradient as SvgLinearGradient } from 'react-native-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';

type FeelingColor = 'yellow' | 'green' | 'blue' | 'red';

interface Feeling {
  name: string;
  description: string;
  color: FeelingColor;
}

// Cross icon component
const CrossIcon = ({ size = 20, color = '#FFFFFF' }: { size?: number; color?: string }) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M23.854,23.146c.195,.195,.195,.512,0,.707-.098,.098-.226,.146-.354,.146s-.256-.049-.354-.146L12,12.707,.854,23.854c-.098,.098-.226,.146-.354,.146s-.256-.049-.354-.146c-.195-.195-.195-.512,0-.707L11.293,12,.146,.854C-.049,.658-.049,.342,.146,.146S.658-.049,.854,.146L12,11.293,23.146,.146c.195-.195,.512-.195,.707,0s.195,.512,0,.707L12.707,12l11.146,11.146Z"
        fill={color}
      />
    </Svg>
  );
};

// Simple circle icon with gradient
const FeelingIcon = ({ gradientColors, index }: { gradientColors: { start: string; end: string }, index: number }) => {
  const gradientId = `gradient-${index}`;
  return (
    <Svg width={56} height={56} viewBox="0 0 24 24">
      <Defs>
        <SvgLinearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor={gradientColors.start} stopOpacity="1" />
          <Stop offset="100%" stopColor={gradientColors.end} stopOpacity="1" />
        </SvgLinearGradient>
      </Defs>
      <Circle cx="12" cy="12" r="11" fill={`url(#${gradientId})`} />
    </Svg>
  );
};

// Feelings data
const feelingsData: Feeling[] = [
  // GREEN FEELINGS
  { name: 'Accepted', description: 'feeling acknowledged and seen', color: 'green' },
  { name: 'Affectionate', description: 'feeling or showing fondness', color: 'green' },
  { name: 'Appreciated', description: 'feeling recognized and worthy', color: 'green' },
  { name: 'At Ease', description: 'feeling content and comfortable', color: 'green' },
  { name: 'Balanced', description: 'feeling stable and satisfied', color: 'green' },
  { name: 'Blessed', description: 'feeling thankful and fortunate for what you have', color: 'green' },
  { name: 'Blissful', description: 'feeling full of joy', color: 'green' },
  { name: 'Calm', description: 'feeling free of stress, agitation, and worry', color: 'green' },
  { name: 'Carefree', description: 'feeling free of worry and lighthearted', color: 'green' },
  { name: 'Chill', description: 'feeling relaxed and easygoing', color: 'green' },
  { name: 'Clear', description: 'the feeling that you can perceive, understand, or interpret situations', color: 'green' },
  { name: 'Comfortable', description: 'feeling reassured both in mind and body', color: 'green' },
  { name: 'Compassionate', description: 'showing care and concern for someone', color: 'green' },
  { name: 'Connected', description: 'feeling close to someone or part of a community', color: 'green' },
  { name: 'Contemplative', description: 'being reflective and thoughtful for a prolonged time', color: 'green' },
  { name: 'Content', description: 'feeling complete and like you are enough', color: 'green' },
  { name: 'Copacetic', description: 'feeling agreeable and free of problems', color: 'green' },
  { name: 'Empathetic', description: 'understanding and sharing someone else\'s feelings', color: 'green' },
  { name: 'Even-Tempered', description: 'feeling centered and not easily annoyed', color: 'green' },
  { name: 'Fulfilled', description: 'feeling you\'ve become who you want to be', color: 'green' },
  { name: 'Good', description: 'feeling positive, like things are just fine', color: 'green' },
  { name: 'Grateful', description: 'appreciative of something or someone', color: 'green' },
  { name: 'Grounded', description: 'mentally and emotionally stable', color: 'green' },
  { name: 'Heard', description: 'feeling listened to', color: 'green' },
  { name: 'Imperturbable', description: 'composed, steady, unruffled', color: 'green' },
  { name: 'Included', description: 'feeling like you\'re part of a group', color: 'green' },
  { name: 'Loved', description: 'feeling like someone deeply cares for you', color: 'green' },
  { name: 'Loving', description: 'feeling love toward someone', color: 'green' },
  { name: 'Mellow', description: 'relaxed and laid back', color: 'green' },
  { name: 'Moved', description: 'emotionally stirred or inspired', color: 'green' },
  { name: 'Ok', description: 'understated wellbeing; not exceptional', color: 'green' },
  { name: 'Peaceful', description: 'calm and free from disturbance', color: 'green' },
  { name: 'Pensive', description: 'deep, serious thought', color: 'green' },
  { name: 'Poised', description: 'composed and self-confident', color: 'green' },
  { name: 'Present', description: 'fully aware and free of mental noise', color: 'green' },
  { name: 'Protective', description: 'wanting to keep someone safe', color: 'green' },
  { name: 'Refreshed', description: 'renewed, rested, strength restored', color: 'green' },
  { name: 'Rejuvenated', description: 'revitalized with full energy', color: 'green' },
  { name: 'Relaxed', description: 'casual, restful, comfortable', color: 'green' },
  { name: 'Relieved', description: 'ease after an unpleasant feeling lifts', color: 'green' },
  { name: 'Respected', description: 'feeling that people think highly of you', color: 'green' },
  { name: 'Reverent', description: 'solemn spiritual respect', color: 'green' },
  { name: 'Safe', description: 'protected from danger', color: 'green' },
  { name: 'Satisfied', description: 'pleased with what you have or did', color: 'green' },
  { name: 'Secure', description: 'feeling protected and safe', color: 'green' },
  { name: 'Sensual', description: 'open to sensory pleasure', color: 'green' },
  { name: 'Serene', description: 'calm and untroubled', color: 'green' },
  { name: 'Stable', description: 'in control and not easily upset', color: 'green' },
  { name: 'Supported', description: 'feeling someone is there for you', color: 'green' },
  { name: 'Sympathetic', description: 'feeling sorrow or compassion', color: 'green' },
  { name: 'Tenderness', description: 'gentle, kind feelings', color: 'green' },
  { name: 'Thankful', description: 'pleased or appreciative', color: 'green' },
  { name: 'Thoughtful', description: 'reflective about situations or others', color: 'green' },
  { name: 'Touched', description: 'emotionally moved', color: 'green' },
  { name: 'Tranquil', description: 'peaceful, free from tension', color: 'green' },
  { name: 'Unbothered', description: 'steady through challenges', color: 'green' },
  { name: 'Understood', description: 'feeling that someone gets you', color: 'green' },
  { name: 'Validated', description: 'feeling seen and accepted', color: 'green' },
  { name: 'Valued', description: 'feeling like you matter', color: 'green' },
  { name: 'Whole', description: 'feeling inner fullness', color: 'green' },
  { name: 'Zen', description: 'being fully present and peaceful', color: 'green' },
  
  // YELLOW FEELINGS
  { name: 'Absorbed', description: 'fully engaged and focused', color: 'yellow' },
  { name: 'Accomplished', description: 'feeling successful and achieved', color: 'yellow' },
  { name: 'Adoring', description: 'feeling deep love and admiration', color: 'yellow' },
  { name: 'Alert', description: 'attentive and aware', color: 'yellow' },
  { name: 'Alive', description: 'feeling vibrant and energetic', color: 'yellow' },
  { name: 'Amazed', description: 'filled with wonder and astonishment', color: 'yellow' },
  { name: 'Amused', description: 'entertained and finding something funny', color: 'yellow' },
  { name: 'Attentive', description: 'paying close attention', color: 'yellow' },
  { name: 'Awe', description: 'feeling of reverential respect mixed with wonder', color: 'yellow' },
  { name: 'Buoyant', description: 'cheerful and optimistic', color: 'yellow' },
  { name: 'Challenged', description: 'motivated by difficulty', color: 'yellow' },
  { name: 'Chatty', description: 'talkative and sociable', color: 'yellow' },
  { name: 'Cheerful', description: 'noticeably happy and optimistic', color: 'yellow' },
  { name: 'Competent', description: 'feeling capable and skilled', color: 'yellow' },
  { name: 'Confident', description: 'feeling self-assured and certain', color: 'yellow' },
  { name: 'Curious', description: 'eager to know or learn something', color: 'yellow' },
  { name: 'Delighted', description: 'feeling great pleasure', color: 'yellow' },
  { name: 'Desire', description: 'strong feeling of wanting something', color: 'yellow' },
  { name: 'Determined', description: 'having made a firm decision', color: 'yellow' },
  { name: 'Eager', description: 'very keen and enthusiastic', color: 'yellow' },
  { name: 'Ecstatic', description: 'overwhelmingly happy', color: 'yellow' },
  { name: 'Elated', description: 'extremely happy and excited', color: 'yellow' },
  { name: 'Empowered', description: 'feeling confident and in control', color: 'yellow' },
  { name: 'Enchanted', description: 'delighted and charmed', color: 'yellow' },
  { name: 'Encouraged', description: 'given support and confidence', color: 'yellow' },
  { name: 'Energized', description: 'full of energy and vitality', color: 'yellow' },
  { name: 'Engaged', description: 'actively involved and interested', color: 'yellow' },
  { name: 'Engrossed', description: 'completely absorbed in something', color: 'yellow' },
  { name: 'Enjoyment', description: 'taking pleasure in something', color: 'yellow' },
  { name: 'Enraptured', description: 'filled with delight', color: 'yellow' },
  { name: 'Enthralled', description: 'captivated and fascinated', color: 'yellow' },
  { name: 'Enthusiastic', description: 'showing intense excitement', color: 'yellow' },
  { name: 'Euphoric', description: 'intense feeling of happiness', color: 'yellow' },
  { name: 'Excited', description: 'very enthusiastic and eager', color: 'yellow' },
  { name: 'Exhilarated', description: 'thrilled and elated', color: 'yellow' },
  { name: 'Fascinated', description: 'very interested and attracted', color: 'yellow' },
  { name: 'Focused', description: 'concentrated and attentive', color: 'yellow' },
  { name: 'Glad', description: 'pleased and happy', color: 'yellow' },
  { name: 'Glowing', description: 'radiating happiness and health', color: 'yellow' },
  { name: 'Goofy', description: 'playfully silly', color: 'yellow' },
  { name: 'Happy', description: 'feeling or showing pleasure', color: 'yellow' },
  { name: 'Hopeful', description: 'feeling optimistic about the future', color: 'yellow' },
  { name: 'In Love', description: 'feeling deep romantic affection', color: 'yellow' },
  { name: 'Infatuated', description: 'intensely attracted to someone', color: 'yellow' },
  { name: 'Inspired', description: 'motivated and creatively stimulated', color: 'yellow' },
  { name: 'Interested', description: 'showing curiosity or concern', color: 'yellow' },
  { name: 'Joyful', description: 'feeling great happiness', color: 'yellow' },
  { name: 'Motivated', description: 'having a strong reason to act', color: 'yellow' },
  { name: 'Optimistic', description: 'hopeful and confident about the future', color: 'yellow' },
  { name: 'Overjoyed', description: 'extremely happy', color: 'yellow' },
  { name: 'Playful', description: 'lighthearted and fun-loving', color: 'yellow' },
  { name: 'Pleasant', description: 'giving a sense of satisfaction', color: 'yellow' },
  { name: 'Pleased', description: 'feeling satisfaction', color: 'yellow' },
  { name: 'Productive', description: 'achieving significant results', color: 'yellow' },
  { name: 'Proud', description: 'feeling deep satisfaction from achievements', color: 'yellow' },
  { name: 'Reinvigorated', description: 'given new energy and strength', color: 'yellow' },
  { name: 'Romantic', description: 'conducive to or characterized by love', color: 'yellow' },
  { name: 'Silly', description: 'playfully foolish', color: 'yellow' },
  { name: 'Stoked', description: 'very excited and enthusiastic', color: 'yellow' },
  { name: 'Successful', description: 'having achieved desired results', color: 'yellow' },
  { name: 'Surprised', description: 'feeling unexpected wonder', color: 'yellow' },
  { name: 'Talkative', description: 'fond of talking', color: 'yellow' },
  { name: 'Thrilled', description: 'very excited and pleased', color: 'yellow' },
  { name: 'Upbeat', description: 'optimistic and positive', color: 'yellow' },
  { name: 'Wishful', description: 'having or expressing a desire', color: 'yellow' },
  
  // BLUE FEELINGS
  { name: 'Abandoned', description: 'left behind, uncared for', color: 'blue' },
  { name: 'Abused', description: 'experiencing cruel or unjust treatment', color: 'blue' },
  { name: 'Alienated', description: 'made to feel like a stranger', color: 'blue' },
  { name: 'Apathetic', description: 'lacking enthusiasm or interest', color: 'blue' },
  { name: 'Ashamed', description: 'low self-worth from who you are or what you did', color: 'blue' },
  { name: 'Avoidant', description: 'unwilling to engage', color: 'blue' },
  { name: 'Bereft', description: 'suffering a loss', color: 'blue' },
  { name: 'Betrayed', description: 'hurt from broken trust', color: 'blue' },
  { name: 'Bleh', description: 'mild discomfort or indifference', color: 'blue' },
  { name: 'Blue', description: 'sad, gloomy, dispirited', color: 'blue' },
  { name: 'Bored', description: 'lacking interest', color: 'blue' },
  { name: 'Brooding', description: 'stuck in depressing thoughts', color: 'blue' },
  { name: 'Burdened', description: 'weighed down by responsibility', color: 'blue' },
  { name: 'Burned Out', description: 'exhausted from ongoing stress', color: 'blue' },
  { name: 'Cancelled', description: 'cast out after an offense', color: 'blue' },
  { name: 'Crushed', description: 'overwhelmingly disappointed', color: 'blue' },
  { name: 'Dead Inside', description: 'feeling spiritless', color: 'blue' },
  { name: 'Defeated', description: 'demoralized by adversity', color: 'blue' },
  { name: 'Deficient', description: 'feeling inadequate', color: 'blue' },
  { name: 'Dejected', description: 'unhappy, low in spirits', color: 'blue' },
  { name: 'Depressed', description: 'extremely unhappy and dispirited', color: 'blue' },
  { name: 'Desolate', description: 'bleak and miserable', color: 'blue' },
  { name: 'Despair', description: 'complete hopelessness', color: 'blue' },
  { name: 'Disappointed', description: 'expectations unmet', color: 'blue' },
  { name: 'Disconnected', description: 'separate from others', color: 'blue' },
  { name: 'Discontented', description: 'dissatisfied', color: 'blue' },
  { name: 'Discouraged', description: 'loss of enthusiasm and confidence', color: 'blue' },
  { name: 'Disenchanted', description: 'let down by someone once admired', color: 'blue' },
  { name: 'Disengaged', description: 'unable to focus', color: 'blue' },
  { name: 'Disgraced', description: 'loss of reputation', color: 'blue' },
  { name: 'Disgruntled', description: 'annoyed and disappointed', color: 'blue' },
  { name: 'Disgusted', description: 'strong dislike', color: 'blue' },
  { name: 'Disheartened', description: 'loss of determination', color: 'blue' },
  { name: 'Disillusioned', description: 'disappointed in someone who failed you', color: 'blue' },
  { name: 'Dispirited', description: 'lost enthusiasm and hope', color: 'blue' },
  { name: 'Disrespected', description: 'not treated like your feelings matter', color: 'blue' },
  { name: 'Dissatisfied', description: 'unhappy with something', color: 'blue' },
  { name: 'Down', description: 'sad, low-energy', color: 'blue' },
  { name: 'Empty', description: 'lacking meaning or connection', color: 'blue' },
  { name: 'Excluded', description: 'left out and unwanted', color: 'blue' },
  { name: 'Exhausted', description: 'depleted of all energy', color: 'blue' },
  { name: 'Fatigued', description: 'physically drained', color: 'blue' },
  { name: 'Forlorn', description: 'sad and alone', color: 'blue' },
  { name: 'Fragile', description: 'delicate and breakable', color: 'blue' },
  { name: 'Gaslit', description: 'manipulated into doubting reality', color: 'blue' },
  { name: 'Ghosted', description: 'cut off from communication', color: 'blue' },
  { name: 'Glum', description: 'pessimistic about the future', color: 'blue' },
  { name: 'Grief', description: 'distress from losing someone or something important', color: 'blue' },
  { name: 'Groggy', description: 'drowsy, confused', color: 'blue' },
  { name: 'Guilty', description: 'feeling responsible for wrongdoing', color: 'blue' },
  { name: 'Heartbroken', description: 'overwhelming distress after loss', color: 'blue' },
  { name: 'Helpless', description: 'feeling there\'s nothing you can do', color: 'blue' },
  { name: 'Hesitant', description: 'slow or unsure', color: 'blue' },
  { name: 'Hollow', description: 'feeling something is missing', color: 'blue' },
  { name: 'Homesick', description: 'longing for home', color: 'blue' },
  { name: 'Hopeless', description: 'despair about the future', color: 'blue' },
  { name: 'Humiliated', description: 'exposed or foolish in front of others', color: 'blue' },
  { name: 'Hurting', description: 'physical or emotional pain', color: 'blue' },
  { name: 'Icky', description: 'something feels gross or distasteful', color: 'blue' },
  { name: 'Inadequate', description: 'not enough in some way', color: 'blue' },
  { name: 'Incompetent', description: 'feeling incapable', color: 'blue' },
  { name: 'Indifferent', description: 'not caring', color: 'blue' },
  { name: 'Insecure', description: 'uncertain about yourself', color: 'blue' },
  { name: 'Invalidated', description: 'feelings dismissed', color: 'blue' },
  { name: 'Isolated', description: 'cut off from others', color: 'blue' },
  { name: 'Jilted', description: 'suddenly rejected romantically', color: 'blue' },
  { name: 'Judged', description: 'feeling evaluated negatively', color: 'blue' },
  { name: 'Lazy', description: 'lacking motivation', color: 'blue' },
  { name: 'Letdown', description: 'disappointed by unmet expectations', color: 'blue' },
  { name: 'Lonely', description: 'sad from disconnection', color: 'blue' },
  { name: 'Longing', description: 'persistent desire', color: 'blue' },
  { name: 'Lost', description: 'lacking direction', color: 'blue' },
  { name: 'Lovesick', description: 'yearning for someone', color: 'blue' },
  { name: 'Malaised', description: 'uneasy for no clear reason', color: 'blue' },
  { name: 'Meh', description: 'uninspired', color: 'blue' },
  { name: 'Melancholic', description: 'lingering low-grade sadness', color: 'blue' },
  { name: 'Minimized', description: 'made to feel small', color: 'blue' },
  { name: 'Miserable', description: 'feeling awful', color: 'blue' },
  { name: 'Morose', description: 'sad and gloomy', color: 'blue' },
  { name: 'Neglected', description: 'not given enough care', color: 'blue' },
  { name: 'Nostalgic', description: 'sentimental longing for the past', color: 'blue' },
  { name: 'Numb', description: 'loss of emotional sensitivity', color: 'blue' },
  { name: 'Painful', description: 'feeling hurt', color: 'blue' },
  { name: 'Pathetic', description: 'miserably inadequate', color: 'blue' },
  { name: 'Pessimistic', description: 'expecting the worst', color: 'blue' },
  { name: 'Poopy', description: 'casual way to say unwell/unpleasant', color: 'blue' },
  { name: 'Regretful', description: 'wishing you hadn\'t done something', color: 'blue' },
  { name: 'Rejected', description: 'not wanted', color: 'blue' },
  { name: 'Remorseful', description: 'sorry for wrongdoing', color: 'blue' },
  { name: 'Resentful', description: 'bitter about unfairness', color: 'blue' },
  { name: 'Resigned', description: 'accepting something unpleasant', color: 'blue' },
  { name: 'Sad', description: 'unhappy about something', color: 'blue' },
  { name: 'Solemn', description: 'serious with sadness', color: 'blue' },
  { name: 'Sorrowful', description: 'full of intense sadness', color: 'blue' },
  { name: 'Spent', description: 'mentally and physically exhausted', color: 'blue' },
  { name: 'Stuck', description: 'unable to progress', color: 'blue' },
  { name: 'Suffocated', description: 'oppressed, unable to breathe', color: 'blue' },
  { name: 'Sullen', description: 'silently moody', color: 'blue' },
  { name: 'Tired', description: 'needing rest', color: 'blue' },
  { name: 'Trapped', description: 'no way out', color: 'blue' },
  { name: 'Turned Off', description: 'shutting down interest in someone for unacceptable behavior', color: 'blue' },
  { name: 'Unappreciated', description: 'not given thanks you deserve', color: 'blue' },
  { name: 'Uncomfortable', description: 'uneasy due to uncertainty', color: 'blue' },
  { name: 'Undervalued', description: 'not appreciated enough', color: 'blue' },
  { name: 'Unhappy', description: 'general displeasure', color: 'blue' },
  { name: 'Unmotivated', description: 'lacking drive', color: 'blue' },
  { name: 'Unseen', description: 'not noticed', color: 'blue' },
  { name: 'Vulnerable', description: 'easily hurt emotionally', color: 'blue' },
  { name: 'Weary', description: 'lacking spirit to move forward', color: 'blue' },
  { name: 'Welp', description: 'disappointed with resignation', color: 'blue' },
  { name: 'Wistful', description: 'desire with sadness', color: 'blue' },
  { name: 'Worthless', description: 'feeling you have no real value', color: 'blue' },
  
  // RED FEELINGS
  { name: 'Afraid', description: 'experiencing fear or threat', color: 'red' },
  { name: 'Agitated', description: 'troubled and restless', color: 'red' },
  { name: 'Alarmed', description: 'urgent fear or concern', color: 'red' },
  { name: 'Ambivalent', description: 'contradictory feelings', color: 'red' },
  { name: 'Angry', description: 'strongly bothered by injustice', color: 'red' },
  { name: 'Anguished', description: 'severe emotional or physical pain', color: 'red' },
  { name: 'Annoyed', description: 'bothered by something uncomfortable', color: 'red' },
  { name: 'Anxious', description: 'worried about uncertain outcomes', color: 'red' },
  { name: 'Apprehensive', description: 'worry about what might happen', color: 'red' },
  { name: 'Astonished', description: 'greatly surprised or impressed', color: 'red' },
  { name: 'Concerned', description: 'wondering if something is okay', color: 'red' },
  { name: 'Conflicted', description: 'inconsistent feelings', color: 'red' },
  { name: 'Confused', description: 'unable to make sense of something', color: 'red' },
  { name: 'Contempt', description: 'mix of anger and disgust', color: 'red' },
  { name: 'Dazed', description: 'unable to think or react', color: 'red' },
  { name: 'Discombobulated', description: 'thrown into confusion', color: 'red' },
  { name: 'Discomfort', description: 'feeling of unease or pain', color: 'red' },
  { name: 'Displeased', description: 'unhappy or disapproving', color: 'red' },
  { name: 'Distracted', description: 'pulled away from focus', color: 'red' },
  { name: 'Distressed', description: 'emotionally or physically unwell', color: 'red' },
  { name: 'Dread', description: 'anxiety about expected harm', color: 'red' },
  { name: 'Dumbfounded', description: 'speechless with shock', color: 'red' },
  { name: 'Dysregulated', description: 'unable to steady emotions', color: 'red' },
  { name: 'Embarrassed', description: 'self-conscious about others\' perceptions', color: 'red' },
  { name: 'Enraged', description: 'filled with extreme anger', color: 'red' },
  { name: 'Envious', description: 'desire for something someone else has', color: 'red' },
  { name: 'Exasperated', description: 'intense irritation', color: 'red' },
  { name: 'Flabbergasted', description: 'intense surprise', color: 'red' },
  { name: 'Fomo', description: 'fear of missing out', color: 'red' },
  { name: 'Foolish', description: 'embarrassed by unwise actions', color: 'red' },
  { name: 'Frazzled', description: 'exhausted and emotionally frayed', color: 'red' },
  { name: 'Frightened', description: 'afraid', color: 'red' },
  { name: 'Frozen', description: 'unable to act from fear or anxiety', color: 'red' },
  { name: 'Frustrated', description: 'upset you cannot do something', color: 'red' },
  { name: 'Furious', description: 'extreme anger', color: 'red' },
  { name: 'Grumpy', description: 'bad-tempered', color: 'red' },
  { name: 'Hate', description: 'intense dislike', color: 'red' },
  { name: 'Horrified', description: 'intense fear or disgust', color: 'red' },
  { name: 'Hyper', description: 'energetic and restless', color: 'red' },
  { name: 'Impassioned', description: 'full of emotion', color: 'red' },
  { name: 'Indecisive', description: 'unable to choose due to conflict', color: 'red' },
  { name: 'Indignant', description: 'angry at unfair treatment', color: 'red' },
  { name: 'Irate', description: 'near out-of-control anger', color: 'red' },
  { name: 'Irked', description: 'annoyed and impatient', color: 'red' },
  { name: 'Irritable', description: 'easily bothered', color: 'red' },
  { name: 'Irritated', description: 'slightly angry', color: 'red' },
  { name: 'Jealous', description: 'threatened in a relationship', color: 'red' },
  { name: 'Jittery', description: 'on edge and jumpy', color: 'red' },
  { name: 'Livid', description: 'furious', color: 'red' },
  { name: 'Mad', description: 'intensely angry', color: 'red' },
  { name: 'Nauseated', description: 'sick with disgust', color: 'red' },
  { name: 'Nervous', description: 'worried about future events', color: 'red' },
  { name: 'Obsessed', description: 'preoccupied by an idea', color: 'red' },
  { name: 'Overwhelmed', description: 'overtaken by strong feelings', color: 'red' },
  { name: 'Panicked', description: 'frantic with fear', color: 'red' },
  { name: 'Passionate', description: 'intensely committed', color: 'red' },
  { name: 'Peeved', description: 'mildly irritated', color: 'red' },
  { name: 'Pissed', description: 'very angry', color: 'red' },
  { name: 'Pressured', description: 'feeling outcomes depend on you', color: 'red' },
  { name: 'Repulsed', description: 'sickened by something', color: 'red' },
  { name: 'Restless', description: 'unable to relax', color: 'red' },
  { name: 'Rushed', description: 'pressured to act quickly', color: 'red' },
  { name: 'Scared', description: 'perceiving threat', color: 'red' },
  { name: 'Scorn', description: 'feeling something is worthless', color: 'red' },
  { name: 'Shocked', description: 'extreme horror or surprise', color: 'red' },
  { name: 'Spiteful', description: 'desire to get back at someone', color: 'red' },
  { name: 'Startled', description: 'sudden surprise or alarm', color: 'red' },
  { name: 'Strained', description: 'tension from extreme effort', color: 'red' },
  { name: 'Stressed', description: 'mentally/emotionally overloaded', color: 'red' },
  { name: 'Stunned', description: 'confused or amazed', color: 'red' },
  { name: 'Taken Aback', description: 'surprised by something unpleasant', color: 'red' },
  { name: 'Tense', description: 'unable to relax', color: 'red' },
  { name: 'Terrified', description: 'consumed by fear', color: 'red' },
  { name: 'Triggered', description: 'set off emotionally', color: 'red' },
  { name: 'Troubled', description: 'worried about conflict', color: 'red' },
  { name: 'Uncertain', description: 'lack of clarity', color: 'red' },
  { name: 'Uneasy', description: 'vague sense something is wrong', color: 'red' },
  { name: 'Unstable', description: 'unbalanced, unsteady', color: 'red' },
  { name: 'Upset', description: 'disturbed or agitated', color: 'red' },
  { name: 'Vengeful', description: 'desire to harm someone', color: 'red' },
  { name: 'Worried', description: 'troubled about actual or potential problems', color: 'red' },
];

export default function SelectEmotionScreenTest() {
  const router = useRouter();
  const params = useLocalSearchParams<{ color?: string; search?: string }>();
  // Initialize selectedColor from route params if provided
  const initialColor = params.color && ['yellow', 'green', 'blue', 'red'].includes(params.color) 
    ? params.color as FeelingColor 
    : null;
  const [selectedColor, setSelectedColor] = useState<FeelingColor | null>(initialColor);
  const [searchText, setSearchText] = useState(params.search || '');
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [selectedFeeling, setSelectedFeeling] = useState<Feeling | null>(null);
  const [selectedEmotions, setSelectedEmotions] = useState<Feeling[]>([]);
  const [customEmotions, setCustomEmotions] = useState<Feeling[]>([]);
  const [popupInitialSelectionState, setPopupInitialSelectionState] = useState<boolean>(false);
  const { width } = useWindowDimensions();
  const isTransitioning = useRef(false);
  const isMounted = useRef(true);
  const [fontsLoaded] = useFonts({
    'Cause-Thin': require('@/assets/fonts/Cause/static/Cause-Thin.ttf'),
    'Cause-Bold': require('@/assets/fonts/Cause/static/Cause-Bold.ttf'),
    'Cause-ExtraLight': require('@/assets/fonts/Cause/static/Cause-ExtraLight.ttf'),
    'Cause-Regular': require('@/assets/fonts/Cause/static/Cause-Regular.ttf'),
  });

  // Button opacity animations - initialized with color from params if provided
  const yellowOpacity = useSharedValue(initialColor === 'yellow' ? 1 : 0);
  const greenOpacity = useSharedValue(initialColor === 'green' ? 1 : 0);
  const blueOpacity = useSharedValue(initialColor === 'blue' ? 1 : 0);
  const redOpacity = useSharedValue(initialColor === 'red' ? 1 : 0);
  const selectedOpacity = useSharedValue(0);
  
  // Search icon rotation
  const iconRotation = useSharedValue(0);
  
  // Search container border animation
  const searchBorderWidth = useSharedValue(0);
  // Search container background opacity animation
  const searchBackgroundOpacity = useSharedValue(1);
  
  // Simple, reliable fade animation
  const contentOpacity = useSharedValue(1);
  const transitionDuration = 200; // Quick transition
  
  // Continue button footer animation for keyboard
  const continueFooterTranslateY = useSharedValue(0);

  // Handle color change - simplified to prevent crashes, with toggle support
  const handleColorChange = (color: FeelingColor) => {
    // Don't allow changes during transition
    if (isTransitioning.current) return;
    
    // Toggle: if same color is clicked, deselect it (show all)
    const newColor: FeelingColor | null = color === selectedColor ? null : color;
    
    // Haptic feedback for button press
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    
    // Set transition flag immediately
    isTransitioning.current = true;
    
    // Cancel any ongoing animations for immediate response
    cancelAnimation(yellowOpacity);
    cancelAnimation(greenOpacity);
    cancelAnimation(blueOpacity);
    cancelAnimation(redOpacity);
    cancelAnimation(selectedOpacity);
    cancelAnimation(contentOpacity);
    
    // Update button animations IMMEDIATELY on UI thread
    yellowOpacity.value = withTiming(newColor === 'yellow' ? 1 : 0, {
      duration: 300,
      easing: Easing.out(Easing.cubic),
    });
    greenOpacity.value = withTiming(newColor === 'green' ? 1 : 0, {
      duration: 300,
      easing: Easing.out(Easing.cubic),
    });
    blueOpacity.value = withTiming(newColor === 'blue' ? 1 : 0, {
      duration: 300,
      easing: Easing.out(Easing.cubic),
    });
    redOpacity.value = withTiming(newColor === 'red' ? 1 : 0, {
      duration: 300,
      easing: Easing.out(Easing.cubic),
    });
    selectedOpacity.value = withTiming(0, {
      duration: 300,
      easing: Easing.out(Easing.cubic),
    });
    
    // Update state immediately
    setSelectedColor(newColor);
    
    // Simple fade - no nested callbacks to prevent crashes
    contentOpacity.value = 0;
    contentOpacity.value = withTiming(1, {
      duration: transitionDuration,
      easing: Easing.out(Easing.ease),
    });
    
    // Reset transition flag after animation completes
    setTimeout(() => {
      if (isMounted.current) {
        isTransitioning.current = false;
      }
    }, transitionDuration);
  };
  
  // Page transition animation effect - runs on mount
  useEffect(() => {
    isMounted.current = true;
    
    // Cancel any ongoing animations
    cancelAnimation(contentOpacity);
    
    // Reset value immediately
    contentOpacity.value = 0;
    
    // Start simple fade in animation for initial content
    contentOpacity.value = withTiming(1, {
      duration: 300,
      easing: Easing.out(Easing.ease),
    });
    
    // Cleanup: cancel animations on unmount
    return () => {
      isMounted.current = false;
      cancelAnimation(contentOpacity);
    };
  }, []);

  // Update button animations when initialColor changes (from route params)
  useEffect(() => {
    if (initialColor) {
      yellowOpacity.value = initialColor === 'yellow' ? 1 : 0;
      greenOpacity.value = initialColor === 'green' ? 1 : 0;
      blueOpacity.value = initialColor === 'blue' ? 1 : 0;
      redOpacity.value = initialColor === 'red' ? 1 : 0;
      selectedOpacity.value = 0;
    }
  }, [initialColor]);

  // Update search text when search parameter changes (e.g., when navigating back from add-emotion)
  useEffect(() => {
    if (params.search !== undefined) {
      setSearchText(params.search);
    }
  }, [params.search]);

  // Load selected emotions from AsyncStorage
  const loadSelectedEmotions = useCallback(async () => {
    try {
      const selectedEmotionsJson = await AsyncStorage.getItem('selectedEmotions');
      if (selectedEmotionsJson) {
        const parsed = JSON.parse(selectedEmotionsJson);
        setSelectedEmotions(parsed);
      } else {
        setSelectedEmotions([]);
      }
    } catch (error) {
      console.error('Error loading selected emotions:', error);
      setSelectedEmotions([]);
    }
  }, []);

  // Load custom emotions from AsyncStorage
  const loadCustomEmotions = useCallback(async () => {
    try {
      const customEmotionsJson = await AsyncStorage.getItem('customEmotions');
      if (customEmotionsJson) {
        const parsed = JSON.parse(customEmotionsJson);
        setCustomEmotions(parsed);
      } else {
        setCustomEmotions([]);
      }
    } catch (error) {
      console.error('Error loading custom emotions:', error);
      setCustomEmotions([]);
    }
  }, []);

  // Load selected emotions and custom emotions on mount
  useEffect(() => {
    loadSelectedEmotions();
    loadCustomEmotions();
  }, [loadSelectedEmotions, loadCustomEmotions]);

  // Reload selected emotions and custom emotions when screen comes into focus (e.g., when navigating back from selected-emotions or add-emotion)
  useFocusEffect(
    useCallback(() => {
      // When screen comes into focus, check AsyncStorage and clear if empty
      // This ensures emotions are unselected when returning from selected-emotions page
      const checkAndClearEmotions = async () => {
        try {
          const stored = await AsyncStorage.getItem('selectedEmotions');
          // If AsyncStorage is empty or null, clear the state
          if (!stored || stored === '[]' || stored === 'null') {
            setSelectedEmotions([]);
          } else {
            // If there's data, load it (for other navigation scenarios)
            const parsed = JSON.parse(stored);
            if (parsed && Array.isArray(parsed) && parsed.length > 0) {
              setSelectedEmotions(parsed);
            } else {
              setSelectedEmotions([]);
            }
          }
        } catch (error) {
          // On error, clear state
          setSelectedEmotions([]);
          console.error('Error loading selected emotions:', error);
        }
      };
      
      checkAndClearEmotions();
      loadCustomEmotions();
    }, [loadCustomEmotions])
  );

  // Keyboard listeners for continue footer animation
  useEffect(() => {
    const keyboardWillShowListener = Keyboard.addListener('keyboardWillShow', (e) => {
      continueFooterTranslateY.value = withTiming(e.endCoordinates.height, {
        duration: 250,
        easing: Easing.out(Easing.ease),
      });
    });
    
    const keyboardWillHideListener = Keyboard.addListener('keyboardWillHide', () => {
      continueFooterTranslateY.value = withTiming(0, {
        duration: 250,
        easing: Easing.out(Easing.ease),
      });
    });

    // Android uses different event names
    const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', (e) => {
      continueFooterTranslateY.value = withTiming(e.endCoordinates.height, {
        duration: 250,
        easing: Easing.out(Easing.ease),
      });
    });
    
    const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', () => {
      continueFooterTranslateY.value = withTiming(0, {
        duration: 250,
        easing: Easing.out(Easing.ease),
      });
    });

    return () => {
      keyboardWillShowListener.remove();
      keyboardWillHideListener.remove();
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);
  

  const handleSearchFocus = () => {
    setIsSearchActive(true);
    iconRotation.value = withTiming(45, {
      duration: 300,
      easing: Easing.out(Easing.cubic),
    });
    // Show white border when focused
    searchBorderWidth.value = withTiming(1, {
      duration: 300,
      easing: Easing.out(Easing.cubic),
    });
    // Fade out background color when focused
    searchBackgroundOpacity.value = withTiming(0, {
      duration: 300,
      easing: Easing.out(Easing.cubic),
    });
  };

  const handleSearchBlur = () => {
    setIsSearchActive(false);
    iconRotation.value = withTiming(0, {
      duration: 300,
      easing: Easing.out(Easing.cubic),
    });
    // Hide border when not focused
    searchBorderWidth.value = withTiming(0, {
      duration: 300,
      easing: Easing.out(Easing.cubic),
    });
    // Fade back in background color when not focused
    searchBackgroundOpacity.value = withTiming(1, {
      duration: 300,
      easing: Easing.out(Easing.cubic),
    });
  };

  const handleCloseSearch = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    // Clear selected emotions when closing search
    setSelectedEmotions([]);
    try {
      await AsyncStorage.removeItem('selectedEmotions');
    } catch (error) {
      console.error('Error clearing selected emotions:', error);
    }
    router.push('/orbs-page');
  };

  // Animated styles
  const yellowButtonAnimatedStyle = useAnimatedStyle(() => ({
    opacity: yellowOpacity.value,
  }));
  
  const greenButtonAnimatedStyle = useAnimatedStyle(() => ({
    opacity: greenOpacity.value,
  }));
  
  const blueButtonAnimatedStyle = useAnimatedStyle(() => ({
    opacity: blueOpacity.value,
  }));
  
  const redButtonAnimatedStyle = useAnimatedStyle(() => ({
    opacity: redOpacity.value,
  }));
  
  const selectedButtonAnimatedStyle = useAnimatedStyle(() => ({
    opacity: selectedOpacity.value,
  }));
  
  // Animated text color styles - interpolate between unselected color and black
  const yellowTextAnimatedStyle = useAnimatedStyle(() => {
    const color = interpolateColor(
      yellowOpacity.value,
      [0, 1],
      ['#FF6B6B', '#000000']
    );
    return { color };
  });
  
  const greenTextAnimatedStyle = useAnimatedStyle(() => {
    const color = interpolateColor(
      greenOpacity.value,
      [0, 1],
      ['#6C5CE7', '#000000']
    );
    return { color };
  });
  
  const blueTextAnimatedStyle = useAnimatedStyle(() => {
    const color = interpolateColor(
      blueOpacity.value,
      [0, 1],
      ['#9B59B6', '#000000']
    );
    return { color };
  });
  
  const redTextAnimatedStyle = useAnimatedStyle(() => {
    const color = interpolateColor(
      redOpacity.value,
      [0, 1],
      ['#FF8C42', '#000000']
    );
    return { color };
  });
  
  const selectedTextAnimatedStyle = useAnimatedStyle(() => {
    const color = interpolateColor(
      selectedOpacity.value,
      [0, 1],
      ['#FFFFFF', '#000000']
    );
    return { color };
  });

  const iconAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${iconRotation.value}deg` }],
  }));
  
  // Search container border and background animated style
  const searchBorderAnimatedStyle = useAnimatedStyle(() => {
    const backgroundColor = interpolateColor(
      searchBackgroundOpacity.value,
      [0, 1],
      ['rgba(26, 26, 26, 0)', '#1A1A1A'] // Fade from transparent to original dark background
    );
    const borderColor = interpolateColor(
      searchBorderWidth.value,
      [0, 1],
      ['transparent', '#FFFFFF'] // Fade from transparent to white
    );
    return {
      borderWidth: searchBorderWidth.value * 1, // 1px border when focused
      borderColor: borderColor,
      backgroundColor: backgroundColor,
    };
  });
  
  // Content animated style - simple fade
  const contentAnimatedStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
  }));
  
  // Continue footer animated style for keyboard
  const continueFooterAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: continueFooterTranslateY.value }],
  }));

  const getButtonAnimatedStyle = (color: FeelingColor) => {
    switch (color) {
      case 'yellow': return yellowButtonAnimatedStyle;
      case 'green': return greenButtonAnimatedStyle;
      case 'blue': return blueButtonAnimatedStyle;
      case 'red': return redButtonAnimatedStyle;
    }
  };
  
  const getTextAnimatedStyle = (color: FeelingColor) => {
    switch (color) {
      case 'yellow': return yellowTextAnimatedStyle;
      case 'green': return greenTextAnimatedStyle;
      case 'blue': return blueTextAnimatedStyle;
      case 'red': return redTextAnimatedStyle;
    }
  };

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

  const getColorDisplayName = (color: FeelingColor) => {
    switch (color) {
      case 'yellow':
        return 'Coral';
      case 'green':
        return 'Indigo';
      case 'blue':
        return 'Purple';
      case 'red':
        return 'Orange';
    }
  };

  const filteredFeelings = useMemo(() => {
    // Merge default feelings with custom emotions
    const allFeelings = [...feelingsData, ...customEmotions];
    
    if (!allFeelings || !Array.isArray(allFeelings)) return [];
    
    let filtered: Feeling[] = [];
    
    if (searchText.trim() !== '') {
      // If searching, search through ALL emotions (ignore color filter)
      filtered = allFeelings.filter(feeling => {
        if (!feeling) return false;
        const matchesSearch = 
          feeling.name.toLowerCase().includes(searchText.toLowerCase()) ||
          feeling.description.toLowerCase().includes(searchText.toLowerCase());
        return matchesSearch;
      });
    } else {
      // If not searching, respect color filter
      filtered = allFeelings.filter(feeling => {
        if (!feeling) return false;
        return selectedColor === null || feeling.color === selectedColor;
      });
    }
    
    // Sort: selected emotions first, then alphabetically by name
    filtered.sort((a, b) => {
      const aIsSelected = selectedEmotions.some(e => e.name === a.name && e.color === a.color);
      const bIsSelected = selectedEmotions.some(e => e.name === b.name && e.color === b.color);
      
      if (aIsSelected && !bIsSelected) return -1;
      if (!aIsSelected && bIsSelected) return 1;
      return a.name.localeCompare(b.name);
    });
    
    return filtered;
  }, [selectedColor, searchText, selectedEmotions, customEmotions]);

  // Simple feeling item (no individual animations - same as main pages)
  const FeelingItem = ({ feeling, index, colorInfo }: { feeling: Feeling, index: number, colorInfo: ReturnType<typeof getColorInfo> }) => {
    const isSelected = selectedEmotions.some(e => e.name === feeling.name && e.color === feeling.color);
    
    const handlePress = () => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      // Store the initial selection state when opening popup
      const isCurrentlySelected = selectedEmotions.some(e => e.name === feeling.name && e.color === feeling.color);
      setPopupInitialSelectionState(isCurrentlySelected);
      setSelectedFeeling(feeling);
    };

    return (
      <Pressable onPress={handlePress} style={styles.feelingItem}>
        <View style={[styles.iconContainer, isSelected && styles.iconContainerGreyed]}>
          <FeelingIcon gradientColors={colorInfo.gradient} index={index} />
        </View>
        <View style={styles.textContainer}>
          <Text style={[styles.feelingName, isSelected && styles.feelingNameGreyed]}>{feeling.name}</Text>
          <Text style={[styles.feelingDescription, isSelected && styles.feelingDescriptionGreyed]}>{feeling.description}</Text>
        </View>
      </Pressable>
    );
  };

  // Empty state component when no search results found
  const EmptyState = () => {
    if (searchText.trim() === '' || filteredFeelings.length > 0) return null;
    
    // Get all color gradients for multi-color circle
    const yellowColor = getColorInfo('yellow');
    const greenColor = getColorInfo('green');
    const blueColor = getColorInfo('blue');
    const redColor = getColorInfo('red');
    const gradientId = 'empty-state-gradient';
    
    return (
      <View style={styles.emptyStateContainer}>
        <View style={styles.emptyStateIconContainer}>
          <Svg width={120} height={120} viewBox="0 0 24 24">
            <Defs>
              <SvgLinearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                <Stop offset="0%" stopColor={yellowColor.gradient.start} stopOpacity="1" />
                <Stop offset="33%" stopColor={greenColor.gradient.start} stopOpacity="1" />
                <Stop offset="66%" stopColor={blueColor.gradient.start} stopOpacity="1" />
                <Stop offset="100%" stopColor={redColor.gradient.start} stopOpacity="1" />
              </SvgLinearGradient>
            </Defs>
            <Circle cx="12" cy="12" r="11" fill={`url(#${gradientId})`} />
          </Svg>
        </View>
        <Text style={styles.emptyStateMainText}>Umpf...</Text>
        <Text style={styles.emptyStateSubText}>
          We don't have that word. "Do you want to add "{searchText}" as an emotion? "
        </Text>
        <Pressable 
          style={styles.addEmotionButton}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            router.push(`/add-emotion?emotionName=${encodeURIComponent(searchText)}`);
          }}
        >
          <Text style={styles.addEmotionButtonText}>Add a new emotion</Text>
        </Pressable>
      </View>
    );
  };

  if (!fontsLoaded) {
    return null;
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerWrapper}>
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Animated.View style={[styles.searchInputContainer, searchBorderAnimatedStyle]}>
            <Pressable onPress={handleCloseSearch} style={styles.closeButton}>
              <Animated.View style={iconAnimatedStyle}>
                <CrossIcon size={20} color="#FFFFFF" />
              </Animated.View>
            </Pressable>
            <TextInput
              style={styles.searchInput}
              placeholder="Search feelings"
              placeholderTextColor="#666"
              value={searchText}
              onChangeText={setSearchText}
              onFocus={handleSearchFocus}
              onBlur={handleSearchBlur}
            />
          </Animated.View>
        </View>

        {/* Filter Buttons */}
        <View style={styles.filterContainer}>
          {(['yellow', 'green', 'blue', 'red'] as FeelingColor[]).map((color) => {
            const colorInfo = getColorInfo(color);
            const isSelected = selectedColor === color;
            
            return (
              <Pressable
                key={color}
                onPress={() => handleColorChange(color)}
                style={[
                  styles.filterButton,
                  !isSelected && { borderColor: colorInfo.border, borderWidth: 1 },
                ]}
                android_ripple={null}
                hitSlop={5}
              >
                <View style={styles.filterButtonInner}>
                  <Animated.View style={[styles.filterButtonGradientOverlay, getButtonAnimatedStyle(color)]}>
                    <LinearGradient
                      colors={[colorInfo.gradient.start, colorInfo.gradient.end]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.filterButtonGradient}
                    />
                  </Animated.View>
                  <Animated.Text style={[styles.filterButtonText, getTextAnimatedStyle(color)]}>
                    {getColorDisplayName(color)}
                  </Animated.Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        {/* Top Gradient Blur */}
        <LinearGradient
          colors={['#000000', 'rgba(0, 0, 0, 0.3)', 'rgba(0, 0, 0, 0.15)', 'rgba(0, 0, 0, 0.05)', 'rgba(0, 0, 0, 0)']}
          locations={[0, 0.2, 0.5, 0.8, 1]}
          style={styles.topGradient}
          pointerEvents="none"
        />
      </View>

      {/* Feelings List - Single container with smooth fade */}
      <Animated.View style={[styles.scrollContainer, contentAnimatedStyle]}>
        <FlatList
          key={`${selectedColor || 'all'}-${searchText}`}
          data={filteredFeelings}
          renderItem={({ item, index }) => {
            if (!item) return null;
            // When searching, use item's own color. Otherwise, use selectedColor or item's color if showing all
            const colorToUse = searchText.trim() !== '' ? item.color : (selectedColor || item.color);
            const colorInfo = getColorInfo(colorToUse);
            return (
              <FeelingItem 
                feeling={item}
                index={index}
                colorInfo={colorInfo}
              />
            );
          }}
          keyExtractor={(item, index) => `${item.name}-${item.color}-${index}`}
          ListEmptyComponent={<EmptyState />}
          contentContainerStyle={[
            styles.scrollContent,
            filteredFeelings.length === 0 && searchText.trim() !== '' && styles.emptyStateContent
          ]}
          showsVerticalScrollIndicator={false}
          removeClippedSubviews={false}
          maxToRenderPerBatch={10}
          updateCellsBatchingPeriod={50}
          initialNumToRender={10}
          windowSize={5}
        />
        
        {/* Bottom Gradient Blur - Footer gradient */}
        <LinearGradient
          colors={['rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0.05)', 'rgba(0, 0, 0, 0.15)', 'rgba(0, 0, 0, 0.3)', '#000000']}
          locations={[0, 0.2, 0.5, 0.8, 1]}
          style={styles.bottomGradient}
          pointerEvents="none"
        />
      </Animated.View>

      {/* Continue Button - appears when emotions are selected */}
      {selectedEmotions.length > 0 && (
        <Animated.View 
          style={[styles.continueButtonContainer, continueFooterAnimatedStyle]}
        >
          {/* Top Gradient Blur */}
          <LinearGradient
            colors={['rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0.05)', 'rgba(0, 0, 0, 0.15)', 'rgba(0, 0, 0, 0.3)', '#000000']}
            locations={[0, 0.2, 0.5, 0.8, 1]}
            style={styles.continueButtonGradient}
            pointerEvents="none"
          />
          <Pressable
            style={styles.continueButton}
            onPress={async () => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              // Save selected emotions to AsyncStorage
              try {
                await AsyncStorage.setItem('selectedEmotions', JSON.stringify(selectedEmotions));
                router.push('/selected-emotions');
              } catch (error) {
                console.error('Error saving selected emotions:', error);
              }
            }}
          >
            <Text style={styles.continueButtonText}>Continue</Text>
          </Pressable>
        </Animated.View>
      )}

      {/* Emotion Selection Modal */}
      <Modal
        visible={selectedFeeling !== null}
        transparent={true}
        animationType="fade"
        onRequestClose={() => {
          setSelectedFeeling(null);
          setPopupInitialSelectionState(false);
        }}
      >
        <Pressable 
          style={styles.modalOverlay}
          onPress={() => {
            setSelectedFeeling(null);
            setPopupInitialSelectionState(false);
          }}
        >
          <Pressable 
            style={styles.modalContent}
            onPress={(e) => e.stopPropagation()}
          >
            {selectedFeeling && (
              <>
                <View style={styles.modalIconContainer}>
                  <Svg width={80} height={80} viewBox="0 0 24 24">
                    <Defs>
                      <SvgLinearGradient id="modal-feeling-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <Stop offset="0%" stopColor={getColorInfo(selectedFeeling.color).gradient.start} stopOpacity="1" />
                        <Stop offset="100%" stopColor={getColorInfo(selectedFeeling.color).gradient.end} stopOpacity="1" />
                      </SvgLinearGradient>
                    </Defs>
                    <Circle cx="12" cy="12" r="11" fill="url(#modal-feeling-gradient)" />
                  </Svg>
                </View>
                <Text style={styles.modalYouFeelText}>You feel</Text>
                <Text style={[styles.modalEmotionText, { color: getColorInfo(selectedFeeling.color).text }]}>
                  {selectedFeeling.name}
                </Text>
                <Pressable
                  style={styles.selectEmotionButton}
                  onPress={async () => {
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                    if (selectedFeeling) {
                        const exists = selectedEmotions.some(e => e.name === selectedFeeling.name && e.color === selectedFeeling.color);
                      const updatedEmotions = (() => {
                        if (!exists) {
                          // Add to selected emotions list
                          return [...selectedEmotions, selectedFeeling];
                        } else {
                          // Remove from selected emotions list
                          return selectedEmotions.filter(e => !(e.name === selectedFeeling.name && e.color === selectedFeeling.color));
                        }
                      })();
                      
                      setSelectedEmotions(updatedEmotions);
                      
                      // Save to AsyncStorage immediately
                      try {
                        await AsyncStorage.setItem('selectedEmotions', JSON.stringify(updatedEmotions));
                        
                        // If adding emotion (not removing), save to history
                        if (!exists) {
                          const historyItem = {
                            id: `${selectedFeeling.name}-${selectedFeeling.color}-${Date.now()}`,
                            name: selectedFeeling.name,
                            description: selectedFeeling.description,
                            color: selectedFeeling.color,
                            timestamp: Date.now(),
                          };
                          
                          // Load existing history
                          const existingHistoryJson = await AsyncStorage.getItem('emotionHistory');
                          const existingHistory = existingHistoryJson ? JSON.parse(existingHistoryJson) : [];
                          
                          // Add new item to history
                          const updatedHistory = [historyItem, ...existingHistory];
                          
                          // Save updated history
                          await AsyncStorage.setItem('emotionHistory', JSON.stringify(updatedHistory));
                        }
                      } catch (error) {
                        console.error('Error saving selected emotions:', error);
                      }
                    }
                    setSelectedFeeling(null);
                    setPopupInitialSelectionState(false);
                    // Add navigation or action here if needed
                  }}
                >
                  <Text style={styles.selectEmotionButtonText}>
                    {popupInitialSelectionState
                      ? 'Unselect emotion'
                      : 'Select emotion'}
                  </Text>
                </Pressable>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
    position: 'relative',
  },
  headerWrapper: {
    position: 'relative',
    zIndex: 1,
  },
  searchContainer: {
    marginHorizontal: 20,
    marginTop: 10,
    marginBottom: 16,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A1A1A',
    borderRadius: 22,
    paddingLeft: 12,
  },
  closeButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    height: 44,
    paddingHorizontal: 12,
    color: '#FFFFFF',
    fontSize: 16,
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 16,
    gap: 12,
  },
  filterButton: {
    flex: 1,
    height: 36,
    borderRadius: 18,
    overflow: 'hidden',
  },
  filterButtonInner: {
    width: '100%',
    height: '100%',
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  filterButtonGradientOverlay: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 18,
  },
  filterButtonGradient: {
    flex: 1,
    width: '100%',
    height: '100%',
    borderRadius: 18,
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '600',
    position: 'relative',
    zIndex: 1,
  },
  topGradient: {
    position: 'absolute',
    bottom: -60,
    left: 0,
    right: 0,
    height: 60,
    zIndex: 100,
  },
  scrollContainer: {
    flex: 1,
    position: 'relative',
  },
  bottomGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
    zIndex: 10,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 100,
  },
  feelingItem: {
    flexDirection: 'row',
    marginBottom: 20,
    alignItems: 'center',
  },
  iconContainer: {
    width: 56,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  iconContainerGreyed: {
    opacity: 0.4,
  },
  textContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
  },
  feelingName: {
    color: '#FFFFFF',
    fontSize: 18,
    fontFamily: 'Cause-Bold',
    flex: 1,
    flexShrink: 1,
    marginRight: 20,
    minWidth: 0,
  },
  feelingNameGreyed: {
    color: '#666666',
    opacity: 0.6,
  },
  feelingDescription: {
    color: '#999',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'left',
    flexShrink: 0,
    width: 160,
    fontFamily: 'Cause-Regular',
  },
  feelingDescriptionGreyed: {
    color: '#666666',
    opacity: 0.6,
  },
  emptyStateContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyStateContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
    marginTop: -350,
  },
  emptyStateIconContainer: {
    width: 120,
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyStateMainText: {
    color: '#FFFFFF',
    fontSize: 32,
    fontFamily: 'Cause-Thin',
    marginBottom: 16,
    textAlign: 'center',
  },
  emptyStateSubText: {
    color: '#999',
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  addEmotionButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 24,
    minWidth: 200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addEmotionButtonText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#000000',
    borderRadius: 24,
    padding: 40,
    alignItems: 'center',
    width: '85%',
    maxWidth: 400,
  },
  modalIconContainer: {
    width: 80,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalYouFeelText: {
    color: '#FFFFFF',
    fontSize: 32,
    fontFamily: 'Cause-ExtraLight',
    marginBottom: 12,
    textAlign: 'center',
  },
  modalEmotionText: {
    fontSize: 32,
    fontFamily: 'Cause-Bold',
    marginBottom: 32,
    textAlign: 'center',
  },
  selectEmotionButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 24,
    minWidth: 200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectEmotionButtonText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '600',
  },
  continueButtonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 10,
    backgroundColor: '#000000',
    zIndex: 1000,
  },
  continueButtonGradient: {
    position: 'absolute',
    top: -60,
    left: 0,
    right: 0,
    height: 60,
    zIndex: 1,
  },
  continueButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueButtonText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '600',
  },
});
