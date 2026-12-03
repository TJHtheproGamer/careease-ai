package careease.garden;

import java.util.regex.Pattern;

/** Anything else that is weighing on the person. */
public class GeneralTheme extends ThoughtTheme {
    private static final String[][] TEXT = {
        {"Thank you for sharing this. It sounds like it has been on your mind.",
            "What part of this feels the heaviest right now?",
            "If this thought could ask for one thing, what would it need?",
            "Your feelings make sense, even if the situation is complicated. You can take it one small piece at a time."},
        {"Terima kasih kerana berkongsi. Nampaknya ia sudah lama bermain di fikiran awak.",
            "Bahagian mana yang terasa paling berat sekarang?",
            "Jika fikiran ini boleh meminta satu perkara, apa yang ia perlukan?",
            "Perasaan awak masuk akal, walaupun keadaannya rumit. Awak boleh hadapinya sedikit demi sedikit."},
        {"谢谢你愿意分享。听起来这件事一直在你心里。",
            "现在哪一部分让你觉得最沉重？",
            "如果这个想法可以提出一个请求，它会需要什么？",
            "即使情况很复杂，你的感受也是合理的。你可以一点一点慢慢来。"},
        {"பகிர்ந்ததற்கு நன்றி. இது உங்கள் மனதில் இருந்துகொண்டே இருந்தது போலிருக்கிறது.",
            "இப்போது இதில் மிகக் கனமாக உணரும் பகுதி எது?",
            "இந்த எண்ணம் ஒன்றைக் கேட்க முடிந்தால், அதற்கு என்ன தேவைப்படும்?",
            "நிலைமை சிக்கலாக இருந்தாலும் உங்கள் உணர்வுகள் நியாயமானவை. ஒவ்வொரு சிறு பகுதியாக எடுத்துக்கொள்ளலாம்."},
    };

    @Override public String key() { return "GENERAL"; }
    @Override protected Pattern words() { return null; }
    @Override protected String[][] text() { return TEXT; }
}
