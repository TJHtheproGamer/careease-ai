package careease.push;

import careease.util.JsonBuilder;

/** What one pop-up says, and the CareEase screen it opens; tag lets the phone replace a repeat instead of stacking it. */
public class PushMessage {
    private final String title;
    private final String body;
    private final String url;
    private final String tag;

    public PushMessage(String title, String body, String url, String tag) {
        this.title = title;
        this.body = body;
        this.url = url;
        this.tag = tag;
    }

    public String getTitle() { return title; }
    public String getBody() { return body; }
    public String getUrl() { return url; }
    public String getTag() { return tag; }

    public String toJson() {
        return new JsonBuilder().beginObject().field("title", title).field("body", body).field("url", url).field("tag", tag)
                .endObject().toString();
    }
}
