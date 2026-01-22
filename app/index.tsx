import {
    Allura_400Regular,
} from '@expo-google-fonts/allura';
import {
    Caveat_400Regular,
    Caveat_700Bold,
} from '@expo-google-fonts/caveat';
import {
    DancingScript_400Regular,
    DancingScript_700Bold,
} from '@expo-google-fonts/dancing-script';
import {
    GreatVibes_400Regular,
} from '@expo-google-fonts/great-vibes';
import {
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
} from '@expo-google-fonts/inter';
import {
    Kalam_400Regular,
    Kalam_700Bold,
} from '@expo-google-fonts/kalam';
import {
    Lato_400Regular,
    Lato_700Bold,
} from '@expo-google-fonts/lato';
import {
    Merriweather_400Regular,
    Merriweather_700Bold,
} from '@expo-google-fonts/merriweather';
import {
    Montserrat_400Regular,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
} from '@expo-google-fonts/montserrat';
import {
    OpenSans_400Regular,
    OpenSans_600SemiBold,
    OpenSans_700Bold,
} from '@expo-google-fonts/open-sans';
import {
    Pacifico_400Regular,
} from '@expo-google-fonts/pacifico';
import {
    PlayfairDisplay_400Regular,
    PlayfairDisplay_700Bold,
} from '@expo-google-fonts/playfair-display';
import {
    Raleway_400Regular,
    Raleway_600SemiBold,
    Raleway_700Bold,
} from '@expo-google-fonts/raleway';
import {
    Roboto_400Regular,
    Roboto_500Medium,
    Roboto_700Bold,
} from '@expo-google-fonts/roboto';
import {
    Satisfy_400Regular,
} from '@expo-google-fonts/satisfy';
import { Ionicons } from '@expo/vector-icons';
import { useFonts } from 'expo-font';
import React, { useEffect, useRef, useState } from 'react';
import {
    Animated,
    Modal,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

export default function JournalApp() {
    const [text, setText] = useState('');  
    const [settings, setSettings] = useState({
        backgroundColor: '#fffaf0', //Warm Paper color
        textColor: '#333', // Default text color
        fontSize: 18,
        lineheight: 28,
        fontFamily: 'System',
    });
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [journalEntries, setJournalEntries] = useState<Record<string, string>>({});
    const isLoadingRef = useRef(false);
    const [isFocused, setIsFocused] = useState(false);
    const [glowColor, setGlowColor] = useState('#ff6b6b');
    const [glowOpacity] = useState(new Animated.Value(0));
    const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const [showSettings, setShowSettings] = useState(false);
    const [slideAnim] = useState(new Animated.Value(0));
    const [expandedSections, setExpandedSections] = useState({
        fontSize: true,
        fontFamily: false,
        lineHeight: false,
        backgroundColor: false,
        textColor: false,
    });

    const toggleSection = (section: keyof typeof expandedSections) => {
        setExpandedSections(prev => ({
            ...prev,
            [section]: !prev[section],
        }));
    };

    // Calculate word count
    const getWordCount = () => {
        const trimmedText = text.trim();
        if (trimmedText === '') return 0;
        return trimmedText.split(/\s+/).filter(word => word.length > 0).length;
    };

    // Generate random color for glow effect
    const getRandomColor = () => {
        const colors = [
            '#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24', '#f0932b',
            '#eb4d4b', '#6c5ce7', '#a29bfe', '#fd79a8', '#fdcb6e',
            '#00b894', '#00cec9', '#0984e3', '#74b9ff', '#55efc4',
            '#81ecec', '#fab1a0', '#ff7675', '#ffeaa7', '#dfe6e9',
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    };

    // Trigger glow effect when typing
    const triggerGlow = () => {
        // Generate new random color
        const newColor = getRandomColor();
        setGlowColor(newColor);

        // Animate glow opacity
        Animated.sequence([
            Animated.timing(glowOpacity, {
                toValue: 1,
                duration: 200,
                useNativeDriver: true,
            }),
            Animated.timing(glowOpacity, {
                toValue: 0.3,
                duration: 300,
                useNativeDriver: true,
            }),
        ]).start();

        // Clear existing timeout
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }

        // Hide glow after typing stops
        typingTimeoutRef.current = setTimeout(() => {
            Animated.timing(glowOpacity, {
                toValue: 0,
                duration: 500,
                useNativeDriver: true,
            }).start();
        }, 1000);
    };

    // Date navigation functions
    const formatDateKey = (date: Date) => {
        return date.toISOString().split('T')[0]; // YYYY-MM-DD format
    };

    const getDateStatus = (date: Date) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const compareDate = new Date(date);
        compareDate.setHours(0, 0, 0, 0);
        
        if (compareDate < today) return 'past';
        if (compareDate > today) return 'future';
        return 'today';
    };

    const changeDate = (direction: 'prev' | 'next') => {
        // Save current text to journal entries
        const currentKey = formatDateKey(selectedDate);
        setJournalEntries(prev => ({
            ...prev,
            [currentKey]: text,
        }));

        // Navigate to new date
        const newDate = new Date(selectedDate);
        if (direction === 'prev') {
            newDate.setDate(newDate.getDate() - 1);
        } else {
            newDate.setDate(newDate.getDate() + 1);
        }
        setSelectedDate(newDate);
    };

    // Load text when date changes
    useEffect(() => {
        isLoadingRef.current = true;
        const dateKey = formatDateKey(selectedDate);
        const savedText = journalEntries[dateKey] || '';
        setText(savedText);
        setTimeout(() => {
            isLoadingRef.current = false;
        }, 100);
    }, [selectedDate]);

    // Save text when it changes (debounced)
    useEffect(() => {
        if (isLoadingRef.current) return; // Don't save while loading
        
        const dateKey = formatDateKey(selectedDate);
        const timeoutId = setTimeout(() => {
            setJournalEntries(prev => ({
                ...prev,
                [dateKey]: text,
            }));
        }, 500); // Debounce saves

        return () => clearTimeout(timeoutId);
    }, [text]);

    // Cleanup typing timeout on unmount
    useEffect(() => {
        return () => {
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
            }
        };
    }, []);

    // Load Google Fonts
    const [fontsLoaded] = useFonts({
        Inter_400Regular,
        Inter_500Medium,
        Inter_600SemiBold,
        Inter_700Bold,
        Roboto_400Regular,
        Roboto_500Medium,
        Roboto_700Bold,
        OpenSans_400Regular,
        OpenSans_600SemiBold,
        OpenSans_700Bold,
        Lato_400Regular,
        Lato_700Bold,
        PlayfairDisplay_400Regular,
        PlayfairDisplay_700Bold,
        Merriweather_400Regular,
        Merriweather_700Bold,
        Raleway_400Regular,
        Raleway_600SemiBold,
        Raleway_700Bold,
        Montserrat_400Regular,
        Montserrat_600SemiBold,
        Montserrat_700Bold,
        DancingScript_400Regular,
        DancingScript_700Bold,
        Pacifico_400Regular,
        GreatVibes_400Regular,
        Satisfy_400Regular,
        Kalam_400Regular,
        Kalam_700Bold,
        Caveat_400Regular,
        Caveat_700Bold,
        Allura_400Regular,
    });

    // Font options with their display names and font family names
    const fontOptions = [
        { name: 'System', value: 'System' },
        { name: 'Inter', value: 'Inter_400Regular' },
        { name: 'Roboto', value: 'Roboto_400Regular' },
        { name: 'Open Sans', value: 'OpenSans_400Regular' },
        { name: 'Lato', value: 'Lato_400Regular' },
        { name: 'Playfair Display', value: 'PlayfairDisplay_400Regular' },
        { name: 'Merriweather', value: 'Merriweather_400Regular' },
        { name: 'Raleway', value: 'Raleway_400Regular' },
        { name: 'Montserrat', value: 'Montserrat_400Regular' },
        { name: 'Dancing Script', value: 'DancingScript_400Regular' },
        { name: 'Pacifico', value: 'Pacifico_400Regular' },
        { name: 'Great Vibes', value: 'GreatVibes_400Regular' },
        { name: 'Satisfy', value: 'Satisfy_400Regular' },
        { name: 'Kalam', value: 'Kalam_400Regular' },
        { name: 'Caveat', value: 'Caveat_400Regular' },
        { name: 'Allura', value: 'Allura_400Regular' },
    ];

    // Animate settings panel
    useEffect(() => {
        Animated.timing(slideAnim, {
            toValue: showSettings ? 1 : 0,
            duration: 300,
            useNativeDriver: true,
        }).start();
    }, [showSettings]);

    const translateX = slideAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [-400, 0],
    });

    const updateSetting = (key: string, value: any) => {
        setSettings(prev => ({ ...prev, [key]: value }));
    };

    // Predefined background color options
    const colorOptions = [
        '#fffaf0', // Warm Paper
        '#ffffff', // White
        '#f5f5dc', // Beige
        '#ffe4e1', // Misty Rose
        '#e6e6fa', // Lavender
        '#f0f8ff', // Alice Blue
        '#fffacd', // Lemon Chiffon
        '#e0f0e0', // Light Green
    ];

    // Predefined text color options
    const textColorOptions = [
        '#333333', // Dark Gray
        '#000000', // Black
        '#1a1a1a', // Almost Black
        '#4a4a4a', // Medium Gray
        '#2c3e50', // Dark Blue Gray
        '#34495e', // Dark Slate
        '#5d4e37', // Brown
        '#8b4513', // Saddle Brown
    ];

    const now = new Date();
    const dateSetting = selectedDate.toLocaleDateString(undefined, {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
    const timeString = now.toLocaleTimeString(undefined, {
        hour: '2-digit',
        minute: '2-digit',
    });
    const dateStatus = getDateStatus(selectedDate);

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: settings.backgroundColor }]}>
            <ScrollView contentContainerStyle={styles.scrollContent}>

                {/* Header Section */}
                <View style={styles.header}>
                    <TouchableOpacity
                        style={styles.settingsButton}
                        onPress={() => setShowSettings(!showSettings)}
                        activeOpacity={0.7}
                    >
                        <Ionicons 
                            name={showSettings ? "close" : "menu"} 
                            size={24} 
                            color="#333" 
                        />
                    </TouchableOpacity>
                    <View style={styles.headerTextContainer}>
                        <View style={styles.dateContainer}>
                            <TouchableOpacity
                                style={styles.dateArrow}
                                onPress={() => changeDate('prev')}
                                activeOpacity={0.7}
                            >
                                <Ionicons name="chevron-back" size={20} color="#666" />
                            </TouchableOpacity>
                            <Text style={[
                                styles.dateText, 
                                { 
                                    fontFamily: settings.fontFamily === 'System' ? undefined : settings.fontFamily,
                                    fontSize: settings.fontSize * 0.78, // Slightly smaller than main text
                                }
                            ]}>{dateSetting}</Text>
                            <TouchableOpacity
                                style={styles.dateArrow}
                                onPress={() => changeDate('next')}
                                activeOpacity={0.7}
                            >
                                <Ionicons name="chevron-forward" size={20} color="#666" />
                            </TouchableOpacity>
                        </View>
                        <Text style={[
                            styles.timeText, 
                            { 
                                fontFamily: settings.fontFamily === 'System' ? undefined : settings.fontFamily,
                                fontSize: settings.fontSize * 0.67, // Smaller than date text
                            }
                        ]}>{timeString}</Text>
                    </View>
                </View>

                {/* Text Input Section */}
                <View style={styles.textInputContainer}>
                    {dateStatus === 'past' && (
                        <View style={styles.dateStatusBanner}>
                            <Ionicons name="time-outline" size={16} color="#d97706" />
                            <Text style={styles.dateStatusText}>
                                This is a previous date entry
                            </Text>
                        </View>
                    )}
                    {dateStatus === 'future' && (
                        <View style={[styles.dateStatusBanner, styles.futureDateBanner]}>
                            <Ionicons name="calendar-outline" size={16} color="#059669" />
                            <Text style={[styles.dateStatusText, styles.futureDateText]}>
                                What needs to be done on this day?
                            </Text>
                        </View>
                    )}
                    <TextInput
                        multiline
                        autoFocus={dateStatus === 'today'} // Only auto-focus on today
                        placeholder={
                            dateStatus === 'past' 
                                ? "Record what happened on this day..."
                                : dateStatus === 'future'
                                ? "What needs to be done on this day?"
                                : "Start writing your thoughts"
                        }
                        style={{
                            fontSize: settings.fontSize,
                            lineHeight: settings.lineheight,
                            fontFamily: settings.fontFamily,
                            color: settings.textColor,
                            minHeight: 400,
                            borderWidth: 0,
                            borderBottomWidth: 0,
                            borderTopWidth: 0,
                            borderLeftWidth: 0,
                            borderRightWidth: 0,
                            borderColor: 'transparent',
                            paddingBottom: 0,
                            outlineWidth: 0,
                            outlineColor: 'transparent',
                        }}
                        value={text}
                        onChangeText={(newText) => {
                            setText(newText);
                            if (newText.length > text.length) {
                                triggerGlow();
                            }
                        }}
                        onFocus={() => setIsFocused(true)}
                        onBlur={() => setIsFocused(false)}
                    />
                    <View style={styles.underlineContainer}>
                        <View 
                            style={[
                                styles.textInputUnderline,
                                {
                                    backgroundColor: text.length > 0 || isFocused 
                                        ? settings.textColor 
                                        : '#e0e0e0',
                                }
                            ]} 
                        />
                        <Animated.View
                            style={[
                                styles.glowUnderline,
                                {
                                    backgroundColor: glowColor,
                                    opacity: glowOpacity,
                                }
                            ]}
                        />
                    </View>
                    <View style={styles.wordCountContainer}>
                        <Text style={styles.wordCountText}>
                            {getWordCount()} {getWordCount() === 1 ? 'word' : 'words'}
                        </Text>
                    </View>
                </View>
            </ScrollView>

            {/* Settings Panel */}
            <Modal
                visible={showSettings}
                transparent={true}
                animationType="none"
                onRequestClose={() => setShowSettings(false)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setShowSettings(false)}
                >
                    <Animated.View
                        style={[
                            styles.settingsPanel,
                            {
                                transform: [{ translateX }],
                            },
                        ]}
                    >
                        <TouchableOpacity
                            activeOpacity={1}
                            onPress={(e) => e.stopPropagation()}
                            style={{ flex: 1 }}
                        >
                            <ScrollView 
                                style={styles.settingsContent}
                                contentContainerStyle={styles.settingsContentContainer}
                            >
                                <Text style={styles.settingsTitle}>Settings</Text>

                                {/* Font Size Slider */}
                                <View style={styles.dropdownContainer}>
                                    <TouchableOpacity
                                        style={styles.dropdownHeader}
                                        onPress={() => toggleSection('fontSize')}
                                    >
                                        <Text style={styles.dropdownTitle}>
                                            Font Size: {settings.fontSize}
                                        </Text>
                                        <Ionicons
                                            name={expandedSections.fontSize ? "chevron-up" : "chevron-down"}
                                            size={20}
                                            color="#666"
                                        />
                                    </TouchableOpacity>
                                    {expandedSections.fontSize && (
                                        <View style={styles.dropdownContent}>
                                            <View style={styles.sliderContainer}>
                                        <View style={styles.sliderTrack}>
                                            <View
                                                style={[
                                                    styles.sliderThumb,
                                                    {
                                                        left: `${((settings.fontSize - 12) / (32 - 12)) * 100}%`,
                                                    },
                                                ]}
                                            />
                                        </View>
                                        <View style={styles.sliderLabels}>
                                            <Text style={styles.sliderLabel}>12</Text>
                                            <Text style={styles.sliderLabel}>32</Text>
                                        </View>
                                        <View style={styles.sliderButtons}>
                                            <TouchableOpacity
                                                style={styles.sliderButton}
                                                onPress={() => {
                                                    if (settings.fontSize > 12) {
                                                        updateSetting('fontSize', settings.fontSize - 1);
                                                    }
                                                }}
                                            >
                                                <Text style={styles.sliderButtonText}>-</Text>
                                            </TouchableOpacity>
                                            <TouchableOpacity
                                                style={[styles.sliderButton, { marginLeft: 16 }]}
                                                onPress={() => {
                                                    if (settings.fontSize < 32) {
                                                        updateSetting('fontSize', settings.fontSize + 1);
                                                    }
                                                }}
                                            >
                                                <Text style={styles.sliderButtonText}>+</Text>
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                        </View>
                                    )}
                                </View>

                                {/* Font Family Picker */}
                                <View style={styles.dropdownContainer}>
                                    <TouchableOpacity
                                        style={styles.dropdownHeader}
                                        onPress={() => toggleSection('fontFamily')}
                                    >
                                        <Text style={styles.dropdownTitle}>Font Family</Text>
                                        <Ionicons
                                            name={expandedSections.fontFamily ? "chevron-up" : "chevron-down"}
                                            size={20}
                                            color="#666"
                                        />
                                    </TouchableOpacity>
                                    {expandedSections.fontFamily && (
                                        <View style={styles.dropdownContent}>
                                            {/* Font Slider */}
                                            <View style={styles.sliderContainer}>
                                                <Text style={styles.fontPreviewLabel}>
                                                    Current: <Text style={[styles.fontPreviewName, { fontFamily: settings.fontFamily === 'System' ? undefined : settings.fontFamily }]}>{fontOptions.find(f => f.value === settings.fontFamily)?.name || 'System'}</Text>
                                                </Text>
                                                <View style={styles.sliderTrack}>
                                                    <View
                                                        style={[
                                                            styles.sliderThumb,
                                                            {
                                                                left: `${((fontOptions.findIndex(f => f.value === settings.fontFamily) || 0) / (fontOptions.length - 1)) * 100}%`,
                                                            },
                                                        ]}
                                                    />
                                                </View>
                                                <View style={styles.sliderLabels}>
                                                    <Text style={styles.sliderLabel}>{fontOptions[0].name}</Text>
                                                    <Text style={styles.sliderLabel}>{fontOptions[fontOptions.length - 1].name}</Text>
                                                </View>
                                                <View style={styles.sliderButtons}>
                                                    <TouchableOpacity
                                                        style={styles.sliderButton}
                                                        onPress={() => {
                                                            const currentIndex = fontOptions.findIndex(f => f.value === settings.fontFamily);
                                                            if (currentIndex > 0) {
                                                                updateSetting('fontFamily', fontOptions[currentIndex - 1].value);
                                                            }
                                                        }}
                                                    >
                                                        <Text style={styles.sliderButtonText}>-</Text>
                                                    </TouchableOpacity>
                                                    <TouchableOpacity
                                                        style={[styles.sliderButton, { marginLeft: 16 }]}
                                                        onPress={() => {
                                                            const currentIndex = fontOptions.findIndex(f => f.value === settings.fontFamily);
                                                            if (currentIndex < fontOptions.length - 1) {
                                                                updateSetting('fontFamily', fontOptions[currentIndex + 1].value);
                                                            }
                                                        }}
                                                    >
                                                        <Text style={styles.sliderButtonText}>+</Text>
                                                    </TouchableOpacity>
                                                </View>
                                            </View>
                                            
                                            {/* Font Buttons */}
                                            <ScrollView 
                                                horizontal 
                                                showsHorizontalScrollIndicator={false}
                                                style={styles.fontScrollView}
                                            >
                                                {fontOptions.map((font) => (
                                                    <TouchableOpacity
                                                        key={font.value}
                                                        style={[
                                                            styles.fontOption,
                                                            {
                                                                backgroundColor: settings.fontFamily === font.value ? '#333' : '#f0f0f0',
                                                            },
                                                        ]}
                                                        onPress={() => updateSetting('fontFamily', font.value)}
                                                    >
                                                        <Text
                                                            style={[
                                                                styles.fontOptionText,
                                                                {
                                                                    color: settings.fontFamily === font.value ? '#fff' : '#333',
                                                                    fontFamily: font.value === 'System' ? undefined : font.value,
                                                                },
                                                            ]}
                                                        >
                                                            {font.name}
                                                        </Text>
                                                    </TouchableOpacity>
                                                ))}
                                            </ScrollView>
                                        </View>
                                    )}
                                </View>

                                {/* Line Height Slider */}
                                <View style={styles.dropdownContainer}>
                                    <TouchableOpacity
                                        style={styles.dropdownHeader}
                                        onPress={() => toggleSection('lineHeight')}
                                    >
                                        <Text style={styles.dropdownTitle}>
                                            Line Height: {settings.lineheight}
                                        </Text>
                                        <Ionicons
                                            name={expandedSections.lineHeight ? "chevron-up" : "chevron-down"}
                                            size={20}
                                            color="#666"
                                        />
                                    </TouchableOpacity>
                                    {expandedSections.lineHeight && (
                                        <View style={styles.dropdownContent}>
                                            <View style={styles.sliderContainer}>
                                        <View style={styles.sliderTrack}>
                                            <View
                                                style={[
                                                    styles.sliderThumb,
                                                    {
                                                        left: `${((settings.lineheight - 16) / (48 - 16)) * 100}%`,
                                                    },
                                                ]}
                                            />
                                        </View>
                                        <View style={styles.sliderLabels}>
                                            <Text style={styles.sliderLabel}>16</Text>
                                            <Text style={styles.sliderLabel}>48</Text>
                                        </View>
                                        <View style={styles.sliderButtons}>
                                            <TouchableOpacity
                                                style={styles.sliderButton}
                                                onPress={() => {
                                                    if (settings.lineheight > 16) {
                                                        updateSetting('lineheight', settings.lineheight - 2);
                                                    }
                                                }}
                                            >
                                                <Text style={styles.sliderButtonText}>-</Text>
                                            </TouchableOpacity>
                                            <TouchableOpacity
                                                style={[styles.sliderButton, { marginLeft: 16 }]}
                                                onPress={() => {
                                                    if (settings.lineheight < 48) {
                                                        updateSetting('lineheight', settings.lineheight + 2);
                                                    }
                                                }}
                                            >
                                                <Text style={styles.sliderButtonText}>+</Text>
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                        </View>
                                    )}
                                </View>

                                {/* Background Color Picker */}
                                <View style={styles.dropdownContainer}>
                                    <TouchableOpacity
                                        style={styles.dropdownHeader}
                                        onPress={() => toggleSection('backgroundColor')}
                                    >
                                        <Text style={styles.dropdownTitle}>Background Color</Text>
                                        <Ionicons
                                            name={expandedSections.backgroundColor ? "chevron-up" : "chevron-down"}
                                            size={20}
                                            color="#666"
                                        />
                                    </TouchableOpacity>
                                    {expandedSections.backgroundColor && (
                                        <View style={styles.dropdownContent}>
                                            <View style={styles.colorGrid}>
                                        {colorOptions.map((color) => (
                                            <TouchableOpacity
                                                key={color}
                                                style={[
                                                    styles.colorOption,
                                                    {
                                                        backgroundColor: color,
                                                        borderWidth: settings.backgroundColor === color ? 3 : 1,
                                                        borderColor: settings.backgroundColor === color ? '#333' : '#ddd',
                                                    },
                                                ]}
                                                onPress={() => updateSetting('backgroundColor', color)}
                                            />
                                        ))}
                                    </View>
                                    <View style={styles.customColorContainer}>
                                        <Text style={styles.customColorLabel}>Custom Color (Hex):</Text>
                                        <TextInput
                                            style={styles.colorInput}
                                            value={settings.backgroundColor}
                                            onChangeText={(value) => {
                                                if (/^#[0-9A-Fa-f]{0,6}$/.test(value)) {
                                                    updateSetting('backgroundColor', value);
                                                }
                                            }}
                                            placeholder="#fffaf0"
                                            maxLength={7}
                                        />
                                            </View>
                                        </View>
                                    )}
                                </View>

                                {/* Text Color Picker */}
                                <View style={styles.dropdownContainer}>
                                    <TouchableOpacity
                                        style={styles.dropdownHeader}
                                        onPress={() => toggleSection('textColor')}
                                    >
                                        <Text style={styles.dropdownTitle}>Text Color</Text>
                                        <Ionicons
                                            name={expandedSections.textColor ? "chevron-up" : "chevron-down"}
                                            size={20}
                                            color="#666"
                                        />
                                    </TouchableOpacity>
                                    {expandedSections.textColor && (
                                        <View style={styles.dropdownContent}>
                                            <View style={styles.colorGrid}>
                                        {textColorOptions.map((color) => (
                                            <TouchableOpacity
                                                key={color}
                                                style={[
                                                    styles.colorOption,
                                                    {
                                                        backgroundColor: color,
                                                        borderWidth: settings.textColor === color ? 3 : 1,
                                                        borderColor: settings.textColor === color ? '#333' : '#ddd',
                                                    },
                                                ]}
                                                onPress={() => updateSetting('textColor', color)}
                                            />
                                        ))}
                                    </View>
                                    <View style={styles.customColorContainer}>
                                        <Text style={styles.customColorLabel}>Custom Color (Hex):</Text>
                                        <TextInput
                                            style={styles.colorInput}
                                            value={settings.textColor}
                                            onChangeText={(value) => {
                                                if (/^#[0-9A-Fa-f]{0,6}$/.test(value)) {
                                                    updateSetting('textColor', value);
                                                }
                                            }}
                                            placeholder="#333333"
                                            maxLength={7}
                                        />
                                            </View>
                                        </View>
                                    )}
                                </View>
                            </ScrollView>
                        </TouchableOpacity>
                    </Animated.View>
                </TouchableOpacity>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    scrollContent: { 
        padding: 40, 
        width: '100%' 
    },
    header: { 
        marginBottom: 20, 
        borderBottomWidth: 1, 
        borderBottomColor: '#ccc', 
        paddingBottom: 10,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    headerTextContainer: {
        flex: 1,
        alignItems: 'center',
    },
    dateContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    dateArrow: {
        padding: 4,
    },
    dateText: { 
        fontSize: 14, 
        fontWeight: '600', 
        color: '#666',
        textAlign: 'center',
        fontStyle: 'italic',
    },
    timeText: { 
        fontSize: 12, 
        color: '#999',
        textAlign: 'center',
        fontStyle: 'italic',
    },
    
    // Text Input Container
    textInputContainer: {
        position: 'relative',
    },
    underlineContainer: {
        position: 'relative',
        marginTop: 8,
    },
    textInputUnderline: {
        height: 2,
        width: '100%',
        borderRadius: 1,
        position: 'relative',
        zIndex: 2,
    },
    glowUnderline: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 4,
        borderRadius: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: 8,
        elevation: 8,
    },
    dateStatusBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        marginBottom: 12,
        borderRadius: 8,
        backgroundColor: '#fef3c7',
        borderLeftWidth: 4,
        borderLeftColor: '#d97706',
    },
    futureDateBanner: {
        backgroundColor: '#d1fae5',
        borderLeftColor: '#059669',
    },
    dateStatusText: {
        fontSize: 14,
        color: '#92400e',
        fontWeight: '500',
    },
    futureDateText: {
        color: '#065f46',
    },
    wordCountContainer: {
        position: 'absolute',
        bottom: 10,
        right: 10,
    },
    wordCountText: {
        fontSize: 12,
        color: '#999',
        fontStyle: 'italic',
    },
    
    // Settings Button
    settingsButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'transparent',
        justifyContent: 'center',
        alignItems: 'center',
    },
    
    // Modal & Settings Panel
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-start',
    },
    settingsPanel: {
        backgroundColor: '#fff',
        borderTopRightRadius: 20,
        borderBottomRightRadius: 20,
        paddingBottom: 40,
        height: '100%',
        width: 400,
        maxWidth: '85%',
    },
    settingsContent: {
        flex: 1,
    },
    settingsContentContainer: {
        padding: 20,
    },
    settingsTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 24,
        color: '#333',
    },
    settingRow: {
        marginBottom: 32,
    },
    settingLabel: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 12,
        color: '#333',
    },
    
    // Dropdown Styles
    dropdownContainer: {
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#e0e0e0',
        borderRadius: 8,
        backgroundColor: '#fafafa',
        overflow: 'hidden',
    },
    dropdownHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        backgroundColor: '#fff',
    },
    dropdownTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
    },
    dropdownContent: {
        padding: 16,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#e0e0e0',
    },
    
    // Slider Styles
    sliderContainer: {
        marginTop: 8,
    },
    sliderTrack: {
        height: 4,
        backgroundColor: '#e0e0e0',
        borderRadius: 2,
        position: 'relative',
        marginBottom: 8,
    },
    sliderThumb: {
        position: 'absolute',
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: '#333',
        top: -8,
        marginLeft: -10,
    },
    sliderLabels: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    sliderLabel: {
        fontSize: 12,
        color: '#666',
    },
    sliderButtons: {
        flexDirection: 'row',
        justifyContent: 'center',
    },
    sliderButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#f0f0f0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    sliderButtonText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
    },
    
    // Color Picker Styles
    colorGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: 16,
    },
    colorOption: {
        width: 50,
        height: 50,
        borderRadius: 25,
        borderWidth: 1,
        marginRight: 12,
        marginBottom: 12,
    },
    customColorContainer: {
        marginTop: 12,
    },
    customColorLabel: {
        fontSize: 14,
        color: '#666',
        marginBottom: 8,
    },
    colorInput: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        backgroundColor: '#f9f9f9',
    },
    
    // Font Picker Styles
    fontPreviewLabel: {
        fontSize: 14,
        color: '#666',
        marginBottom: 12,
        textAlign: 'center',
    },
    fontPreviewName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
    },
    fontScrollView: {
        marginTop: 16,
    },
    fontOption: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        marginRight: 8,
        borderWidth: 1,
        borderColor: '#ddd',
    },
    fontOptionText: {
        fontSize: 14,
        fontWeight: '500',
    },
});
