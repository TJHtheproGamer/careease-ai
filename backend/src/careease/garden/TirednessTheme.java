package careease.garden;

import java.util.regex.Pattern;

/** "I'm so tired of everything." - exhaustion and too much to do. */
public class TirednessTheme extends ThoughtTheme {
    private static final Pattern WORDS = words("tired|exhausted|drained|burn(ed|t)? out|can'?t sleep|too much|overwhelm"
            + "|penat|letih|lesu|tak boleh tidur|terlalu banyak|累|疲惫|疲倦|睡不着|太多|சோர்வு|களைப்பு|தூக்கம் வரவில்லை");
    private static final String[][] TEXT = {
        {"It sounds like you're carrying a lot, and you're tired. That's understandable.",
            "What is one thing that could wait until tomorrow?",
            "What usually helps you rest, even for a few minutes?",
            "Being tired is a signal, not a weakness. Resting is part of getting through it."},
        {"Nampaknya awak memikul banyak perkara dan awak penat. Itu boleh difahami.",
            "Apakah satu perkara yang boleh tunggu sampai esok?",
            "Apa yang biasanya membantu awak berehat, walaupun beberapa minit?",
            "Rasa penat ialah isyarat, bukan kelemahan. Berehat ialah sebahagian daripada melaluinya."},
        {"听起来你承担了很多，也很累。这是可以理解的。",
            "有哪一件事可以等到明天再做？",
            "平时什么能让你休息一下，哪怕只有几分钟？",
            "累是一个信号，不是软弱。休息也是度过难关的一部分。"},
        {"நீங்கள் நிறையச் சுமந்துகொண்டு களைப்பாக இருப்பது போலிருக்கிறது. அது புரிகிறது.",
            "நாளை வரை காத்திருக்கக்கூடிய ஒரு விஷயம் எது?",
            "சில நிமிடங்களாவது ஓய்வெடுக்க பொதுவாக உங்களுக்கு எது உதவும்?",
            "களைப்பு ஒரு சமிக்ஞை, பலவீனம் அல்ல. ஓய்வெடுப்பதும் இதைக் கடப்பதன் ஒரு பகுதி."},
    };

    @Override public String key() { return "TIRED"; }
    @Override protected Pattern words() { return WORDS; }
    @Override protected String[][] text() { return TEXT; }
}
