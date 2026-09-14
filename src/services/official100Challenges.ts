import type { ChallengeCategory, ContentType, DifficultyLevel } from '../types';

export interface OfficialChallengeDef {
  num: number;
  pillar: string;
  title: string;
  constraint: string;
  category: ChallengeCategory;
  contentFormat: ContentType;
  difficulty: DifficultyLevel;
  region: 'india' | 'global';
  tags: string[];
}

export const OFFICIAL_100_CHALLENGES: OfficialChallengeDef[] = [
  // ============================================================
  // INDIA-FOCUSED CHALLENGES — 70
  // ============================================================
  {
    num: 1,
    pillar: 'VLOGGER',
    title: '60-Second Street Story',
    constraint: 'Create a 30–60 second vertical vlog about one interesting thing you notice in your local area. Include 3 different shots and one spoken observation.',
    category: 'video',
    contentFormat: 'reel',
    difficulty: 'medium',
    region: 'india',
    tags: ['#StreetStory', '#VlogIndia', '#SocialOP']
  },
  {
    num: 2,
    pillar: 'VLOGGER',
    title: 'My ₹100 Day',
    constraint: 'Create a short vlog showing how you spend exactly ₹100 (or less) on one mini experience, with receipts/visual proof where practical.',
    category: 'video',
    contentFormat: 'reel',
    difficulty: 'easy',
    region: 'india',
    tags: ['#100Rupees', '#MiniVlog', '#BudgetExperience']
  },
  {
    num: 3,
    pillar: 'VLOGGER',
    title: 'Morning in My City',
    constraint: 'Create a 30–60 second morning vlog using at least 5 clips captured before noon and one local sound.',
    category: 'video',
    contentFormat: 'reel',
    difficulty: 'medium',
    region: 'india',
    tags: ['#MorningInMyCity', '#CityVlog', '#DawnRoutine']
  },
  {
    num: 4,
    pillar: 'VLOGGER',
    title: 'One Place, Three Moments',
    constraint: 'Visit one public place and create a short video showing arrival, the most interesting moment, and your final reaction.',
    category: 'video',
    contentFormat: 'video',
    difficulty: 'medium',
    region: 'india',
    tags: ['#ThreeMoments', '#PublicPlace', '#MiniStory']
  },
  {
    num: 5,
    pillar: 'VLOGGER',
    title: 'Local Hidden Spot',
    constraint: 'Show a lesser-known but safe public place in your area in under 45 seconds. Give viewers one reason to visit.',
    category: 'video',
    contentFormat: 'reel',
    difficulty: 'easy',
    region: 'india',
    tags: ['#HiddenSpot', '#LocalGem', '#CitySecrets']
  },
  {
    num: 6,
    pillar: 'PHOTOGRAPHER',
    title: 'Indian Color Hunt',
    constraint: 'Take 5 original photos featuring five different strong colors commonly seen around you. Post them as a carousel or montage.',
    category: 'photo',
    contentFormat: 'post',
    difficulty: 'medium',
    region: 'india',
    tags: ['#ColorHunt', '#IndianColors', '#VisualPalette']
  },
  {
    num: 7,
    pillar: 'PHOTOGRAPHER',
    title: 'One Street, Five Frames',
    constraint: 'Photograph the same street/location from five different compositions. Publish the five frames together.',
    category: 'photo',
    contentFormat: 'post',
    difficulty: 'medium',
    region: 'india',
    tags: ['#FiveFrames', '#StreetPhoto', '#CompositionShift']
  },
  {
    num: 8,
    pillar: 'PHOTOGRAPHER',
    title: 'Golden Hour India',
    constraint: 'Capture one original golden-hour scene and post it with a caption describing exactly where the light changed the image.',
    category: 'photo',
    contentFormat: 'photo',
    difficulty: 'easy',
    region: 'india',
    tags: ['#GoldenHourIndia', '#NaturalLight', '#IndianSky']
  },
  {
    num: 9,
    pillar: 'PHOTOGRAPHER',
    title: 'Reflection India',
    constraint: 'Create a photo using a reflection from water, glass, a mirror, or another safe reflective surface. No stock images.',
    category: 'photo',
    contentFormat: 'photo',
    difficulty: 'medium',
    region: 'india',
    tags: ['#ReflectionIndia', '#CreativePhoto', '#MirrorMagic']
  },
  {
    num: 10,
    pillar: 'PHOTOGRAPHER',
    title: 'Human Detail',
    constraint: 'Photograph a non-identifying everyday detail—hands, shoes, objects, shadows, or movement—and turn it into a visual story.',
    category: 'photo',
    contentFormat: 'photo',
    difficulty: 'easy',
    region: 'india',
    tags: ['#HumanDetail', '#VisualStory', '#StreetDetails']
  },
  {
    num: 11,
    pillar: 'MEME',
    title: 'Indian Everyday Pain',
    constraint: 'Create an original meme about a relatable everyday Indian situation. The meme must be newly created for this challenge.',
    category: 'fun',
    contentFormat: 'post',
    difficulty: 'easy',
    region: 'india',
    tags: ['#IndianMeme', '#RelatableDesi', '#EverydayPain']
  },
  {
    num: 12,
    pillar: 'MEME',
    title: 'Expectation vs Reality: India',
    constraint: 'Create a two-part meme comparing an expectation with a funny everyday reality.',
    category: 'fun',
    contentFormat: 'post',
    difficulty: 'easy',
    region: 'india',
    tags: ['#ExpectationVsReality', '#DesiMemes', '#LifeTruths']
  },
  {
    num: 13,
    pillar: 'MEME',
    title: 'Desi Reaction',
    constraint: 'Create an original reaction meme based on a harmless Indian family/friend situation.',
    category: 'fun',
    contentFormat: 'post',
    difficulty: 'easy',
    region: 'india',
    tags: ['#DesiReaction', '#FamilyMeme', '#RelatableContent']
  },
  {
    num: 14,
    pillar: 'MEME',
    title: 'One Image, Three Captions',
    constraint: 'Use one original image and create three increasingly funny captions. Publish all three in one post/carousel.',
    category: 'fun',
    contentFormat: 'post',
    difficulty: 'easy',
    region: 'india',
    tags: ['#ThreeCaptions', '#MemeChallenge', '#ComedyCarousel']
  },
  {
    num: 15,
    pillar: 'MEME',
    title: 'Regional Flavor',
    constraint: 'Create a meme using a harmless phrase, expression, or cultural reference from your region, with enough context for others to understand it.',
    category: 'fun',
    contentFormat: 'post',
    difficulty: 'medium',
    region: 'india',
    tags: ['#RegionalFlavor', '#CulturalHumor', '#DesiSlang']
  },
  {
    num: 16,
    pillar: 'COMEDY',
    title: '10-Second Desi Sketch',
    constraint: 'Create a comedy video of 10–15 seconds based on a relatable Indian situation. Include a clear punchline.',
    category: 'fun',
    contentFormat: 'reel',
    difficulty: 'easy',
    region: 'india',
    tags: ['#DesiComedy', '#ShortSketch', '#QuickLaugh']
  },
  {
    num: 17,
    pillar: 'COMEDY',
    title: 'Two Characters, One Person',
    constraint: 'Play two characters in one short video, with a visible change in framing/position between them.',
    category: 'fun',
    contentFormat: 'reel',
    difficulty: 'medium',
    region: 'india',
    tags: ['#TwoCharacters', '#ComedySkit', '#SoloActor']
  },
  {
    num: 18,
    pillar: 'COMEDY',
    title: 'Parent Logic',
    constraint: 'Create a harmless comedy sketch about a funny parent/child misunderstanding. Do not mock sensitive personal traits.',
    category: 'fun',
    contentFormat: 'reel',
    difficulty: 'easy',
    region: 'india',
    tags: ['#ParentLogic', '#DesiParents', '#FamilyComedy']
  },
  {
    num: 19,
    pillar: 'COMEDY',
    title: 'Friend Group Archetypes',
    constraint: 'Act out at least three recognizable friend-group personalities in one short video.',
    category: 'fun',
    contentFormat: 'reel',
    difficulty: 'medium',
    region: 'india',
    tags: ['#FriendTypes', '#GroupComedy', '#PersonalityParody']
  },
  {
    num: 20,
    pillar: 'COMEDY',
    title: 'Silent Comedy',
    constraint: 'Create a 10–20 second comedy video with no spoken dialogue. Tell the joke through expressions, actions, and on-screen text.',
    category: 'fun',
    contentFormat: 'reel',
    difficulty: 'hard',
    region: 'india',
    tags: ['#SilentComedy', '#VisualHumor', '#ExpressionKing']
  },
  {
    num: 21,
    pillar: 'NEWS/EXPLAINER',
    title: '60-Second India Brief',
    constraint: 'Create a concise explainer about one recent, verifiable Indian public-interest development. Cite the source in the caption.',
    category: 'conversation',
    contentFormat: 'video',
    difficulty: 'medium',
    region: 'india',
    tags: ['#IndiaBrief', '#ExplainerVideo', '#PublicInterest']
  },
  {
    num: 22,
    pillar: 'NEWS/EXPLAINER',
    title: 'Fact vs Myth',
    constraint: 'Choose one commonly repeated claim and create a short fact-check. Clearly label what is verified and cite credible sources.',
    category: 'conversation',
    contentFormat: 'reel',
    difficulty: 'medium',
    region: 'india',
    tags: ['#FactVsMyth', '#FactCheckIndia', '#MediaTruth']
  },
  {
    num: 23,
    pillar: 'NEWS/EXPLAINER',
    title: 'One Number Explained',
    constraint: 'Take one meaningful statistic about India and explain what it means in under 45 seconds. Include the source.',
    category: 'conversation',
    contentFormat: 'reel',
    difficulty: 'easy',
    region: 'india',
    tags: ['#OneNumber', '#IndiaStats', '#DataExplained']
  },
  {
    num: 24,
    pillar: 'NEWS/EXPLAINER',
    title: 'Local News, Local Context',
    constraint: 'Explain one recent local/community development without revealing private information about individuals.',
    category: 'conversation',
    contentFormat: 'video',
    difficulty: 'medium',
    region: 'india',
    tags: ['#LocalNews', '#CommunityContext', '#Hyperlocal']
  },
  {
    num: 25,
    pillar: 'NEWS/EXPLAINER',
    title: 'Three Headlines, One Minute',
    constraint: 'Summarize three recent India-relevant headlines in one minute and provide source references.',
    category: 'conversation',
    contentFormat: 'reel',
    difficulty: 'medium',
    region: 'india',
    tags: ['#ThreeHeadlines', '#DailyBrief', '#NewsMinute']
  },
  {
    num: 26,
    pillar: 'SPORTS',
    title: 'My Sports Minute',
    constraint: 'Create a 30–60 second sports update about a recent Indian sports event/player/team. Use verified facts.',
    category: 'trending',
    contentFormat: 'reel',
    difficulty: 'easy',
    region: 'india',
    tags: ['#SportsMinute', '#IndianSports', '#GameDay']
  },
  {
    num: 27,
    pillar: 'SPORTS',
    title: 'Skill Breakdown',
    constraint: 'Explain one sports technique using your own demonstration or simple visuals. Keep it safe and non-dangerous.',
    category: 'trending',
    contentFormat: 'reel',
    difficulty: 'medium',
    region: 'india',
    tags: ['#SkillBreakdown', '#SportsTechnique', '#PlayBetter']
  },
  {
    num: 28,
    pillar: 'SPORTS',
    title: 'Match Moment',
    constraint: 'Create a short analysis of one memorable recent Indian sports moment, explaining why it mattered.',
    category: 'trending',
    contentFormat: 'reel',
    difficulty: 'medium',
    region: 'india',
    tags: ['#MatchMoment', '#SportsAnalysis', '#IconicPlays']
  },
  {
    num: 29,
    pillar: 'SPORTS',
    title: 'Local Sports Spotlight',
    constraint: 'Show or profile a local sport, ground, club, or community sporting activity with permission where people are identifiable.',
    category: 'trending',
    contentFormat: 'video',
    difficulty: 'medium',
    region: 'india',
    tags: ['#LocalSports', '#GrassrootsSports', '#CommunityPlay']
  },
  {
    num: 30,
    pillar: 'SPORTS',
    title: 'Sports Prediction',
    constraint: 'Create a prediction about an upcoming match/event, clearly labeling it as your opinion and using current facts.',
    category: 'trending',
    contentFormat: 'short',
    difficulty: 'easy',
    region: 'india',
    tags: ['#SportsPrediction', '#MatchAnalysis', '#FanTakes']
  },
  {
    num: 31,
    pillar: 'STORYTELLING',
    title: 'Grandparent Story',
    constraint: 'With permission, record or retell a family/elder story in 30–90 seconds. Protect private details.',
    category: 'creative',
    contentFormat: 'video',
    difficulty: 'medium',
    region: 'india',
    tags: ['#GrandparentStory', '#OralHistory', '#ElderWisdom']
  },
  {
    num: 32,
    pillar: 'STORYTELLING',
    title: 'Object With a Story',
    constraint: 'Choose an everyday object and tell a fictional or personal story about it in under one minute.',
    category: 'creative',
    contentFormat: 'reel',
    difficulty: 'easy',
    region: 'india',
    tags: ['#ObjectStory', '#Storytelling', '#MicroNarrative']
  },
  {
    num: 33,
    pillar: 'STORYTELLING',
    title: 'Three-Clip Story',
    constraint: 'Tell a complete beginning-middle-end story using exactly three main video clips.',
    category: 'creative',
    contentFormat: 'video',
    difficulty: 'medium',
    region: 'india',
    tags: ['#ThreeClipStory', '#MiniCinema', '#StoryArc']
  },
  {
    num: 34,
    pillar: 'STORYTELLING',
    title: 'Unexpected Ending',
    constraint: 'Create a 20–40 second story whose final moment changes how viewers interpret the beginning.',
    category: 'creative',
    contentFormat: 'reel',
    difficulty: 'hard',
    region: 'india',
    tags: ['#UnexpectedEnding', '#TwistStory', '#PlotTwist']
  },
  {
    num: 35,
    pillar: 'STORYTELLING',
    title: 'One-Minute Local Legend',
    constraint: 'Tell a local legend, tradition, or folklore story and distinguish folklore from verified historical fact.',
    category: 'creative',
    contentFormat: 'reel',
    difficulty: 'medium',
    region: 'india',
    tags: ['#LocalLegend', '#IndianFolklore', '#HeritageStory']
  },
  {
    num: 36,
    pillar: 'MOTIVATIONAL',
    title: 'Small Win',
    constraint: 'Create a short video about one small achievement or positive habit you completed recently. Avoid pretending to have achievements you do not have.',
    category: 'creative',
    contentFormat: 'short',
    difficulty: 'easy',
    region: 'india',
    tags: ['#SmallWin', '#DailyHabit', '#RealProgress']
  },
  {
    num: 37,
    pillar: 'MOTIVATIONAL',
    title: 'One Sentence Push',
    constraint: 'Create a 10-second motivational video built around one original sentence and one original visual.',
    category: 'creative',
    contentFormat: 'reel',
    difficulty: 'easy',
    region: 'india',
    tags: ['#OneSentencePush', '#MicroMotivation', '#DailySpark']
  },
  {
    num: 38,
    pillar: 'MOTIVATIONAL',
    title: 'Failure to Lesson',
    constraint: 'Tell a 30–60 second story about a mistake and one practical lesson you learned.',
    category: 'creative',
    contentFormat: 'reel',
    difficulty: 'medium',
    region: 'india',
    tags: ['#FailureToLesson', '#GrowthMindset', '#LifeLessons']
  },
  {
    num: 39,
    pillar: 'MOTIVATIONAL',
    title: '7-Day Challenge',
    constraint: 'Share one realistic, safe personal habit challenge you intend to try for seven days. Do not make medical or dangerous claims.',
    category: 'creative',
    contentFormat: 'video',
    difficulty: 'medium',
    region: 'india',
    tags: ['#7DayChallenge', '#HabitBuilding', '#PositiveVibes']
  },
  {
    num: 40,
    pillar: 'MOTIVATIONAL',
    title: 'Before I Gave Up',
    constraint: 'Create a short story about a moment when you wanted to quit something but chose a constructive next step.',
    category: 'creative',
    contentFormat: 'reel',
    difficulty: 'medium',
    region: 'india',
    tags: ['#BeforeIGaveUp', '#Resilience', '#KeepGoing']
  },
  {
    num: 41,
    pillar: 'SPIRITUAL',
    title: 'Peaceful Minute',
    constraint: 'Create a calming 30–60 second video using an original peaceful scene, respectful visuals, and a short reflection.',
    category: 'creative',
    contentFormat: 'video',
    difficulty: 'easy',
    region: 'india',
    tags: ['#PeacefulMinute', '#Mindfulness', '#InnerPeace']
  },
  {
    num: 42,
    pillar: 'SPIRITUAL',
    title: 'Wisdom From Tradition',
    constraint: 'Share one traditional teaching or wisdom idea, clearly identifying its cultural/religious source and avoiding claims of guaranteed supernatural outcomes.',
    category: 'creative',
    contentFormat: 'short',
    difficulty: 'easy',
    region: 'india',
    tags: ['#WisdomFromTradition', '#AncientWisdom', '#Tradition']
  },
  {
    num: 43,
    pillar: 'SPIRITUAL',
    title: 'Gratitude Frame',
    constraint: 'Create a photo/video showing three things you are grateful for today.',
    category: 'creative',
    contentFormat: 'post',
    difficulty: 'easy',
    region: 'india',
    tags: ['#GratitudeFrame', '#Thankful', '#DailyBlessings']
  },
  {
    num: 44,
    pillar: 'SPIRITUAL',
    title: 'Quiet Morning',
    constraint: 'Create a 30-second calming morning sequence with no talking and a short reflective caption.',
    category: 'creative',
    contentFormat: 'reel',
    difficulty: 'easy',
    region: 'india',
    tags: ['#QuietMorning', '#PeacefulVibes', '#MorningStillness']
  },
  {
    num: 45,
    pillar: 'SPIRITUAL',
    title: 'Meaning Behind a Symbol',
    constraint: 'Explain the meaning of a culturally significant symbol respectfully, using a reliable source where factual claims are made.',
    category: 'creative',
    contentFormat: 'video',
    difficulty: 'medium',
    region: 'india',
    tags: ['#SymbolMeaning', '#CulturalHeritage', '#SacredArt']
  },
  {
    num: 46,
    pillar: 'FOOD CREATOR',
    title: '₹200 Food Hunt',
    constraint: 'Create a short video featuring a meal/snack experience costing ₹200 or less. Show the item and approximate price.',
    category: 'social',
    contentFormat: 'reel',
    difficulty: 'easy',
    region: 'india',
    tags: ['#200RsFoodHunt', '#BudgetBites', '#FoodieIndia']
  },
  {
    num: 47,
    pillar: 'FOOD CREATOR',
    title: 'One Dish, Three Shots',
    constraint: 'Create a food Reel using exactly three hero shots: preparation, close-up, and first reaction.',
    category: 'social',
    contentFormat: 'reel',
    difficulty: 'medium',
    region: 'india',
    tags: ['#OneDishThreeShots', '#FoodReel', '#TasteTest']
  },
  {
    num: 48,
    pillar: 'FOOD CREATOR',
    title: 'Regional Bite',
    constraint: 'Create a short introduction to one regional Indian food and explain one interesting fact about it.',
    category: 'social',
    contentFormat: 'reel',
    difficulty: 'easy',
    region: 'india',
    tags: ['#RegionalBite', '#DesiFood', '#CulinaryRoots']
  },
  {
    num: 49,
    pillar: 'FOOD CREATOR',
    title: 'Street Food Story',
    constraint: 'Profile a street-food item or vendor experience without making unsafe food-safety claims or filming people disrespectfully.',
    category: 'social',
    contentFormat: 'video',
    difficulty: 'medium',
    region: 'india',
    tags: ['#StreetFoodStory', '#IndianStreetFood', '#VendorVibes']
  },
  {
    num: 50,
    pillar: 'FOOD CREATOR',
    title: 'Taste Test',
    constraint: 'Try three variations of the same food category and rank them using your own criteria.',
    category: 'social',
    contentFormat: 'reel',
    difficulty: 'easy',
    region: 'india',
    tags: ['#TasteTest', '#FoodRank', '#DeliciousDebate']
  },
  {
    num: 51,
    pillar: 'FASHION',
    title: 'One Outfit, Three Styles',
    constraint: 'Create a transition video styling the same base clothing item in three different ways.',
    category: 'social',
    contentFormat: 'reel',
    difficulty: 'medium',
    region: 'india',
    tags: ['#OneOutfitThreeStyles', '#StyleTransition', '#VersatileFashion']
  },
  {
    num: 52,
    pillar: 'FASHION',
    title: 'Local Style',
    constraint: 'Create a look inspired by your city\'s or region\'s visual style using clothes you already own.',
    category: 'social',
    contentFormat: 'post',
    difficulty: 'easy',
    region: 'india',
    tags: ['#LocalStyle', '#DesiDrip', '#CityFashion']
  },
  {
    num: 53,
    pillar: 'FASHION',
    title: 'Color Rule',
    constraint: 'Create an outfit around one chosen color and explain the styling choice in the caption.',
    category: 'social',
    contentFormat: 'post',
    difficulty: 'easy',
    region: 'india',
    tags: ['#ColorRule', '#OOTD', '#ColorPop']
  },
  {
    num: 54,
    pillar: 'FASHION',
    title: 'Before/After Styling',
    constraint: 'Show a simple outfit before and after styling it with accessories or layering.',
    category: 'social',
    contentFormat: 'reel',
    difficulty: 'easy',
    region: 'india',
    tags: ['#BeforeAfterStyling', '#LevelUpLook', '#LayeringTips']
  },
  {
    num: 55,
    pillar: 'BEAUTY/LIFESTYLE',
    title: '5-Minute Routine',
    constraint: 'Create a short, realistic routine video showing a non-medical personal-care or grooming routine that takes five minutes or less.',
    category: 'video',
    contentFormat: 'reel',
    difficulty: 'easy',
    region: 'india',
    tags: ['#5MinuteRoutine', '#GroomingTip', '#QuickGlow']
  },
  {
    num: 56,
    pillar: 'MUSIC',
    title: 'One Song, One Mood',
    constraint: 'Create a short video/photo sequence representing the mood of one song without reposting copyrighted music outside platform-supported audio tools.',
    category: 'creative',
    contentFormat: 'reel',
    difficulty: 'easy',
    region: 'india',
    tags: ['#OneSongOneMood', '#VisualAudio', '#MusicVibes']
  },
  {
    num: 57,
    pillar: 'MUSIC',
    title: 'Indian Instrument/Genre Intro',
    constraint: 'Introduce one Indian instrument or music genre in under one minute using original narration or visuals.',
    category: 'creative',
    contentFormat: 'short',
    difficulty: 'medium',
    region: 'india',
    tags: ['#IndianInstrument', '#DesiBeats', '#MusicHeritage']
  },
  {
    num: 58,
    pillar: 'MUSIC',
    title: 'Soundtrack My Day',
    constraint: 'Create a short montage of your day paired with one platform-licensed song/audio and explain why it fits.',
    category: 'creative',
    contentFormat: 'reel',
    difficulty: 'easy',
    region: 'india',
    tags: ['#SoundtrackMyDay', '#DayInSound', '#DailyRhythm']
  },
  {
    num: 59,
    pillar: 'TRAVEL',
    title: 'Micro-Trip',
    constraint: 'Create a mini travel-style video around one nearby public place, showing three moments and one practical tip.',
    category: 'video',
    contentFormat: 'video',
    difficulty: 'medium',
    region: 'india',
    tags: ['#MicroTrip', '#LocalTravel', '#WeekendEscape']
  },
  {
    num: 60,
    pillar: 'TRAVEL',
    title: 'Tourist in My City',
    constraint: 'Pretend you are visiting your own city for the first time and create a 45-second tourist guide.',
    category: 'video',
    contentFormat: 'reel',
    difficulty: 'easy',
    region: 'india',
    tags: ['#TouristInMyCity', '#CityGuide', '#ExploreLocal']
  },
  {
    num: 61,
    pillar: 'GAMING',
    title: 'One-Minute Win',
    constraint: 'Create a short clip showing one entertaining gaming moment, with your own commentary or editing.',
    category: 'trending',
    contentFormat: 'video',
    difficulty: 'easy',
    region: 'india',
    tags: ['#OneMinuteWin', '#GamingClip', '#ProPlay']
  },
  {
    num: 62,
    pillar: 'GAMING',
    title: 'Beginner Tip',
    constraint: 'Create a concise tip for a game you actually play. Demonstrate the tip rather than copying another creator.',
    category: 'trending',
    contentFormat: 'short',
    difficulty: 'easy',
    region: 'india',
    tags: ['#BeginnerTip', '#GameGuide', '#LevelUp']
  },
  {
    num: 63,
    pillar: 'TECH',
    title: 'Phone Feature I Actually Use',
    constraint: 'Create a 30–45 second video demonstrating one useful feature on a phone/app you personally use.',
    category: 'conversation',
    contentFormat: 'video',
    difficulty: 'easy',
    region: 'india',
    tags: ['#PhoneFeature', '#TechHacks', '#UsefulApps']
  },
  {
    num: 64,
    pillar: 'CREATOR',
    title: 'No-Filter Creator Intro',
    constraint: 'Create a 20–30 second introduction explaining what type of content you want to make and what viewers can expect.',
    category: 'creative',
    contentFormat: 'reel',
    difficulty: 'easy',
    region: 'india',
    tags: ['#NoFilterCreator', '#MeetTheCreator', '#CreatorGenesis']
  },
  {
    num: 65,
    pillar: 'CREATOR',
    title: 'Recreate Your Old Content',
    constraint: 'Recreate one of your own older posts using your current style. Show a brief then-vs-now comparison.',
    category: 'creative',
    contentFormat: 'post',
    difficulty: 'medium',
    region: 'india',
    tags: ['#ThenVsNow', '#CreatorEvolution', '#RecreateOld']
  },
  {
    num: 66,
    pillar: 'CULTURE',
    title: 'Local Phrase',
    constraint: 'Teach viewers one local phrase/slang expression, explain its meaning, and use it naturally in a short skit.',
    category: 'conversation',
    contentFormat: 'reel',
    difficulty: 'easy',
    region: 'india',
    tags: ['#LocalPhrase', '#DesiSlang', '#LanguageFun']
  },
  {
    num: 67,
    pillar: 'CULTURE',
    title: 'Festival in 30 Seconds',
    constraint: 'Create a respectful 30-second visual explainer of a festival/tradition. Focus on information and personal experience rather than stereotypes.',
    category: 'conversation',
    contentFormat: 'reel',
    difficulty: 'medium',
    region: 'india',
    tags: ['#FestivalIn30s', '#IndianCulture', '#FestiveSpirit']
  },
  {
    num: 68,
    pillar: 'ART',
    title: 'Doodle to Story',
    constraint: 'Create an original doodle and turn it into a 15–30 second visual story.',
    category: 'photo',
    contentFormat: 'video',
    difficulty: 'easy',
    region: 'india',
    tags: ['#DoodleToStory', '#ArtProcess', '#CreativeSpark']
  },
  {
    num: 69,
    pillar: 'TRANSITION',
    title: 'Three-Scene Transition',
    constraint: 'Create a seamless video connecting three different scenes using your own transition technique.',
    category: 'video',
    contentFormat: 'reel',
    difficulty: 'hard',
    region: 'india',
    tags: ['#ThreeSceneTransition', '#VideoTransition', '#EditorPro']
  },
  {
    num: 70,
    pillar: 'SOCIALOP ORIGINAL',
    title: 'Your Life in 5 Clips',
    constraint: 'Create a five-clip vertical video representing your personality. Each clip must communicate something different about you.',
    category: 'creative',
    contentFormat: 'reel',
    difficulty: 'medium',
    region: 'india',
    tags: ['#LifeIn5Clips', '#SocialOPOriginal', '#OrbitVibe']
  },

  // ============================================================
  // GLOBAL-FOCUSED CHALLENGES — 30
  // ============================================================
  {
    num: 71,
    pillar: 'VLOGGER',
    title: '60-Second Neighborhood',
    constraint: 'Create a one-minute vlog showing three interesting details from your neighborhood or city.',
    category: 'video',
    contentFormat: 'reel',
    difficulty: 'medium',
    region: 'global',
    tags: ['#60SecondNeighborhood', '#GlobalVlog', '#CityVibe']
  },
  {
    num: 72,
    pillar: 'VLOGGER',
    title: 'My Culture in 5 Clips',
    constraint: 'Tell viewers something about your culture using exactly five original clips.',
    category: 'video',
    contentFormat: 'reel',
    difficulty: 'medium',
    region: 'global',
    tags: ['#MyCultureIn5Clips', '#CulturalVlog', '#GlobalRoots']
  },
  {
    num: 73,
    pillar: 'PHOTOGRAPHER',
    title: 'One Color World',
    constraint: 'Create a five-photo carousel where one color visually connects every image.',
    category: 'photo',
    contentFormat: 'post',
    difficulty: 'medium',
    region: 'global',
    tags: ['#OneColorWorld', '#ColorAesthetic', '#MonochromeMood']
  },
  {
    num: 74,
    pillar: 'PHOTOGRAPHER',
    title: 'Window View',
    constraint: 'Turn a view from a window into an original photo story with three frames.',
    category: 'photo',
    contentFormat: 'post',
    difficulty: 'easy',
    region: 'global',
    tags: ['#WindowViewStory', '#FrameTheView', '#WindowCinema']
  },
  {
    num: 75,
    pillar: 'PHOTOGRAPHER',
    title: 'Shadow Portrait',
    constraint: 'Create a portrait using shadows rather than a conventional face-forward composition.',
    category: 'photo',
    contentFormat: 'photo',
    difficulty: 'medium',
    region: 'global',
    tags: ['#ShadowPortrait', '#ArtisticLight', '#SilhouetteStory']
  },
  {
    num: 76,
    pillar: 'MEME',
    title: 'Universal Problem',
    constraint: 'Create an original meme about a problem people from different countries can recognize.',
    category: 'fun',
    contentFormat: 'post',
    difficulty: 'easy',
    region: 'global',
    tags: ['#UniversalProblem', '#GlobalMeme', '#HumanExperience']
  },
  {
    num: 77,
    pillar: 'MEME',
    title: 'Language Mix-Up',
    constraint: 'Create a harmless comedy meme about a funny language misunderstanding.',
    category: 'fun',
    contentFormat: 'post',
    difficulty: 'easy',
    region: 'global',
    tags: ['#LanguageMixUp', '#LostInTranslation', '#Wordplay']
  },
  {
    num: 78,
    pillar: 'COMEDY',
    title: 'Expectation vs Reality: Global',
    constraint: 'Create a 15-second expectation-vs-reality comedy video about everyday life.',
    category: 'fun',
    contentFormat: 'reel',
    difficulty: 'easy',
    region: 'global',
    tags: ['#ExpectationVsReality', '#EverydayComedy', '#RelatableGlobal']
  },
  {
    num: 79,
    pillar: 'COMEDY',
    title: 'One Person, Three Characters',
    constraint: 'Play three different characters in one short sketch with distinct behavior or framing.',
    category: 'fun',
    contentFormat: 'reel',
    difficulty: 'medium',
    region: 'global',
    tags: ['#ThreeCharacters', '#SketchComedy', '#SoloTroupe']
  },
  {
    num: 80,
    pillar: 'COMEDY',
    title: 'No Words Needed',
    constraint: 'Create a globally understandable comedy video with no spoken dialogue.',
    category: 'fun',
    contentFormat: 'reel',
    difficulty: 'hard',
    region: 'global',
    tags: ['#NoWordsNeeded', '#GlobalHumor', '#PhysicalComedy']
  },
  {
    num: 81,
    pillar: 'NEWS/EXPLAINER',
    title: 'One World Story',
    constraint: 'Explain one recent international development in under 60 seconds and cite credible sources.',
    category: 'conversation',
    contentFormat: 'video',
    difficulty: 'medium',
    region: 'global',
    tags: ['#OneWorldStory', '#WorldNewsBrief', '#GlobalLens']
  },
  {
    num: 82,
    pillar: 'NEWS/EXPLAINER',
    title: 'Fact Check (Global)',
    constraint: 'Create a short evidence-based fact-check of one widely shared claim. Include credible sources.',
    category: 'conversation',
    contentFormat: 'reel',
    difficulty: 'medium',
    region: 'global',
    tags: ['#FactCheckGlobal', '#MediaLiteracy', '#TruthFirst']
  },
  {
    num: 83,
    pillar: 'NEWS/EXPLAINER',
    title: '60-Second Science',
    constraint: 'Explain one recent or evergreen science fact in a simple short-form video, using reliable references.',
    category: 'conversation',
    contentFormat: 'reel',
    difficulty: 'easy',
    region: 'global',
    tags: ['#60SecondScience', '#SciComm', '#ScienceMinute']
  },
  {
    num: 84,
    pillar: 'SPORTS',
    title: 'Global Sports Minute',
    constraint: 'Create a concise update or analysis of one recent international sports story.',
    category: 'trending',
    contentFormat: 'reel',
    difficulty: 'easy',
    region: 'global',
    tags: ['#GlobalSportsMinute', '#WorldSports', '#MatchReactions']
  },
  {
    num: 85,
    pillar: 'SPORTS',
    title: 'Teach One Move',
    constraint: 'Demonstrate one safe sports technique and explain one common mistake beginners make.',
    category: 'trending',
    contentFormat: 'reel',
    difficulty: 'medium',
    region: 'global',
    tags: ['#TeachOneMove', '#SportsBasics', '#FormCheck']
  },
  {
    num: 86,
    pillar: 'STORYTELLING',
    title: 'A Place With a Story',
    constraint: 'Tell a one-minute story about a place you know, focusing on one memorable detail.',
    category: 'creative',
    contentFormat: 'video',
    difficulty: 'medium',
    region: 'global',
    tags: ['#PlaceWithAStory', '#Storytelling', '#MemoryLane']
  },
  {
    num: 87,
    pillar: 'STORYTELLING',
    title: 'Object From My Culture',
    constraint: 'Choose an everyday cultural object and tell viewers why it matters to you.',
    category: 'creative',
    contentFormat: 'reel',
    difficulty: 'easy',
    region: 'global',
    tags: ['#CulturalObject', '#HeritageStory', '#LivingTradition']
  },
  {
    num: 88,
    pillar: 'STORYTELLING',
    title: 'Three-Act Short',
    constraint: 'Create a complete story in 30 seconds with a beginning, middle, and ending.',
    category: 'creative',
    contentFormat: 'reel',
    difficulty: 'medium',
    region: 'global',
    tags: ['#ThreeActShort', '#MicroStory', '#ShortFormCinema']
  },
  {
    num: 89,
    pillar: 'MOTIVATIONAL',
    title: 'Tiny Progress',
    constraint: 'Show one small improvement you made over time using before-and-after evidence from your own life.',
    category: 'creative',
    contentFormat: 'video',
    difficulty: 'easy',
    region: 'global',
    tags: ['#TinyProgress', '#SelfGrowth', '#Consistency']
  },
  {
    num: 90,
    pillar: 'MOTIVATIONAL',
    title: 'One Lesson',
    constraint: 'Share one practical life lesson in 20–30 seconds, backed by a personal example.',
    category: 'creative',
    contentFormat: 'reel',
    difficulty: 'easy',
    region: 'global',
    tags: ['#OneLesson', '#WisdomDrop', '#KeepGrowing']
  },
  {
    num: 91,
    pillar: 'SPIRITUAL',
    title: '60 Seconds of Calm',
    constraint: 'Create a peaceful one-minute visual using original footage and one reflective thought.',
    category: 'creative',
    contentFormat: 'video',
    difficulty: 'easy',
    region: 'global',
    tags: ['#60SecondsOfCalm', '#PeacefulMind', '#DeepBreaths']
  },
  {
    num: 92,
    pillar: 'FOOD',
    title: 'Local Food Introduction',
    constraint: 'Introduce one food from your country/region using three shots and one interesting fact.',
    category: 'social',
    contentFormat: 'reel',
    difficulty: 'easy',
    region: 'global',
    tags: ['#LocalFoodIntro', '#WorldCuisine', '#AuthenticBites']
  },
  {
    num: 93,
    pillar: 'FOOD',
    title: 'Three-Bite Review',
    constraint: 'Review one food item using exactly three criteria of your choice.',
    category: 'social',
    contentFormat: 'reel',
    difficulty: 'easy',
    region: 'global',
    tags: ['#ThreeBiteReview', '#FoodCritique', '#HonestReview']
  },
  {
    num: 94,
    pillar: 'FASHION',
    title: 'One Item, Three Looks',
    constraint: 'Style one clothing item three different ways and show the transitions.',
    category: 'social',
    contentFormat: 'reel',
    difficulty: 'medium',
    region: 'global',
    tags: ['#OneItemThreeLooks', '#StyleGuide', '#CapsuleCloset']
  },
  {
    num: 95,
    pillar: 'TRAVEL',
    title: 'Tourist in My City (Global)',
    constraint: 'Create a 45-second guide for someone visiting your city for the first time.',
    category: 'video',
    contentFormat: 'reel',
    difficulty: 'easy',
    region: 'global',
    tags: ['#TouristInMyCity', '#ExploreLocal', '#TravelBites']
  },
  {
    num: 96,
    pillar: 'MUSIC',
    title: 'Song as a Visual',
    constraint: 'Create an original visual sequence that represents the feeling of a song using platform-licensed audio where available.',
    category: 'creative',
    contentFormat: 'reel',
    difficulty: 'easy',
    region: 'global',
    tags: ['#SongAsAVisual', '#AudioVisual', '#MusicMood']
  },
  {
    num: 97,
    pillar: 'GAMING',
    title: 'One-Minute Strategy',
    constraint: 'Teach one useful strategy for a game you play, demonstrating it with your own gameplay.',
    category: 'trending',
    contentFormat: 'video',
    difficulty: 'medium',
    region: 'global',
    tags: ['#OneMinuteStrategy', '#GamerTips', '#WinMore']
  },
  {
    num: 98,
    pillar: 'ART',
    title: '60-Second Creation',
    constraint: 'Record or create a short time-lapse showing one original artwork from blank canvas/page to finished result.',
    category: 'photo',
    contentFormat: 'video',
    difficulty: 'medium',
    region: 'global',
    tags: ['#60SecondCreation', '#ArtTimelapse', '#MakersOfTikTok']
  },
  {
    num: 99,
    pillar: 'CULTURE',
    title: 'Teach the World',
    constraint: 'Create a short video teaching one harmless cultural custom, phrase, food, or tradition from your community.',
    category: 'conversation',
    contentFormat: 'video',
    difficulty: 'easy',
    region: 'global',
    tags: ['#TeachTheWorld', '#GlobalCulture', '#TraditionLive']
  },
  {
    num: 100,
    pillar: 'SOCIALOP GLOBAL ORIGINAL',
    title: 'Make Your Ordinary Interesting',
    constraint: 'Take one completely ordinary moment from your day and turn it into a creative 15–30 second piece of content using at least three different shots.',
    category: 'creative',
    contentFormat: 'reel',
    difficulty: 'easy',
    region: 'global',
    tags: ['#MakeOrdinaryInteresting', '#SocialOPGlobal', '#CreatorMagic']
  }
];
