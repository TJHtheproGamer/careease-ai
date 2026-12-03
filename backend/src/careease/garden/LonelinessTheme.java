package careease.garden;

import java.util.regex.Pattern;

/** "I feel alone." - loneliness and feeling left out. */
public class LonelinessTheme extends ThoughtTheme {
    private static final Pattern WORDS = words("lonely|alone|no one|nobody|left out|miss (him|her|them|my)|ignored"
            + "|sunyi|kesunyian|keseorangan|sendirian|tiada siapa|rindu|孤单|孤独|寂寞|没有人|想念|தனிமை|யாரும் இல்லை|ஏக்கம்");
    private static final String[][] TEXT = {
        {"Feeling alone is really hard. Thank you for putting it into words.",
            "Is there someone, even one person, you felt close to recently?",
            "What kind of company would feel comforting right now: a call, a message, or just being near people?",
            "Feeling lonely doesn't mean you are unlovable. It shows how much connection matters to you."},
        {"Rasa keseorangan memang sukar. Terima kasih kerana meluahkannya.",
            "Adakah seseorang, walau seorang, yang awak rasa rapat baru-baru ini?",
            "Teman yang bagaimana terasa selesa sekarang: panggilan, mesej, atau sekadar berada dekat orang?",
            "Rasa sunyi tidak bermaksud awak tidak disayangi. Ia tunjukkan betapa pentingnya hubungan bagi awak."},
        {"感到孤单真的很难受。谢谢你把它说出来。",
            "最近有没有一个人，哪怕只有一个，让你觉得亲近？",
            "现在什么样的陪伴会让你觉得安慰：一个电话、一条信息，还是只是待在有人的地方？",
            "感到孤单并不代表你不值得被爱。这说明联系对你来说有多重要。"},
        {"தனிமையாக உணர்வது மிகக் கடினம். அதை வார்த்தைகளில் சொன்னதற்கு நன்றி.",
            "சமீபத்தில் நெருக்கமாக உணர்ந்த ஒருவர், ஒருவராவது இருக்கிறாரா?",
            "இப்போது எந்த வகைத் துணை ஆறுதலாக இருக்கும்: ஓர் அழைப்பு, ஒரு செய்தி, அல்லது மக்கள் அருகில் இருப்பது?",
            "தனிமையாக உணர்வது நீங்கள் அன்புக்குரியவர் இல்லை என்பதல்ல. உறவுகள் உங்களுக்கு எவ்வளவு முக்கியம் என்பதைக் காட்டுகிறது."},
    };

    @Override public String key() { return "LONELY"; }
    @Override protected Pattern words() { return WORDS; }
    @Override protected String[][] text() { return TEXT; }
}
