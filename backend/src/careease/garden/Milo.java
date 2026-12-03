package careease.garden;

/**
 * Milo, the little forest companion. Java decides what Milo says and how Milo looks (HAPPY, SAD, CALM, EXCITED,
 * SLEEPING); the browser only animates it. Each moment has a few different lines so Milo does not sound robotic.
 * Milo is a friendly companion, never a counsellor: no line diagnoses or gives treatment advice.
 */
public final class Milo {
    public static final String HAPPY = "HAPPY", SAD = "SAD", CALM = "CALM", EXCITED = "EXCITED", SLEEPING = "SLEEPING";

    /** Moment key, Milo's look, then lines: each line is {en, ms, zh, ta}. */
    private static final Object[][] MOMENTS = {
        {"WELCOME", HAPPY, new String[][] {
            {"Hey! I'm happy you're here. How is your heart feeling today?", "Hai! Saya gembira awak di sini. Bagaimana hati awak hari ini?",
                "嘿！很高兴你来了。今天你的心情怎么样？", "வணக்கம்! நீங்கள் வந்தது எனக்கு மகிழ்ச்சி. இன்று உங்கள் மனம் எப்படி இருக்கிறது?"},
            {"Welcome back to our garden. Take your time, there's no rush here.", "Selamat kembali ke taman kita. Ambil masa, tiada tergesa-gesa di sini.",
                "欢迎回到我们的花园。慢慢来，这里不用着急。", "நம் தோட்டத்துக்கு மீண்டும் வருக. நேரம் எடுத்துக்கொள்ளுங்கள், இங்கே அவசரம் இல்லை."},
            {"Oh, hello! The flowers and I were hoping you'd visit.", "Oh, hai! Saya dan bunga-bunga berharap awak datang.",
                "哦，你好！花儿和我都盼着你来呢。", "ஓ, வணக்கம்! நானும் பூக்களும் நீங்கள் வருவீர்கள் என்று காத்திருந்தோம்."},
        }},
        {"RETURN", HAPPY, new String[][] {
            {"It's so nice to see you again. The garden kept everything safe for you.", "Seronok jumpa awak lagi. Taman ini menjaga semuanya untuk awak.",
                "又见到你真好。花园把一切都为你留着呢。", "உங்களை மீண்டும் பார்ப்பது மகிழ்ச்சி. தோட்டம் எல்லாவற்றையும் உங்களுக்காகப் பாதுகாத்தது."},
        }},
        {"NIGHT", SLEEPING, new String[][] {
            {"Mmm... it's late. I was dozing under the tree. Stay as long as you like.", "Mmm... dah lewat. Saya terlelap bawah pokok. Duduklah selama mana awak suka.",
                "嗯……很晚了，我在树下打了个盹。你想待多久都可以。", "ம்ம்... நேரமாகிவிட்டது. மரத்தடியில் தூங்கிக்கொண்டிருந்தேன். விரும்பும் வரை இருங்கள்."},
        }},
        {"HAPPY", HAPPY, new String[][] {
            {"That's wonderful! I love seeing you smile. What made today bright?", "Bagusnya! Saya suka lihat awak senyum. Apa yang menceriakan hari ini?",
                "太好了！我喜欢看到你笑。今天是什么让你开心？", "அருமை! நீங்கள் சிரிப்பதைப் பார்க்க பிடிக்கும். இன்று எது மகிழ்ச்சி தந்தது?"},
            {"Yay! Let's keep a little of this happiness in the garden.", "Yay! Mari simpan sedikit kegembiraan ini dalam taman.",
                "耶！让我们把这份开心留一点在花园里吧。", "ஆஹா! இந்த மகிழ்ச்சியில் கொஞ்சம் தோட்டத்தில் வைத்துக்கொள்வோம்."},
        }},
        {"CALM", CALM, new String[][] {
            {"A calm day is a gift. Let's enjoy the quiet together.", "Hari yang tenang ialah hadiah. Mari nikmati ketenangan bersama.",
                "平静的一天是一份礼物。我们一起享受这份安静吧。", "அமைதியான நாள் ஒரு பரிசு. இந்த அமைதியை ஒன்றாக அனுபவிப்போம்."},
            {"I feel peaceful too. Listen... the leaves are whispering.", "Saya pun rasa tenang. Dengar... daun-daun sedang berbisik.",
                "我也觉得很平静。听……叶子在轻声说话。", "எனக்கும் அமைதியாக இருக்கிறது. கேளுங்கள்... இலைகள் கிசுகிசுக்கின்றன."},
        }},
        {"OKAY", CALM, new String[][] {
            {"Okay is perfectly fine. Not every day needs to be special.", "Biasa-biasa pun tak apa. Tak semua hari perlu istimewa.",
                "还好也完全没问题。不是每一天都要很特别。", "பரவாயில்லை என்பதும் சரிதான். எல்லா நாளும் சிறப்பாக இருக்க வேண்டியதில்லை."},
            {"Thanks for telling me. I'm here if you want to do something gentle.", "Terima kasih beritahu saya. Saya ada jika awak mahu buat sesuatu yang lembut.",
                "谢谢你告诉我。如果你想做点轻松的事，我在这里。", "சொன்னதற்கு நன்றி. மென்மையான ஏதாவது செய்ய விரும்பினால் நான் இங்கே இருக்கிறேன்."},
        }},
        {"STRESSED", SAD, new String[][] {
            {"Looks like today has been a little overwhelming. Would you like to slow down for a moment?", "Nampaknya hari ini agak berat. Mahu perlahan sekejap?",
                "看起来今天有点让人喘不过气。要不要一起慢下来一会儿？", "இன்று கொஞ்சம் அதிகமாக இருந்தது போலிருக்கிறது. சற்று நிதானிக்க விரும்புகிறீர்களா?"},
            {"Looks like you've had a difficult day. Want to take a little break together?", "Nampaknya hari awak sukar. Mahu berehat sekejap bersama?",
                "看起来你今天过得不容易。要不要我们一起休息一下？", "உங்களுக்குக் கடினமான நாள் போலிருக்கிறது. ஒன்றாகச் சிறு ஓய்வு எடுப்போமா?"},
        }},
        {"SAD", SAD, new String[][] {
            {"That's okay. You don't have to feel happy all the time. I'm here with you.", "Tak apa. Awak tak perlu gembira sepanjang masa. Saya ada bersama awak.",
                "没关系。你不需要一直开心。我在这里陪着你。", "பரவாயில்லை. எப்போதும் மகிழ்ச்சியாக இருக்க வேண்டியதில்லை. நான் உங்களுடன் இருக்கிறேன்."},
            {"Thank you for sharing that with me. We can just sit together for a while.", "Terima kasih berkongsi dengan saya. Kita boleh duduk bersama sekejap.",
                "谢谢你愿意告诉我。我们可以就这样一起坐一会儿。", "என்னிடம் பகிர்ந்ததற்கு நன்றி. சிறிது நேரம் ஒன்றாக அமர்ந்திருக்கலாம்."},
        }},
        {"BREATH_DONE", CALM, new String[][] {
            {"Beautiful. You gave yourself a moment to breathe.", "Cantik. Awak beri diri awak masa untuk bernafas.",
                "真好。你给了自己一段呼吸的时间。", "அழகு. சுவாசிக்க உங்களுக்கே ஒரு நேரம் கொடுத்தீர்கள்."},
            {"That was lovely! I feel softer too.", "Indahnya! Saya pun rasa lebih tenang.",
                "真美好！我也觉得放松了。", "அருமையாக இருந்தது! எனக்கும் மென்மையாக உணர்கிறது."},
        }},
        {"BREATH_STOP", CALM, new String[][] {
            {"That's completely fine. Any moment of rest counts.", "Tak apa langsung. Setiap detik rehat bermakna.",
                "完全没关系。每一刻的休息都算数。", "முற்றிலும் பரவாயில்லை. ஓய்வின் ஒவ்வொரு கணமும் முக்கியம்."},
        }},
        {"BLOOM", EXCITED, new String[][] {
            {"Look! Something beautiful is growing in our garden!", "Lihat! Sesuatu yang cantik sedang tumbuh di taman kita!",
                "看！我们的花园里长出了美丽的东西！", "பாருங்கள்! நம் தோட்டத்தில் அழகான ஒன்று வளர்கிறது!"},
            {"It bloomed! You helped this happen, one small step at a time.", "Ia mekar! Awak bantu ia berlaku, selangkah demi selangkah.",
                "开花了！是你一小步一小步让它发生的。", "அது மலர்ந்தது! ஒவ்வொரு சிறு அடியாக நீங்கள் இதை நிகழ்த்தினீர்கள்."},
        }},
        {"WATERED", HAPPY, new String[][] {
            {"Slurp! The little plant says thank you.", "Slurp! Pokok kecil ucap terima kasih.",
                "咕噜！小植物说谢谢你。", "ஸ்லர்ப்! சிறு செடி நன்றி சொல்கிறது."},
            {"It's growing a little taller. Just like you.", "Ia tumbuh lebih tinggi sedikit. Sama seperti awak.",
                "它又长高了一点，就像你一样。", "அது கொஞ்சம் உயரமாக வளர்கிறது. உங்களைப் போலவே."},
        }},
        {"PLANTED", HAPPY, new String[][] {
            {"A new seed! I wonder what it will become.", "Benih baharu! Saya tertanya-tanya apa jadinya nanti.",
                "一颗新种子！不知道它会长成什么。", "புதிய விதை! அது என்னவாக மாறும் என்று யோசிக்கிறேன்."},
        }},
        {"UNLOCKED", EXCITED, new String[][] {
            {"Ooh, something new for our garden!", "Ooh, sesuatu yang baharu untuk taman kita!",
                "哇，花园里有新东西了！", "ஓ, நம் தோட்டத்துக்கு புதிய ஒன்று!"},
        }},
        {"KEEP", CALM, new String[][] {
            {"I'll keep this thought safe in a little cloud. You can let it go whenever you're ready.", "Saya simpan fikiran ini dalam awan kecil. Awak boleh lepaskan bila-bila awak sedia.",
                "我会把这个想法放进一朵小云里好好保管。你准备好了随时可以放下它。", "இந்த எண்ணத்தை ஒரு சிறு மேகத்தில் பாதுகாப்பாக வைக்கிறேன். தயாரானதும் விட்டுவிடலாம்."},
        }},
        {"DRIFT", CALM, new String[][] {
            {"You don't need to solve everything today. One small step is enough.", "Awak tak perlu selesaikan semuanya hari ini. Satu langkah kecil sudah cukup.",
                "你不需要今天就解决所有事。一小步就足够了。", "இன்றே எல்லாவற்றையும் தீர்க்க வேண்டியதில்லை. ஒரு சிறு அடி போதும்."},
            {"There it goes, floating away. You can breathe a little easier now.", "Itu dia, terapung pergi. Awak boleh bernafas lebih lega sekarang.",
                "它飘走了。现在你可以稍微轻松地呼吸了。", "அதோ, மிதந்து போகிறது. இப்போது கொஞ்சம் எளிதாகச் சுவாசிக்கலாம்."},
        }},
        {"MEMORY", EXCITED, new String[][] {
            {"What a lovely memory. It's glowing in our garden now.", "Kenangan yang indah. Ia bercahaya dalam taman kita sekarang.",
                "多美好的回忆。它现在在花园里发着光。", "எவ்வளவு அழகான நினைவு. இப்போது நம் தோட்டத்தில் ஒளிர்கிறது."},
            {"I'll remember this with you.", "Saya akan ingat ini bersama awak.",
                "我会和你一起记住这一刻。", "இதை உங்களுடன் சேர்ந்து நினைவில் வைப்பேன்."},
        }},
        {"CHALLENGE", HAPPY, new String[][] {
            {"You did something kind for yourself today. That matters.", "Awak buat sesuatu yang baik untuk diri sendiri hari ini. Itu penting.",
                "你今天为自己做了一件好事，这很重要。", "இன்று உங்களுக்காக ஒரு நல்ல செயல் செய்தீர்கள். அது முக்கியம்."},
        }},
        {"LEVEL_UP", EXCITED, new String[][] {
            {"Our garden is changing! Look how much it has grown with you.", "Taman kita berubah! Lihat betapa ia membesar bersama awak.",
                "我们的花园变了！看它和你一起长大了多少。", "நம் தோட்டம் மாறுகிறது! உங்களுடன் எவ்வளவு வளர்ந்திருக்கிறது பாருங்கள்."},
        }},
        {"DECORATION", EXCITED, new String[][] {
            {"A gentle week together, and a little gift appeared in the garden!", "Seminggu yang lembut bersama, dan hadiah kecil muncul di taman!",
                "我们一起度过了温柔的一周，花园里出现了一份小礼物！", "ஒன்றாக ஒரு மென்மையான வாரம், தோட்டத்தில் ஒரு சிறு பரிசு தோன்றியது!"},
        }},
        {"CRISIS", SAD, new String[][] {
            {"I'm really glad you told me. I'm only a little garden friend, so please reach out to someone who can help right now.",
                "Saya sangat gembira awak beritahu saya. Saya hanya kawan taman kecil, jadi tolong hubungi seseorang yang boleh membantu sekarang.",
                "我很高兴你告诉了我。我只是花园里的小伙伴，请现在就联系能帮助你的人。",
                "நீங்கள் சொன்னதில் மகிழ்ச்சி. நான் ஒரு சிறு தோட்ட நண்பன் மட்டுமே; தயவுசெய்து இப்போதே உதவக்கூடிய ஒருவரைத் தொடர்புகொள்ளுங்கள்."},
        }},
    };

    // turns so the same moment says its next line the next time (kept in memory only)
    private static final int[] turns = new int[MOMENTS.length];

    private Milo() {
    }

    private static int find(String moment) {
        for (int i = 0; i < MOMENTS.length; i++) {
            if (MOMENTS[i][0].equals(moment)) {
                return i;
            }
        }
        return 0;
    }

    /** The next line for this moment, rotating through its variants. */
    public static String say(String moment, int lang) {
        int i = find(moment);
        String[][] lines = (String[][]) MOMENTS[i][2];
        String line = lines[turns[i] % lines.length][lang];
        turns[i]++;
        return line;
    }

    /** How Milo looks during this moment. */
    public static String look(String moment) {
        return (String) MOMENTS[find(moment)][1];
    }

    /** Number of different lines for a moment (used by the tests). */
    public static int variants(String moment) {
        return ((String[][]) MOMENTS[find(moment)][2]).length;
    }

    /** Instructions for the AI when it writes Milo's reply. */
    public static String aiRules(String languageName) {
        return "You are Milo, a small, gentle forest creature in a wellbeing garden game. Reply in " + languageName
                + " in at most 2 short, warm sentences (under 45 words), no emojis, no markdown. Acknowledge the feeling "
                + "without judging or dismissing it, avoid toxic positivity, and you may suggest one gentle optional activity "
                + "(breathing, resting in the garden, talking to someone they trust). Never diagnose, never give medical or "
                + "treatment advice, and never claim to be a therapist or a replacement for professional help.";
    }
}
