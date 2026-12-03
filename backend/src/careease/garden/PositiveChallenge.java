package careease.garden;

import java.time.LocalDate;

/** One small, kind challenge a day. Skipping it costs nothing. */
public final class PositiveChallenge {
    private static final String[][] ALL = {
        {"Drink a glass of water slowly.", "Minum segelas air perlahan-lahan.", "慢慢喝一杯水。", "ஒரு குவளை நீரை மெதுவாகக் குடியுங்கள்."},
        {"Step outside and look at the sky for one minute.", "Keluar dan pandang langit selama seminit.", "走到户外，看一分钟天空。", "வெளியே சென்று ஒரு நிமிடம் வானத்தைப் பாருங்கள்."},
        {"Send a kind message to someone you care about.", "Hantar mesej baik kepada seseorang yang anda sayang.", "给你在乎的人发一条温暖的信息。", "நீங்கள் அக்கறை கொண்ட ஒருவருக்கு அன்பான செய்தி அனுப்புங்கள்."},
        {"Gently stretch your arms and shoulders.", "Regangkan lengan dan bahu dengan perlahan.", "轻轻伸展手臂和肩膀。", "கைகளையும் தோள்களையும் மெதுவாக நீட்டுங்கள்."},
        {"Listen to a song you love.", "Dengar lagu yang anda suka.", "听一首你喜欢的歌。", "உங்களுக்குப் பிடித்த பாடலைக் கேளுங்கள்."},
        {"Notice one thing you did well today.", "Perhatikan satu perkara yang anda buat dengan baik hari ini.", "留意今天你做得好的一件事。", "இன்று நீங்கள் நன்றாகச் செய்த ஒன்றைக் கவனியுங்கள்."},
        {"Tidy one small space around you.", "Kemaskan satu ruang kecil di sekeliling anda.", "整理身边一个小地方。", "உங்களைச் சுற்றியுள்ள ஒரு சிறு இடத்தை ஒழுங்குபடுத்துங்கள்."},
    };

    private PositiveChallenge() {
    }

    public static int forDay(LocalDate day) {
        return day.getDayOfYear() % ALL.length;
    }

    public static String text(int challenge, int lang) {
        return ALL[Math.floorMod(challenge, ALL.length)][lang];
    }
}
