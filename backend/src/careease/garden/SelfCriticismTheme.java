package careease.garden;

import java.util.regex.Pattern;

/** "I failed my exam. I'm useless." - harsh words about oneself. */
public class SelfCriticismTheme extends ThoughtTheme {
    private static final Pattern WORDS = words("useless|worthless|stupid|failure|i fail|failed|not good enough|hopeless at|my fault|hate myself"
            + "|tak berguna|bodoh|gagal|salah saya|tak cukup baik|没用|失败|笨|不够好|都是我的错|பயனற்ற|தோல்வி|முட்டாள்|என் தவறு");
    private static final String[][] TEXT = {
        {"It sounds like you're being really hard on yourself right now, and that hurts.",
            "What would you say to a good friend who told you the same thing?",
            "Is there one small thing you'd like to try differently next time?",
            "One difficult moment doesn't define who you are or what you can do. It makes sense that this feels painful."},
        {"Nampaknya awak sangat keras terhadap diri sendiri sekarang, dan itu menyakitkan.",
            "Apa yang awak akan kata kepada kawan baik yang berkata perkara sama?",
            "Adakah satu perkara kecil yang awak mahu cuba dengan cara lain lain kali?",
            "Satu saat yang sukar tidak menentukan siapa awak atau apa yang awak mampu. Wajar ia terasa pedih."},
        {"听起来你现在对自己很严厉，这一定很难受。",
            "如果好朋友对你说同样的话，你会怎么回应他？",
            "下次有没有一件小事，你想换个方式试试？",
            "一次困难的经历并不能定义你是谁，也不能定义你的能力。感到难过是很自然的。"},
        {"நீங்கள் இப்போது உங்களிடமே மிகக் கடுமையாக இருப்பது போலிருக்கிறது; அது வலிக்கும்.",
            "ஒரு நல்ல நண்பர் இதையே சொன்னால் நீங்கள் அவரிடம் என்ன சொல்வீர்கள்?",
            "அடுத்த முறை வேறு விதமாக முயற்சிக்க விரும்பும் ஒரு சிறு விஷயம் இருக்கிறதா?",
            "ஒரு கடினமான தருணம் நீங்கள் யார், என்ன செய்ய முடியும் என்பதைத் தீர்மானிக்காது. இது வலிப்பது இயல்பானது."},
    };

    @Override public String key() { return "SELF_CRITICISM"; }
    @Override protected Pattern words() { return WORDS; }
    @Override protected String[][] text() { return TEXT; }
}
