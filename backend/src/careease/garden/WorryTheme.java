package careease.garden;

import java.util.regex.Pattern;

/** "I'm worried about my future." - worry, fear and uncertainty. */
public class WorryTheme extends ThoughtTheme {
    private static final Pattern WORDS = words("worr|anxious|afraid|scared|nervous|future|what if|uncertain|exam|interview|money|job"
            + "|risau|bimbang|takut|cemas|masa depan|peperiksaan|担心|害怕|焦虑|紧张|未来|将来|考试|கவலை|பயம்|எதிர்காலம்|தேர்வு");
    private static final String[][] TEXT = {
        {"You mentioned feeling worried. Uncertainty can feel really heavy.",
            "Is there one particular thing that feels most uncertain right now?",
            "What is one small part of it that is within your control today?",
            "You don't need to have the whole future figured out today. Noticing one small next step is already enough."},
        {"Awak sebut awak rasa risau. Ketidakpastian boleh terasa sangat berat.",
            "Adakah satu perkara tertentu yang paling tidak pasti sekarang?",
            "Apakah satu bahagian kecil yang boleh awak kawal hari ini?",
            "Awak tak perlu tahu seluruh masa depan hari ini. Nampak satu langkah kecil seterusnya pun sudah cukup."},
        {"你说你感到担心。不确定的感觉真的会很沉重。",
            "现在有没有一件事让你觉得最不确定？",
            "今天有哪一小部分是你可以掌控的？",
            "你不需要今天就把整个未来想清楚。看到下一小步就已经足够了。"},
        {"நீங்கள் கவலையாக இருப்பதாகச் சொன்னீர்கள். நிச்சயமின்மை மிகவும் கனமாக உணரலாம்.",
            "இப்போது மிக நிச்சயமற்றதாக உணரும் ஒரு குறிப்பிட்ட விஷயம் இருக்கிறதா?",
            "இன்று உங்கள் கட்டுப்பாட்டில் உள்ள ஒரு சிறு பகுதி எது?",
            "இன்றே முழு எதிர்காலத்தையும் தீர்மானிக்க வேண்டியதில்லை. அடுத்த ஒரு சிறு அடியைக் கவனித்தாலே போதும்."},
    };

    @Override public String key() { return "WORRY"; }
    @Override protected Pattern words() { return WORDS; }
    @Override protected String[][] text() { return TEXT; }
}
