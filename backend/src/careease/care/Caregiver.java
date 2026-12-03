package careease.care;

import careease.util.JsonBuilder;

/**
 * A family member or carer who is told about missed medicines, bookings and calls for help.
 * With the older person's consent a caregiver can also get a private family link (and a short code to type),
 * which opens the read-only caregiver site. Only the older person can see or turn off the link.
 */
public class Caregiver {
    private final int id;
    private final String name;
    private final String relation;
    private final String phone;
    private String link = "";
    private String code = "";

    public Caregiver(int id, String name, String relation, String phone) {
        this.id = id;
        this.name = name;
        this.relation = relation;
        this.phone = phone;
    }

    public int getId() { return id; }
    public String getName() { return name; }
    public String getRelation() { return relation; }
    public String getPhone() { return phone; }
    public String getLink() { return link; }
    public String getCode() { return code; }
    public boolean hasLink() { return !link.isEmpty(); }

    /** Gives (or with empty strings takes away) this caregiver's family link and code. */
    public void setLink(String link, String code) {
        this.link = link == null ? "" : link;
        this.code = code == null ? "" : code;
    }

    /** id|name|relation|phone|link|code (older files without the last two still load) */
    public String toLine() {
        return id + "|" + name + "|" + relation + "|" + phone + "|" + link + "|" + code;
    }

    public static Caregiver fromLine(String[] f) {
        Caregiver c = new Caregiver(Integer.parseInt(f[0]), f[1], f[2], f[3]);
        if (f.length >= 6) {
            c.setLink(f[4], f[5]);
        }
        return c;
    }

    /** For the older person's own Family page: includes the link and code so they can share or turn it off. */
    public void toJson(JsonBuilder j) {
        j.beginObject().field("id", id).field("name", name).field("relation", relation).field("phone", phone)
                .field("link", hasLink() ? link : null).field("code", hasLink() ? code : null).endObject();
    }

    /** For the caregiver site: who is looking, never the link itself or other people's phone numbers. */
    public void toFamilyJson(JsonBuilder j) {
        j.beginObject().field("id", id).field("name", name).field("relation", relation).endObject();
    }
}
