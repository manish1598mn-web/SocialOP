// Auto-generated challenge seed data from SAVED_CHALLENGES_CATALOG.md
// Creator: SocialOP (official platform challenges)
import type { Challenge, ChallengeCategory, ContentType, DifficultyLevel } from '../types';
import { OFFICIAL_100_CHALLENGES } from './official100Challenges';

interface SeedChallenge {
  title: string;
  constraint: string;
  category: string;
  contentFormat: string;
  difficulty: DifficultyLevel;
  tags: string[];
}

function mapCategory(cat: string): ChallengeCategory {
  const lower = cat.toLowerCase();
  if (['vlogger', 'lifestyle', 'asmr'].includes(lower)) return 'video';
  if (['photographer'].includes(lower)) return 'photo';
  if (['memes', 'comedy'].includes(lower)) return 'fun';
  if (['educational', 'news'].includes(lower)) return 'conversation';
  if (['storytelling', 'spiritual', 'motivational'].includes(lower)) return 'creative';
  if (['sports'].includes(lower)) return 'trending';
  if (['social'].includes(lower)) return 'social';
  if (['creative'].includes(lower)) return 'creative';
  return 'random';
}

function mapContentType(format: string): ContentType {
  const lower = format.toLowerCase();
  if (lower.includes('reel') || lower.includes('video') || lower.includes('timelapse') || lower.includes('slow-mo')) return 'reel';
  if (lower.includes('photo') || lower.includes('image') || lower.includes('flat lay') || lower.includes('selfie')) return 'photo';
  if (lower.includes('carousel')) return 'post';
  if (lower.includes('story')) return 'story';
  if (lower.includes('text') || lower.includes('tweet') || lower.includes('screenshot')) return 'tweet';
  if (lower.includes('short')) return 'short';
  return 'post';
}

const SEED_CHALLENGES: SeedChallenge[] = [
  // ===== INDIA-FOCUSED (73) =====
  { title: "Chai vs Coffee — Street Interview", constraint: "Ask exactly 5 strangers on the street: \"Chai or Coffee — and why?\" Edit all 5 answers into one reel. No scripting allowed.", category: "Vlogger", contentFormat: "Short Video (60s)", difficulty: "easy", tags: ["#ChaiVsCoffee", "#StreetVibes"] },
  { title: "60-Second Reel: Explain Your City in One Frame", constraint: "Stand in one spot that captures your city's essence. Record a single continuous 60-second take explaining why this spot is your city. No cuts, no edits.", category: "Vlogger", contentFormat: "Reel (60s)", difficulty: "medium", tags: ["#OneFrameCity", "#MyCityStory"] },
  { title: "Auto-Rickshaw POV Timelapse", constraint: "Mount your phone on an auto-rickshaw windshield/handlebar. Film a 10+ minute ride and speed-ramp it into a 30-60s timelapse. Add only one music track — no voiceover.", category: "Vlogger", contentFormat: "Timelapse Video (30-60s)", difficulty: "medium", tags: ["#AutoRickshawPOV", "#IndianStreets"] },
  { title: "Golden Hour Portrait — Only Natural Light", constraint: "Shoot a portrait of anyone during golden hour. Phone camera only, no flash, no ring light, no editing app — straight from camera to post.", category: "Photographer", contentFormat: "Photo Post", difficulty: "medium", tags: ["#GoldenHourIndia", "#NaturalLightOnly"] },
  { title: "One Rupee Coin Macro Challenge", constraint: "Get as close as your phone camera allows to a ₹1 coin. Capture the texture so detailed that followers can read the year minted. Post with the year visible in the caption.", category: "Photographer", contentFormat: "Photo Post", difficulty: "hard", tags: ["#MacroChallenge", "#OneRupeeCoin"] },
  { title: "Monsoon Puddle Reflection Shot", constraint: "Find a rain puddle and capture a reflection in it — a building, tree, or person. The reflection must be the main subject. Flip the image upside down before posting.", category: "Photographer", contentFormat: "Photo Post", difficulty: "medium", tags: ["#MonsoonMagic", "#PuddleReflection"] },
  { title: "Indian Mom Reaction Template", constraint: "Create a 3-panel meme template: Panel 1 — your request, Panel 2 — Indian mom's face/reaction, Panel 3 — what actually happens. Use only photos you've taken yourself.", category: "Memes", contentFormat: "Image Post / Carousel", difficulty: "easy", tags: ["#IndianMom", "#DesiMemes"] },
  { title: "Exam Season Dread — 4-Panel Comic", constraint: "Create a 4-panel comic strip about exam season using stick figures drawn by hand on paper. Photograph each panel individually. No digital drawing apps.", category: "Memes", contentFormat: "Carousel / Image Post", difficulty: "easy", tags: ["#ExamSeason", "#StudentLife"] },
  { title: "WiFi Password Expectations vs Reality", constraint: "Create a split meme — Left side: \"WiFi password you expect\" (simple), Right side: \"WiFi password you get\" (impossible string). Use your actual router's password complexity as inspiration. Blur any real passwords.", category: "Memes", contentFormat: "Image Post", difficulty: "easy", tags: ["#WiFiStruggles", "#DesiProblems"] },
  { title: "Lip-Sync a Bollywood Dialogue in Wrong Context", constraint: "Pick an iconic Bollywood dialogue. Lip-sync it in a completely wrong setting — e.g., Sholay's \"Kitne aadmi the?\" at a vegetable market. The context mismatch IS the comedy.", category: "Comedy", contentFormat: "Reel (15-30s)", difficulty: "easy", tags: ["#BollywoodMashup", "#WrongContext"] },
  { title: "Narrate Your Morning Like a Cricket Commentary", constraint: "Film your morning routine — brushing, chai, getting ready — but narrate every action in full cricket commentary style. Use phrases like \"And he drives it through the covers!\" for pouring tea.", category: "Comedy", contentFormat: "Reel (30-60s)", difficulty: "medium", tags: ["#CricketCommentary", "#MorningRoutine"] },
  { title: "Explain a Recipe Like a Tech Reviewer", constraint: "Cook any simple dish (Maggi, dal, omelette) but review every ingredient like a tech product: \"This onion has a 5nm tear layer, excellent precision dicing support.\" Maintain a deadpan delivery.", category: "Comedy", contentFormat: "Short Video (30-60s)", difficulty: "medium", tags: ["#TechFoodie", "#RecipeReview"] },
  { title: "One-Minute News Reel: Your Neighborhood", constraint: "Report on 3 hyperlocal \"news\" items from your neighborhood today — a new shop opening, a pothole, a stray dog's new trick. Use a professional anchor tone. One continuous take.", category: "News", contentFormat: "Reel (60s)", difficulty: "medium", tags: ["#HyperLocalNews", "#MyMohalla"] },
  { title: "Fact-Check a Viral WhatsApp Forward Live", constraint: "Pick a viral WhatsApp forward (blur sender info). Screen-record yourself fact-checking it in real time using Google. Show the actual search results. Verdict: True / False / Partly True.", category: "News", contentFormat: "Screen Record + Voiceover (45-60s)", difficulty: "hard", tags: ["#FactCheck", "#WhatsAppForward"] },
  { title: "Gully Cricket Best-of Compilation", constraint: "Film a gully cricket session. Capture at least 3 highlights — a big hit, a catch, a run-out. Edit with IPL-style slow-motion replay on the best moment. Add crowd-roar sound effects.", category: "Sports", contentFormat: "Reel (30-60s)", difficulty: "medium", tags: ["#GullyCricket", "#StreetSports"] },
  { title: "Recreate an Iconic IPL Celebration", constraint: "Pick a famous IPL celebration (Kohli's fist pump, Dhoni's helicopter shot finish). Recreate it frame-for-frame in your living room or terrace. Tag whose celebration you copied.", category: "Sports", contentFormat: "Reel (15-30s)", difficulty: "easy", tags: ["#IPLCelebration", "#CricketFever"] },
  { title: "Explain One Physics Concept Using Chai", constraint: "Use a cup of chai to explain one physics concept — convection, surface tension, heat transfer, or Brownian motion. Film the chai as your only visual prop.", category: "Educational", contentFormat: "Short Video (30-45s)", difficulty: "medium", tags: ["#ChaiPhysics", "#LearnWithChai"] },
  { title: "Teach 5 Hindi Slang Words to Non-Hindi Speakers", constraint: "Pick 5 Hindi slang words (jugaad, timepass, etc.). Show each word on screen, pronounce it, give a one-sentence definition, and use it in a sentence. 12 seconds max per word.", category: "Educational", contentFormat: "Reel (30-60s)", difficulty: "easy", tags: ["#HindiSlang", "#LanguageChallenge"] },
  { title: "Retell a Panchatantra Story in 60 Seconds", constraint: "Pick any Panchatantra tale. Retell it in exactly 60 seconds using modern-day equivalents — e.g., the crow and the fox but it's about LinkedIn clout. End with the moral.", category: "Storytelling", contentFormat: "Reel (60s)", difficulty: "medium", tags: ["#Panchatantra", "#ModernFables"] },
  { title: "Narrate Your Commute Like a Bollywood Trailer", constraint: "Film 5-10 clips during your commute. Edit them with dramatic Bollywood trailer music, voice cracks, and text overlays like \"Coming This Monday... The 8:47 Local.\" No narration — only text + music.", category: "Storytelling", contentFormat: "Reel (30-60s)", difficulty: "medium", tags: ["#BollywoodTrailer", "#CommuteLife"] },
  { title: "Temple Bell ASMR at Sunrise", constraint: "Visit any temple, gurudwara, or shrine at sunrise. Record only the ambient sounds — bells, chants, birds — for 30+ seconds. No talking, no music overlay, no text.", category: "Spiritual", contentFormat: "Reel (30-45s)", difficulty: "medium", tags: ["#TempleBellASMR", "#SunriseSounds"] },
  { title: "One Shloka, One Sunrise — Voiceover Reel", constraint: "Film a sunrise (or sunset). Record yourself reciting one Sanskrit shloka, Gurbani verse, or Sufi couplet as a voiceover. Add the translation as text overlay. No background music.", category: "Spiritual", contentFormat: "Reel (30-45s)", difficulty: "medium", tags: ["#OneShloka", "#SpiritualContent"] },
  { title: "\"My Father Taught Me\" — 30-Second Story Reel", constraint: "Complete the sentence \"My father taught me...\" in a single 30-second take. Speak directly to camera with no cuts. End with one piece of advice you'll pass on.", category: "Motivational", contentFormat: "Reel (30s)", difficulty: "easy", tags: ["#MyFatherTaughtMe", "#LifeLessons"] },
  { title: "Rejection to Comeback — Split-Screen Before/After", constraint: "Create a split-screen reel. Left: re-enact a real rejection moment you faced. Right: show where you are now. Use a single dramatic music beat for the transition.", category: "Motivational", contentFormat: "Reel (30-60s)", difficulty: "medium", tags: ["#ComebackStory", "#BeforeAfter"] },
  { title: "A Day Eating Only ₹100 Street Food", constraint: "Buy breakfast, lunch, and a snack spending only ₹100 total from street vendors. Film every purchase with the price visible. Show the final bill tally at the end.", category: "Vlogger", contentFormat: "Video (2-3 min or Reel)", difficulty: "hard", tags: ["#100RsChallenge", "#StreetFoodIndia"] },
  { title: "Local Train Window Cinema", constraint: "Sit by a local train window. Film the passing scenery for 30-60 seconds. Add a lo-fi or ambient track. No narration, no text, no face — just the window view in motion.", category: "Vlogger", contentFormat: "Reel (30-60s)", difficulty: "medium", tags: ["#TrainWindowCinema", "#LocalVibes"] },
  { title: "Diwali Rangoli Timelapse — Phone Only", constraint: "Create a rangoli and timelapse the entire process from empty floor to finished design using only your phone's timelapse mode. Post the result with a top-down final shot.", category: "Photographer", contentFormat: "Timelapse Video (15-30s)", difficulty: "medium", tags: ["#RangoliTimelapse", "#DiwaliVibes"] },
  { title: "Jugaad Photo Setup with ₹0 Budget", constraint: "Create a professional-looking photo using only household items as props and lighting. Post 2 images: the janky behind-the-scenes setup AND the polished final result.", category: "Photographer", contentFormat: "Before/After Photo Post", difficulty: "hard", tags: ["#JugaadPhotography", "#ZeroBudgetShoot"] },
  { title: "Indian Wedding Guest Bingo Meme", constraint: "Create a 3x3 or 4x4 \"Bingo Card\" of things that always happen at Indian weddings (Uncle dancing, \"Khana kab milega?\"). Hand-drawn or digital. Mark the ones you've personally witnessed.", category: "Memes", contentFormat: "Image Post / Carousel", difficulty: "easy", tags: ["#WeddingBingo", "#DesiWedding"] },
  { title: "Indian Parents' WiFi Rules Starter Pack", constraint: "Create a \"Starter Pack\" meme collage of 4-6 images representing Indian parents' WiFi rules — \"Router off at 10pm,\" password on a sticky note. Use only your own photos.", category: "Memes", contentFormat: "Image Post", difficulty: "easy", tags: ["#StarterPack", "#DesiParents"] },
  { title: "Dub a Bollywood Scene with Corporate Meeting Dialogue", constraint: "Take an intense Bollywood scene and dub it with corporate jargon — \"Let's circle back on this,\" \"Per my last email.\" Lip-sync accuracy matters.", category: "Comedy", contentFormat: "Reel (30-60s)", difficulty: "medium", tags: ["#CorporateBollywood", "#DubChallenge"] },
  { title: "Translate an English Song to Desi Slang", constraint: "Pick a popular English song. Translate the lyrics into Hindi/Tamil/Telugu slang and perform it with the original beat. Show the original English lyric vs your translation as text overlay.", category: "Comedy", contentFormat: "Reel (30-60s)", difficulty: "medium", tags: ["#DesiTranslation", "#SongRemix"] },
  { title: "Interview Your Local Shopkeeper Like a News Anchor", constraint: "Walk into any local shop and interview the owner about their day with a mic (or pretend mic). Use a professional news anchor intro. Ask exactly 3 questions.", category: "News", contentFormat: "Reel (45-60s)", difficulty: "medium", tags: ["#LocalInterview", "#ShopkeeperStories"] },
  { title: "\"What's Trending in Your Mohalla\" — 45s Report", constraint: "Deliver a 45-second neighborhood news report covering 3 things currently trending in your mohalla. Stand at the location of at least one story.", category: "News", contentFormat: "Reel (45s)", difficulty: "easy", tags: ["#MohallaNews", "#LocalTrending"] },
  { title: "Trick Shot with a Tennis Ball — 3 Attempts Only", constraint: "Attempt a trick shot with a tennis ball. Film continuously — you get exactly 3 attempts. Post all 3 including failures. Show the real count.", category: "Sports", contentFormat: "Reel (30s)", difficulty: "medium", tags: ["#TrickShot", "#3AttemptsOnly"] },
  { title: "Film Your Evening Walk Like a Sports Montage", constraint: "Go for a regular evening walk but film it like a Rocky training montage — dramatic angles, slow-mo steps, pump-up music, power poses at the park bench finish line.", category: "Sports", contentFormat: "Reel (30-45s)", difficulty: "easy", tags: ["#WalkMontage", "#EveningSports"] },
  { title: "Explain Compound Interest Using Golgappas", constraint: "Use golgappas (pani puri) as a physical prop to explain how compound interest works — each golgappa represents a year of returns. Eat one at the end as \"dividend.\"", category: "Educational", contentFormat: "Short Video (30-45s)", difficulty: "medium", tags: ["#GolgappaEconomics", "#LearnByEating"] },
  { title: "Teach One English Idiom Using a Bollywood Scene", constraint: "Pick an English idiom. Find or recreate a Bollywood scene that demonstrates it. Show the idiom as text, then the scene, then the meaning.", category: "Educational", contentFormat: "Reel (30s)", difficulty: "easy", tags: ["#IdiomExplained", "#BollywoodTeacher"] },
  { title: "Write a 6-Word Horror Story on a Chai Glass", constraint: "Write a 6-word horror story on a paper napkin or the rim of a chai glass using a marker. Photograph it with the chai visible. Dark lighting preferred.", category: "Storytelling", contentFormat: "Photo Post", difficulty: "easy", tags: ["#6WordHorror", "#ChaiStories"] },
  { title: "Narrate Your Hostel Room Tour Like a Heritage Documentary", constraint: "Give a tour of your hostel/PG room, but narrate it like David Attenborough describing an ancient ruin: \"And here we see the fossilized remains of last night's Maggi...\"", category: "Storytelling", contentFormat: "Reel (45-60s)", difficulty: "medium", tags: ["#HostelTour", "#DocumentaryStyle"] },
  { title: "10 Seconds of Silence at Your Favorite Peaceful Spot", constraint: "Go to the most peaceful spot you know. Record 10 seconds of pure silence — no talking, no music overlay, no effects. Start with 3 seconds of black screen, then reveal.", category: "Spiritual", contentFormat: "Reel (15-20s)", difficulty: "easy", tags: ["#10SecondsOfSilence", "#PeacefulSpot"] },
  { title: "Film the Sunset and Add a Rumi/Kabir Quote Overlay", constraint: "Film a complete sunset. Add a single quote from Rumi, Kabir, or Thiruvalluvar as text overlay. No music — only ambient sounds. Attribute the quote in your caption.", category: "Spiritual", contentFormat: "Reel (15-30s)", difficulty: "easy", tags: ["#SunsetQuotes", "#KabirWisdom"] },
  { title: "Voice-Note Your Advice to Your 16-Year-Old Self", constraint: "Record an audio voice note speaking to your 16-year-old self. Film something visual while the voice plays. No face required. Keep it to exactly one piece of advice.", category: "Motivational", contentFormat: "Reel (30-45s)", difficulty: "easy", tags: ["#AdviceToMyself", "#DearYoungerMe"] },
  { title: "Film Your Hands Doing the Work You Love — No Face, No Voice", constraint: "Film a close-up of only your hands doing the work you're passionate about. No face, no voice. Add one text line: \"This is what I was made for.\" Add soft instrumental music.", category: "Motivational", contentFormat: "Reel (30-60s)", difficulty: "medium", tags: ["#HandsAtWork", "#SilentMotivation"] },
  { title: "Street Food ASMR — Only Sound, No Talking", constraint: "Visit any street food vendor. Film the cooking process up close — sizzling tawa, chopping, frying — capturing only sounds. Zero narration, zero music.", category: "Vlogger", contentFormat: "Reel (30-60s)", difficulty: "medium", tags: ["#StreetFoodASMR", "#CookingSounds"] },
  { title: "Rate 3 Random Shops on Your Street", constraint: "Walk down your street and review 3 shops in 15 seconds each — like a mini food/shop critic. Give each a rating out of 10 with a one-line verdict.", category: "Vlogger", contentFormat: "Reel (45-60s)", difficulty: "easy", tags: ["#ShopReview", "#StreetRatings"] },
  { title: "Shadow Play — Tell a Story Using Only Shadows", constraint: "Use sunlight or a single light source to create shadow art. Tell a micro-story in 3 shadow photos — beginning, middle, end. Post as a carousel.", category: "Photographer", contentFormat: "Photo Post / Carousel", difficulty: "hard", tags: ["#ShadowPlay", "#LightStory"] },
  { title: "\"Same Spot, Two Seasons\" — Photo Comparison Post", constraint: "Find or take a photo of a location you've previously photographed in a different season/weather. Post them side by side with only the season names as caption.", category: "Photographer", contentFormat: "Side-by-Side Photo Post", difficulty: "medium", tags: ["#SameSpot", "#SeasonShift"] },
  { title: "Indian IT Employee Inner Monologue Meme", constraint: "Create a meme showing the difference between what an Indian IT employee says in meetings vs what they're actually thinking. Must be in a 2-column format.", category: "Memes", contentFormat: "Image Post / Carousel", difficulty: "easy", tags: ["#ITLife", "#CorporateMemes"] },
  { title: "\"Things My Auto Driver Said Today\" — Quote Card", constraint: "Write down an actual memorable quote from your auto/cab driver on a minimal quote card. Use a clean font on a solid background. Post with the route.", category: "Memes", contentFormat: "Image Post", difficulty: "easy", tags: ["#AutoDriverWisdom", "#QuoteCard"] },
  { title: "Voice-Dub an Animal Video with Indian Uncle Commentary", constraint: "Find any viral animal clip. Dub it with an Indian uncle's voice and commentary in Hindi/your regional language. The uncle must give life advice based on the animal's behavior.", category: "Comedy", contentFormat: "Reel (15-30s)", difficulty: "easy", tags: ["#UncleCommentary", "#AnimalDub"] },
  { title: "Recreate a Childhood Game with Dramatic Slow-Mo", constraint: "Play a childhood game (stapoo/hopscotch, pittu garam, kho-kho) and film the most dramatic moment in slow motion. Add an epic action-movie soundtrack.", category: "Comedy", contentFormat: "Reel (30-60s)", difficulty: "medium", tags: ["#ChildhoodGames", "#EpicSloMo"] },
  { title: "Cover One Breaking Story in Your State in 30 Seconds", constraint: "Pick one real trending story in your state today. Deliver it as a 30-second news bulletin. Include: What happened, Where, Why it matters.", category: "News", contentFormat: "Reel (30s)", difficulty: "medium", tags: ["#StateNews", "#30SecBulletin"] },
  { title: "Kabaddi Move Breakdown — Slow-Mo Analysis", constraint: "Perform or recreate one kabaddi move. Film it in slow motion and add telestrator-style arrows/lines to break down the technique. Narrate in 2 sentences max.", category: "Sports", contentFormat: "Reel (30-45s)", difficulty: "medium", tags: ["#KabaddiBreakdown", "#SportsAnalysis"] },
  { title: "Explain the Indian Constitution Preamble Like a Rap", constraint: "Rap the Indian Constitution's Preamble. Keep every word intact — you can only add rhythm, beats, and flow. No changing or skipping words. Add text on screen.", category: "Educational", contentFormat: "Reel (45-60s)", difficulty: "hard", tags: ["#PreambleRap", "#ConstitutionDay"] },
  { title: "One Indian Freedom Fighter's Story in 45 Seconds", constraint: "Pick any Indian freedom fighter (not Gandhi or Nehru — someone lesser-known). Tell their story in exactly 45 seconds. End with one line about why they matter today.", category: "Educational", contentFormat: "Reel (45s)", difficulty: "medium", tags: ["#FreedomFighters", "#ForgottenHeroes"] },
  { title: "Describe Your Hometown to an Alien — 30 Seconds", constraint: "Imagine an alien just landed. You have 30 seconds to explain your hometown — the food, the people, the chaos. Use only 5 sentences.", category: "Storytelling", contentFormat: "Reel (30s)", difficulty: "easy", tags: ["#HometownGuide", "#AlienExplainer"] },
  { title: "Write a Micro-Poem on a Paper Plate and Film It", constraint: "Write a 4-line poem on a paper plate with a marker. Film a 10-second video of you writing the last line. Post the completed plate as the main image. Must be original.", category: "Storytelling", contentFormat: "Photo + Short Video", difficulty: "easy", tags: ["#PaperPlatePoetry", "#MicroPoem"] },
  { title: "Morning Aarti Sounds — No Video, Just Pure Audio Reel", constraint: "Record the sounds of a morning aarti, azaan, or prayer bell. Post it as a reel with a single static image. No music overlay, no transitions, no text.", category: "Spiritual", contentFormat: "Audio Reel (30-45s)", difficulty: "easy", tags: ["#MorningPrayer", "#PureAudio"] },
  { title: "\"What My Grandmother Taught Me\" — Photo + Caption", constraint: "Post a photo of your grandmother (or any elder who shaped you). Write a single-paragraph caption starting with \"She taught me...\" Keep it under 50 words.", category: "Spiritual", contentFormat: "Photo Post", difficulty: "easy", tags: ["#GrandmotherWisdom", "#ElderStories"] },
  { title: "Document Your First Small Win of the Day", constraint: "Before noon, post your first \"small win\" of the day — made the bed, finished a chapter, hit the gym. One photo + one sentence. Timestamp must be visible.", category: "Motivational", contentFormat: "Story / Post", difficulty: "easy", tags: ["#SmallWin", "#MorningMomentum"] },
  { title: "Film a 15-Second Transformation — Messy Desk to Clean Desk", constraint: "Film your messy desk for 3 seconds. Cut to black for 2 seconds. Reveal the clean desk for 5 seconds. Add a satisfying \"ding\" sound.", category: "Motivational", contentFormat: "Reel (15s)", difficulty: "easy", tags: ["#DeskTransformation", "#CleanDeskEnergy"] },
  { title: "Holi Color Splash in Slow Motion — Phone Only", constraint: "Film someone throwing Holi colors in slow motion using only your phone's slo-mo mode. The colors must be airborne in at least one frame. Single best clip only.", category: "Photographer", contentFormat: "Slow-Mo Video (15-30s)", difficulty: "medium", tags: ["#HoliSloMo", "#ColorSplash"] },
  { title: "Festival Lights Bokeh — No Editing App Allowed", constraint: "Capture a bokeh photo of festival lights. No editing apps allowed — use only your phone's native camera portrait mode or manual focus. Straight from camera to feed.", category: "Photographer", contentFormat: "Photo Post", difficulty: "medium", tags: ["#FestivalBokeh", "#NoCameraApp"] },
  { title: "\"Things Only [Your City] People Understand\" Carousel", constraint: "Create a 5-7 slide carousel of things only people from your city understand. Use photos you've taken yourself + short text overlays. Last slide: \"Tag someone who gets this.\"", category: "Memes", contentFormat: "Carousel (5-7 slides)", difficulty: "easy", tags: ["#OnlyInMyCity", "#CityMemes"] },
  { title: "React to Your Own Old Social Media Posts", constraint: "Screen-record your oldest social media posts. Film yourself reacting in real time with a split-screen. You must read at least 2 old posts aloud. Genuine cringe is the goal.", category: "Comedy", contentFormat: "Reel (30-60s)", difficulty: "easy", tags: ["#ThrowbackCringe", "#OldPostReaction"] },
  { title: "Explain Any Indian Festival to a 5-Year-Old in 30 Seconds", constraint: "Pick any Indian festival. Explain it as if talking to a 5-year-old. Use simple words only. Hold one prop related to the festival while speaking.", category: "Educational", contentFormat: "Reel (30s)", difficulty: "easy", tags: ["#FestivalExplained", "#KidFriendly"] },
  { title: "Film Your Chai-Making Process with Movie BGM", constraint: "Film your chai-making process from boiling water to first sip. Add a dramatically inappropriate movie background score — horror music for adding sugar, action music for stirring. No dialogue.", category: "Vlogger", contentFormat: "Reel (30-45s)", difficulty: "easy", tags: ["#ChaiCinema", "#DramaticChai"] },
  { title: "Create a Meme Using Only Your Pet's Expression", constraint: "Photograph your pet making a distinctive expression. Add a relatable situation as the meme caption. The pet's face IS the punchline. No stock pet images.", category: "Memes", contentFormat: "Image Post", difficulty: "easy", tags: ["#PetMemes", "#PetExpression"] },
  { title: "Voice-Over Your Daily Routine Like a Nature Documentary", constraint: "Film 3 mundane activities in your day. Add a David Attenborough-style voiceover in a hushed, reverent tone: \"And here we see the urban millennial in its natural habitat...\"", category: "Comedy", contentFormat: "Reel (30-60s)", difficulty: "medium", tags: ["#NatureDocumentary", "#DailyRoutine"] },
  { title: "\"What I Ordered vs What I Got\" — Local Restaurant Edition", constraint: "Order food from a local restaurant. Photograph the menu picture, then film the actual dish when it arrives. Do a dramatic side-by-side reveal. Rate the reality out of 10.", category: "Vlogger", contentFormat: "Reel (30s)", difficulty: "easy", tags: ["#OrderVsReality", "#FoodReview"] },
  { title: "Capture an Indian Sunset and Write a One-Line Caption", constraint: "Take a sunset photo. Write exactly one original sentence as the caption — no quotes, no hashtags in the caption text, no emojis. The single line must make the viewer feel something.", category: "Photographer", contentFormat: "Photo Post", difficulty: "easy", tags: ["#OneSentenceSunset", "#IndianSky"] },
  { title: "10-Second Fitness Challenge at Your Terrace", constraint: "Do as many push-ups, squats, or jumping jacks as you can in exactly 10 seconds on your terrace. Film with a timer visible on screen. Post your count and challenge followers.", category: "Sports", contentFormat: "Reel (15s)", difficulty: "easy", tags: ["#TerraceChallenge", "#10SecondFit"] },

  // ===== GLOBAL (32) =====
  { title: "Subway / Metro Timelapse — Rush Hour Edition", constraint: "Film a rush hour subway/metro journey using timelapse mode. The camera must not move — hold it steady in one position the entire ride. Add only one ambient music track.", category: "Vlogger", contentFormat: "Timelapse (30-60s)", difficulty: "medium", tags: ["#MetroTimelapse", "#RushHour"] },
  { title: "5 Things in My Bag — Flat Lay + 15s Voiceover", constraint: "Dump your bag on a flat surface. Arrange the top 5 items in a clean flat lay. Film a 15-second voiceover explaining each item in 3 seconds. No re-arranging for aesthetics.", category: "Lifestyle", contentFormat: "Reel (15-20s)", difficulty: "easy", tags: ["#WhatsInMyBag", "#FlatLay"] },
  { title: "Film Your City's Skyline — No Filter, Handheld Only", constraint: "Capture your city's skyline from the highest accessible point. Handheld only — no tripod, no stabilizer. Post the raw result with location tag. No filters or editing.", category: "Photographer", contentFormat: "Photo / Short Video", difficulty: "medium", tags: ["#SkylineRaw", "#CityFromAbove"] },
  { title: "Recreate a Famous Meme Template with Your Own Face", constraint: "Pick any classic meme template (Distracted Boyfriend, Drake Approving). Recreate it using yourself and friends/family. Must match the original framing as closely as possible.", category: "Memes", contentFormat: "Photo Post", difficulty: "easy", tags: ["#MemeRecreation", "#IAmTheMeme"] },
  { title: "\"Tell Me You're From [City] Without Telling Me\"", constraint: "In one continuous take, demonstrate 3 things that scream your city without ever saying the city's name. Let commenters guess. No text hints.", category: "Comedy", contentFormat: "Reel (15-30s)", difficulty: "easy", tags: ["#TellMeWithout", "#CityVibes"] },
  { title: "Film a Stranger's Random Act of Kindness (With Permission)", constraint: "Witness or create a small act of kindness in public. Film it (ask permission afterwards). Add a single text overlay at the end. No narration — let the footage speak.", category: "Storytelling", contentFormat: "Reel (30-60s)", difficulty: "medium", tags: ["#KindnessSpotted", "#HumanMoment"] },
  { title: "Cook a Dish in 60 Seconds — Jump-Cut Only", constraint: "Cook any dish from start to finish. Edit it into exactly 60 seconds using only jump cuts. No voiceover. Add recipe steps as text overlays.", category: "Vlogger", contentFormat: "Reel (60s)", difficulty: "medium", tags: ["#60SecondCook", "#JumpCutRecipe"] },
  { title: "Rooftop View vs Street View — Split-Screen Reel", constraint: "Film the same location from a rooftop/elevated position AND from street level. Create a split-screen reel showing both perspectives simultaneously.", category: "Photographer", contentFormat: "Reel (15-30s)", difficulty: "medium", tags: ["#DualPerspective", "#RooftopVsStreet"] },
  { title: "Rate Your City's Best Coffee in 30 Seconds", constraint: "Visit one coffee shop. Order their signature drink. Film a 30-second review: show the cup, take a sip on camera, give a rating out of 10. Must include the shop name.", category: "Vlogger", contentFormat: "Reel (30s)", difficulty: "easy", tags: ["#CoffeeReview", "#30SecondRate"] },
  { title: "\"My Morning in 10 Seconds\" — No Talking Allowed", constraint: "Film your entire morning routine compressed into exactly 10 seconds. One second per activity. No talking — only sounds and visuals.", category: "Lifestyle", contentFormat: "Reel (10-15s)", difficulty: "easy", tags: ["#10SecondMorning", "#NoTalkingChallenge"] },
  { title: "Film a Complete Stranger's Outfit and Compliment Them", constraint: "(With permission) approach someone whose outfit you genuinely admire. Film a 15-second interview: ask where one specific piece is from. Must include their reaction.", category: "Comedy", contentFormat: "Reel (15-30s)", difficulty: "medium", tags: ["#StreetStyle", "#OutfitCheck"] },
  { title: "Teach One Word in Your Native Language — Explain It Badly", constraint: "Pick one untranslatable word from your native language. Explain it as badly and hilariously as possible in English first, then give the real meaning.", category: "Educational", contentFormat: "Reel (15-20s)", difficulty: "easy", tags: ["#ExplainItBadly", "#LanguageFun"] },
  { title: "Speed-Draw a Self-Portrait in 30 Seconds", constraint: "Set a visible 30-second timer. Draw a self-portrait from scratch. Film the entire process in real time. Post the final drawing next to an actual selfie for comparison.", category: "Creative", contentFormat: "Reel (30-45s)", difficulty: "medium", tags: ["#SpeedDraw", "#30SecPortrait"] },
  { title: "Film Your Pet's Reaction to a New Sound", constraint: "Play a sound your pet has never heard before. Film their reaction in one continuous take. The camera must stay on the pet the entire time.", category: "Comedy", contentFormat: "Reel (15-30s)", difficulty: "easy", tags: ["#PetReaction", "#NewSoundTest"] },
  { title: "Dramatic Zoom Into the Most Boring Object Near You", constraint: "Pick the most boring object within arm's reach. Film a 10-second dramatic zoom into it with intense music. Add a fake documentary title card at the end.", category: "Comedy", contentFormat: "Reel (10-15s)", difficulty: "easy", tags: ["#DramaticZoom", "#BoringObject"] },
  { title: "Create a \"Get Ready With Me\" Using Only Items on Your Desk", constraint: "Do a GRWM but use only items on your desk as fake beauty products — a stapler as a \"contour tool,\" a sticky note as a \"face mask.\" Play it completely straight.", category: "Lifestyle", contentFormat: "Reel (30-60s)", difficulty: "medium", tags: ["#DeskGRWM", "#FakeBeautyRoutine"] },
  { title: "Photograph Your Breakfast Like a Magazine Cover", constraint: "Style and photograph your regular breakfast to look like a food magazine cover. Use natural light only. Add a magazine-style title overlay.", category: "Photographer", contentFormat: "Photo Post", difficulty: "medium", tags: ["#BreakfastMagazine", "#FoodStyling"] },
  { title: "Film a 360° Spin at the Most Aesthetic Spot Near You", constraint: "Find the most visually beautiful spot within 500 meters. Do one slow 360° spin holding your phone outward. Post the raw unedited footage. One continuous take.", category: "Creative", contentFormat: "Reel (10-15s)", difficulty: "easy", tags: ["#360Spin", "#AestheticSpot"] },
  { title: "Explain Your Job to a 5-Year-Old — 20 Seconds Max", constraint: "Explain what you do for work as if talking to a 5-year-old. Only simple words. No jargon. Exactly 20 seconds. End with \"Does that make sense?\"", category: "Educational", contentFormat: "Reel (20s)", difficulty: "easy", tags: ["#ExplainMyJob", "#SimpleWords"] },
  { title: "\"Pack My Bag\" ASMR — Satisfying Close-Ups Only", constraint: "Film yourself packing a bag. All shots must be extreme close-ups — zippers, items being placed, pockets being sealed. No wide shots. No talking. Only sounds of packing.", category: "Lifestyle", contentFormat: "Reel (30-45s)", difficulty: "medium", tags: ["#PackMyBag", "#SatisfyingASMR"] },
  { title: "Show Your Workspace Setup — 15s Tour, No Words", constraint: "Film a slow pan across your entire workspace in exactly 15 seconds. No talking, no text overlays — just the visual and ambient sound.", category: "Lifestyle", contentFormat: "Reel (15s)", difficulty: "easy", tags: ["#WorkspaceSetup", "#DeskTour"] },
  { title: "\"Things I Googled This Week\" — Screen Record Montage", constraint: "Screen-record your Google search history (delete anything private first). Show 5-7 of the weirdest/funniest searches as a montage. Add a reaction face in a corner overlay.", category: "Comedy", contentFormat: "Reel (30s)", difficulty: "easy", tags: ["#GoogleHistory", "#WeirdSearches"] },
  { title: "Shoot a Cinematic B-Roll of an Everyday Task", constraint: "Film an everyday task with cinematic B-roll techniques — rack focus, slow pans, close-ups. Must include at least 3 different angles. Add a moody instrumental track.", category: "Photographer", contentFormat: "Reel (30-45s)", difficulty: "medium", tags: ["#CinematicBRoll", "#EverydayCinema"] },
  { title: "Walk Into Frame with a Plot Twist Caption", constraint: "Set up your phone filming an empty frame. Walk in casually. A text caption appears with an unexpected plot twist about your day. Hold a reaction for 3 seconds.", category: "Comedy", contentFormat: "Reel (10-15s)", difficulty: "easy", tags: ["#PlotTwist", "#CaptionComedy"] },
  { title: "Create a Stop-Motion Using Sticky Notes", constraint: "Create a simple stop-motion animation using only sticky notes on a flat surface. Minimum 20 frames. Tell a micro-story.", category: "Creative", contentFormat: "Reel (15-30s)", difficulty: "hard", tags: ["#StopMotion", "#StickyNoteArt"] },
  { title: "Film a \"Tiny World\" Video Using Forced Perspective", constraint: "Use forced perspective to make a small object look giant or a large object look tiny. One continuous shot — no VFX. The illusion must be convincing.", category: "Creative", contentFormat: "Reel (15-30s)", difficulty: "hard", tags: ["#ForcedPerspective", "#TinyWorld"] },
  { title: "Side-by-Side: \"How People See My Job vs Reality\"", constraint: "Create a split-screen reel. Left side: the glamorous version of your job. Right side: your actual reality. Sync both sides to the same beat drop.", category: "Comedy", contentFormat: "Reel (15-30s)", difficulty: "easy", tags: ["#JobExpectation", "#VsReality"] },
  { title: "Record a Voiceover for the Most Mundane Clip on Your Phone", constraint: "Find the most boring video in your camera roll. Add an intense voiceover as if it's a high-stakes documentary or action movie trailer.", category: "Comedy", contentFormat: "Reel (15-30s)", difficulty: "easy", tags: ["#EpicVoiceover", "#MundaneContent"] },
  { title: "Capture a Reflection Photo — Only Puddles, Glass, or Mirrors", constraint: "Photograph a reflection using a puddle, glass surface, or mirror. The reflection must show a recognizable subject. No digital mirroring or editing.", category: "Photographer", contentFormat: "Photo Post", difficulty: "medium", tags: ["#ReflectionPhoto", "#MirrorWorld"] },
  { title: "\"One Thing I Learned This Week\" — Whiteboard Explainer", constraint: "Write one thing you learned this week on a whiteboard, paper, or window. Film yourself explaining it in 30 seconds. Erase/cross it out at the end.", category: "Educational", contentFormat: "Reel (30-45s)", difficulty: "easy", tags: ["#WeeklyLesson", "#WhiteboardExplainer"] },
  { title: "Transition Video: Walk Through a Door Into a New Outfit", constraint: "Film yourself walking toward a door in one outfit. Cut to the other side in a completely different outfit. Camera position must not move between cuts.", category: "Creative", contentFormat: "Reel (10-15s)", difficulty: "medium", tags: ["#DoorTransition", "#OutfitChange"] },
  { title: "Film Your Window View at Three Different Times of Day", constraint: "Photograph or film your window view at morning, afternoon, and evening/night. Same exact framing each time. Post as a carousel or 3-shot reel.", category: "Photographer", contentFormat: "Carousel / Reel", difficulty: "medium", tags: ["#WindowView", "#TimesOfDay"] },

  // ===== SOCIAL — NORMAL USERS (50) =====
  { title: "Post a Selfie with Zero Filter and Zero Caption", constraint: "Take a selfie right where you are. No filter, no caption, no emoji, no sticker. Post it completely raw. The confidence IS the content.", category: "Social", contentFormat: "Photo Post", difficulty: "easy", tags: ["#RawSelfie", "#NoFilter"] },
  { title: "Drop a Controversial Food Opinion — No Defending It", constraint: "Post your most controversial food take. One sentence max. Do NOT reply to any comments for at least 1 hour. Walk away and let the chaos unfold.", category: "Social", contentFormat: "Text Post", difficulty: "easy", tags: ["#FoodTake", "#ControversialOpinion"] },
  { title: "Show the 3rd Photo in Your Camera Roll — No Cheating", constraint: "Open your camera roll. Count to the 3rd photo. Post it immediately — no scrolling, no swapping, no cropping. Caption: \"3rd photo, no context.\"", category: "Social", contentFormat: "Photo Post", difficulty: "easy", tags: ["#CameraRollChallenge", "#NoContext"] },
  { title: "Post Your Lock Screen and Rate It 1-10", constraint: "Screenshot your current phone lock screen. Post it with an honest 1-10 self-rating. No changing it beforehand.", category: "Social", contentFormat: "Photo Post", difficulty: "easy", tags: ["#LockScreenReveal", "#RateYourself"] },
  { title: "Ask a Friend to Pick Your Next Profile Picture", constraint: "DM a friend 3 random photos of yourself. Tell them: \"Pick my new PFP — you have 10 seconds.\" Screenshot their reply. Post the chosen photo as your actual profile picture.", category: "Social", contentFormat: "Photo Post + Screenshot", difficulty: "easy", tags: ["#PFPChallenge", "#FriendPick"] },
  { title: "Post a Throwback Childhood Photo — Tag an Old Friend", constraint: "Dig out a real childhood photo. Post it with zero caption except tagging one friend from that era. Let the photo do the talking.", category: "Social", contentFormat: "Photo Post", difficulty: "easy", tags: ["#ThrowbackPhoto", "#ChildhoodMemories"] },
  { title: "Share Your Current Real-Time View — Zero Staging", constraint: "Right now, wherever you are — snap a photo of what's directly in front of you. No tidying up. Post it within 30 seconds of taking it.", category: "Social", contentFormat: "Photo Post / Story", difficulty: "easy", tags: ["#RealTimeView", "#NoStaging"] },
  { title: "\"Two Truths and a Lie\" — Post and Let Followers Guess", constraint: "Write 3 statements about yourself — 2 true, 1 false. Post them numbered. Do NOT reveal the answer for at least 6 hours.", category: "Social", contentFormat: "Text Post / Story", difficulty: "easy", tags: ["#TwoTruthsOneLie", "#GuessGame"] },
  { title: "Screenshot Your Most-Played Song and Explain Why", constraint: "Screenshot your #1 most-played song. Post it with exactly 2 sentences explaining why this song is on repeat. No more, no less.", category: "Social", contentFormat: "Photo + Text Post", difficulty: "easy", tags: ["#MostPlayedSong", "#MusicTaste"] },
  { title: "Post a Photo of Your Shoes Right Now — No Context", constraint: "Look down at your feet right now. Photograph your shoes exactly as they are. Post with zero caption, zero context.", category: "Social", contentFormat: "Photo Post", difficulty: "easy", tags: ["#ShoesRightNow", "#NoCaption"] },
  { title: "Drop Your Unpopular Movie Opinion in One Sentence", constraint: "Post your most unpopular movie opinion in exactly one sentence. Do not elaborate. Do not reply. Let the internet argue.", category: "Social", contentFormat: "Text Post", difficulty: "easy", tags: ["#UnpopularOpinion", "#MovieTake"] },
  { title: "Share the Last Photo You Sent to a Friend (SFW Only)", constraint: "Open your most recent chat. Find the last photo YOU sent. Post it publicly with the caption: \"Last photo I sent a friend.\"", category: "Social", contentFormat: "Photo Post", difficulty: "easy", tags: ["#LastPhotoSent", "#ChatReveal"] },
  { title: "Rate Your Own Cooking with Brutal Honesty — Photo Required", constraint: "Photograph whatever you cooked most recently. Rate it out of 10 with brutal self-honesty. No flattering angles — show the reality.", category: "Social", contentFormat: "Photo + Text Post", difficulty: "easy", tags: ["#CookingHonesty", "#FoodRating"] },
  { title: "Post a 10-Second Video of the Sound Around You Right Now", constraint: "Hit record and capture 10 seconds of whatever sounds surround you right now. No talking over it. Post the raw audio-visual clip.", category: "Social", contentFormat: "Video (10s)", difficulty: "easy", tags: ["#SoundAroundMe", "#10Seconds"] },
  { title: "Share a Compliment You Received That Stuck With You", constraint: "Write out one specific compliment someone gave you that you still think about. Keep it under 30 words.", category: "Social", contentFormat: "Text Post / Story", difficulty: "easy", tags: ["#ComplimentsThatStuck", "#Wholesome"] },
  { title: "\"Show Me Your Fridge\" — Open It, Snap It, Post It", constraint: "Open your fridge, take one photo with the door open. No rearranging. Post it as-is. Caption: just the number of items visible.", category: "Social", contentFormat: "Photo Post", difficulty: "easy", tags: ["#FridgeReveal", "#ShowMeYourFridge"] },
  { title: "Write a 1-Star Review of Your Own Life", constraint: "Write a dramatic, funny 1-star review of your own life as if you're a disappointed customer. Keep it under 50 words.", category: "Social", contentFormat: "Text Post", difficulty: "easy", tags: ["#1StarReview", "#LifeReview"] },
  { title: "Post a Photo of What You're About to Eat — Raw, Unfiltered", constraint: "Photograph your next meal the moment it's in front of you. No styling, no angle optimization. The overhead phone snap you'd normally NOT post — that's the one.", category: "Social", contentFormat: "Photo Post", difficulty: "easy", tags: ["#RealFood", "#Unfiltered"] },
  { title: "Share the Worst Photo of Yourself on Your Phone", constraint: "Scroll through your gallery and find the worst, most unflattering photo of yourself. Post it. Caption: \"You're welcome.\"", category: "Social", contentFormat: "Photo Post", difficulty: "easy", tags: ["#WorstPhoto", "#Confidence"] },
  { title: "\"My Hidden Talent\" — Prove It in 10 Seconds", constraint: "Film yourself demonstrating a weird or hidden talent in exactly 10 seconds — pen spinning, tongue tricks, speed-stacking. No intro, no explanation.", category: "Social", contentFormat: "Video (10s)", difficulty: "easy", tags: ["#HiddenTalent", "#10SecondProof"] },
  { title: "Post Your Most Used Emoji and Explain Your Personality", constraint: "Check your most-used emoji. Post it with a 1-sentence personality analysis based on that emoji. Be brutally honest.", category: "Social", contentFormat: "Text Post / Story", difficulty: "easy", tags: ["#EmojiPersonality", "#MostUsedEmoji"] },
  { title: "Take a Photo of the Sky Right Now and Write One Word", constraint: "Step outside or look out a window. Photograph the sky directly above you. Caption: one single word that describes how it makes you feel.", category: "Social", contentFormat: "Photo Post", difficulty: "easy", tags: ["#SkyNow", "#OneWord"] },
  { title: "Share a Screenshot of Your Screen Time — No Judgment", constraint: "Screenshot your weekly screen time report. Post it uncropped — total hours, top apps, everything visible. No shame. No caption.", category: "Social", contentFormat: "Screenshot Post", difficulty: "easy", tags: ["#ScreenTimeExpose", "#DigitalReality"] },
  { title: "Post Your Handwriting — Write \"Hello\" on Paper", constraint: "Write the word \"Hello\" on any piece of paper with a pen. Photograph it. Post with no editing. Let people judge your handwriting.", category: "Social", contentFormat: "Photo Post", difficulty: "easy", tags: ["#HandwritingReveal", "#HelloChallenge"] },
  { title: "Drop the Name of a Song That Makes You Cry — No Explanation", constraint: "Post the title and artist of one song that genuinely makes you emotional. No explanation, no backstory. Just the song name. Let it sit.", category: "Social", contentFormat: "Text Post", difficulty: "easy", tags: ["#SongThatMakesMeCry", "#MusicFeels"] },
  { title: "Film Your Pet Doing Absolutely Nothing for 5 Seconds", constraint: "Point your camera at your pet. Film them doing literally nothing for exactly 5 seconds. No calling their name, no treats, no tricks.", category: "Social", contentFormat: "Video (5s)", difficulty: "easy", tags: ["#PetDoingNothing", "#5SecondPet"] },
  { title: "Share a Childhood Comfort Food and the Memory Behind It", constraint: "Post a photo of a comfort food from your childhood. Write exactly 2 sentences: what the food is and one specific memory tied to it.", category: "Social", contentFormat: "Photo + Text Post", difficulty: "easy", tags: ["#ComfortFood", "#ChildhoodTaste"] },
  { title: "Post the View From Your Window — Caption: Just One Emoji", constraint: "Photograph the view from your nearest window right now. Caption: one emoji only. No words, no hashtags in the caption.", category: "Social", contentFormat: "Photo Post", difficulty: "easy", tags: ["#WindowView", "#OneEmojiCaption"] },
  { title: "\"What's in My Pocket Right Now?\" — Post It All", constraint: "Empty your pockets onto a flat surface. Photograph everything laid out. Post with a count of total items as the only caption.", category: "Social", contentFormat: "Photo Post", difficulty: "easy", tags: ["#PocketDump", "#WhatsInMyPocket"] },
  { title: "Share the Last Meme You Saved — No Context", constraint: "Go to your saved memes. Post the most recent one you saved with absolutely zero context or commentary. No caption.", category: "Social", contentFormat: "Image Post", difficulty: "easy", tags: ["#LastMemeSaved", "#NoContext"] },
  { title: "Post a Photo of Your Current Outfit — Rate Yourself 1-10", constraint: "Take a full-body mirror photo of what you're wearing right now. Rate your own outfit 1-10 with brutal honesty. If you're in pajamas at 3 PM, own that 2/10.", category: "Social", contentFormat: "Photo Post", difficulty: "easy", tags: ["#OOTD", "#SelfRate"] },
  { title: "Drop an Honest 1-Sentence Review of the Last Thing You Watched", constraint: "Post a 1-sentence review of the last movie, series, or YouTube video you watched. Name it. Be honest. No spoilers. One sentence only.", category: "Social", contentFormat: "Text Post", difficulty: "easy", tags: ["#1SentenceReview", "#WhatIWatched"] },
  { title: "Film 3 Seconds of Your Walk Right Now — No Stopping", constraint: "Start walking. Film exactly 3 seconds mid-stride. Don't stop walking, don't pose. Post the clip exactly as captured.", category: "Social", contentFormat: "Video (3s)", difficulty: "easy", tags: ["#3SecondWalk", "#InMotion"] },
  { title: "Post a Close-Up of Something on Your Desk — Let Followers Guess", constraint: "Get as close as your camera allows to one random object on your desk. Post the extreme close-up. Caption: \"What is this?\" Reveal after 3 hours.", category: "Social", contentFormat: "Photo Post", difficulty: "easy", tags: ["#CloseUpMystery", "#GuessTheObject"] },
  { title: "Share the Oldest Photo on Your Phone", constraint: "Scroll all the way to the very first photo on your phone. Post it with only the date as caption. No explanation.", category: "Social", contentFormat: "Photo Post", difficulty: "easy", tags: ["#OldestPhoto", "#PhoneArchive"] },
  { title: "\"If I Could Only Eat One Meal Forever\" — Name It", constraint: "Name the one meal you'd eat forever if you had no other choice. Post a photo or describe it in one sentence. No runner-ups. Final answer only.", category: "Social", contentFormat: "Text Post / Photo Post", difficulty: "easy", tags: ["#OneMealForever", "#FoodChoice"] },
  { title: "Post a Photo Where You Look Nothing Like Yourself", constraint: "Find a photo where you look completely different from how people usually see you. Post it next to a normal photo for contrast.", category: "Social", contentFormat: "Photo Post", difficulty: "easy", tags: ["#NotMyself", "#PhotoContrast"] },
  { title: "Share Your Browser Tabs Right Now — No Closing First", constraint: "Screenshot your current browser showing all open tabs. Do NOT close any first. Post the raw screenshot. Caption: just the tab count number.", category: "Social", contentFormat: "Screenshot Post", difficulty: "easy", tags: ["#TabReveal", "#BrowserChaos"] },
  { title: "Film Yourself Saying One Nice Thing About a Stranger You Saw Today", constraint: "Look into your camera and say one genuinely kind observation about a stranger you noticed today. Keep it under 15 seconds.", category: "Social", contentFormat: "Video (10-15s)", difficulty: "easy", tags: ["#StrangerKindness", "#GoodVibes"] },
  { title: "Post the Last Thing You Bought Online — Was It Worth It?", constraint: "Photograph the last item you received from an online order. Rate it: \"Worth it\" or \"Not worth it\" — no middle ground.", category: "Social", contentFormat: "Photo + Text Post", difficulty: "easy", tags: ["#OnlineShopping", "#WorthItOrNot"] },
  { title: "Share Your Morning Alarm Time — Expose Yourself", constraint: "Screenshot your alarm app showing your actual wake-up alarms. Post it uncropped — all the snoozed alarms, everything. No hiding.", category: "Social", contentFormat: "Screenshot Post", difficulty: "easy", tags: ["#AlarmExpose", "#MorningTruth"] },
  { title: "\"My Go-To Order\" — Share It and Let Followers Judge", constraint: "Share your go-to order at any restaurant or café. Be specific. Let followers rate your taste.", category: "Social", contentFormat: "Text Post / Photo", difficulty: "easy", tags: ["#GoToOrder", "#JudgeMyTaste"] },
  { title: "Post a Photo of Your Keys — Judging Keychains Only", constraint: "Lay your keys on a flat surface. Photograph them. Caption: \"Rate my keychains.\"", category: "Social", contentFormat: "Photo Post", difficulty: "easy", tags: ["#KeychainJudgment", "#ShowYourKeys"] },
  { title: "Film the First 5 Seconds After You Open Your Front Door", constraint: "Stand behind your front door with camera rolling. Open it and film the first 5 seconds of whatever is outside. Post the raw clip.", category: "Social", contentFormat: "Video (5s)", difficulty: "easy", tags: ["#FrontDoorView", "#First5Seconds"] },
  { title: "Drop a Quote That Lives Rent-Free in Your Head", constraint: "Share one quote that you think about at least once a week. Post it as plain text. Attribute it if you can. No commentary.", category: "Social", contentFormat: "Text Post / Image", difficulty: "easy", tags: ["#RentFreeQuote", "#LivesInMyHead"] },
  { title: "Share a Photo of Your Bookshelf (or Lack of One)", constraint: "Photograph your bookshelf, book stack, or the empty corner where books should be. Post with the count of books visible.", category: "Social", contentFormat: "Photo Post", difficulty: "easy", tags: ["#BookshelfReveal", "#ShowYourBooks"] },
  { title: "\"What I Actually Look Like at Home\" — No Posing", constraint: "Take a photo of yourself exactly as you look right now at home. No fixing anything. Set a 3-second timer so there's no posing.", category: "Social", contentFormat: "Photo Post / Selfie", difficulty: "easy", tags: ["#AtHomeRealness", "#NoPosing"] },
  { title: "Post Your Notes App — Show the First Visible Note", constraint: "Open your Notes app. Screenshot the first note visible. Post it. People's Notes apps are unhinged — lean into it.", category: "Social", contentFormat: "Screenshot Post", difficulty: "easy", tags: ["#NotesAppExpose", "#PhoneSecrets"] },
  { title: "Film Your Reaction to a Random Song on Shuffle — First 10 Seconds", constraint: "Set your music library to shuffle. Hit play and simultaneously start recording your face. Film your genuine reaction for 10 seconds. No skipping, no redos.", category: "Social", contentFormat: "Video (10-15s)", difficulty: "medium", tags: ["#ShuffleReaction", "#MusicSurprise"] },
  { title: "Share a Photo of Something You're Proud of — No Explaining Why", constraint: "Post one photo of something that makes you genuinely proud. No caption explaining it. Let the image carry the weight.", category: "Social", contentFormat: "Photo Post", difficulty: "easy", tags: ["#ProudMoment", "#NoExplanation"] },
];

/**
 * The creator id every seeded challenge carries. Exported so the UI can recognise
 * the official catalog without re-typing the string — ChallengeDetailView uses it
 * to decide whether its creator badge may say "Official SocialOP".
 */
export const SOCIALOP_CREATOR_ID = 'usr_socialop_official';

const SOCIALOP_CREATOR = {
  id: SOCIALOP_CREATOR_ID,
  name: 'SocialOP',
  handle: '@socialop',
  avatar: '🌐',
};

export function generateSeedChallenges(): Challenge[] {
  // 1. Generate the Official 100 SocialOP Challenges (70 India-focused + 30 Global-focused)
  const officialChallenges: Challenge[] = OFFICIAL_100_CHALLENGES.map((def) => {
    const numStr = def.num.toString().padStart(3, '0');
    return {
      id: `ch_official_${numStr}`,
      title: def.title,
      description: def.constraint,
      platform: 'universal' as const,
      contentType: def.contentFormat,
      category: def.category,
      difficulty: def.difficulty,
      estimatedTime: def.difficulty === 'hard' ? '15 min' : def.difficulty === 'medium' ? '10 min' : '5 min',
      creatorId: SOCIALOP_CREATOR.id,
      creatorName: SOCIALOP_CREATOR.name,
      creatorHandle: SOCIALOP_CREATOR.handle,
      creatorAvatar: SOCIALOP_CREATOR.avatar,
      status: 'published' as const,
      acceptedCount: 0,
      activeCount: 0,
      completedCount: 0,
      dumpedCount: 0,
      createdAt: new Date(Date.now() - (120 - def.num) * 60000).toISOString(),
      isAiGenerated: false,
      // Index-derived curation, not a measurement, and deliberately left as-is:
      // the ranking engine reads this flag (qualityScoreService boosts
      // growthVelocity to 0.92 for it), so changing the rule would move For You
      // ordering. §4 fixed the UI that *called* these trending instead.
      isTrending: def.num <= 18,
      instructions: [
        def.constraint,
        'Core Rule: Record or shoot fresh original content specifically for this challenge (no old reused posts).',
        'Publish on any supported platform (TikTok, Instagram Reels, YouTube Shorts, X).',
        // Was "...URL, platform format, and completion timing relative to
        // acceptance". No timing check exists anywhere — not in
        // verificationService and not in the verify-proof Edge Function, which
        // only matches the host against the platform rules. The claim is gone
        // rather than reworded, because there was nothing behind it.
        'Submit your public link: SocialOP verifies the URL and the platform format.',
        ...(def.tags.length > 0 ? [`Recommended tags: ${def.tags.join(' ')}`] : [])
      ],
    };
  });

  // 2. Add non-duplicate existing catalog challenges (deduplicate against the official 100)
  const officialTitlesSet = new Set(
    OFFICIAL_100_CHALLENGES.map(o => o.title.toLowerCase().replace(/[^a-z0-9]/g, ''))
  );

  const existingCatalog: Challenge[] = SEED_CHALLENGES
    .filter(seed => {
      const cleanTitle = seed.title.toLowerCase().replace(/[^a-z0-9]/g, '');
      return !officialTitlesSet.has(cleanTitle);
    })
    .map((seed, index) => {
      const num = (index + 101).toString().padStart(3, '0');
      return {
        id: `ch_seed_${num}`,
        title: seed.title,
        description: seed.constraint,
        platform: 'universal' as const,
        contentType: mapContentType(seed.contentFormat),
        category: mapCategory(seed.category),
        difficulty: seed.difficulty,
        estimatedTime: seed.difficulty === 'hard' ? '15 min' : seed.difficulty === 'medium' ? '10 min' : '5 min',
        creatorId: SOCIALOP_CREATOR.id,
        creatorName: SOCIALOP_CREATOR.name,
        creatorHandle: SOCIALOP_CREATOR.handle,
        creatorAvatar: SOCIALOP_CREATOR.avatar,
        status: 'published' as const,
        acceptedCount: 0,
        activeCount: 0,
        completedCount: 0,
        dumpedCount: 0,
        createdAt: new Date(Date.now() - (SEED_CHALLENGES.length - index) * 60000).toISOString(),
        isAiGenerated: false,
        isTrending: false,
        instructions: [
          seed.constraint,
          'Core Rule: Create original content following the specified constraint.',
          'Post on any social platform of your choice (TikTok, Instagram, YouTube Shorts, X).',
          'Copy the published URL and submit here to verify.',
          ...(seed.tags.length > 0 ? [`Recommended tags: ${seed.tags.join(' ')}`] : [])
        ],
      };
    });

  return [...officialChallenges, ...existingCatalog];
}
