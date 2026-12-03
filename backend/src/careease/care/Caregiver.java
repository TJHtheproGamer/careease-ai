package careease.care;

import careease.util.JsonBuilder;

/** A family member or carer who is told about missed medicines, bookings and calls for help. */
public class Caregiver {
    private final int id;
    private final String name;
    private final String relation;
    private final String phone;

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

    /** id|name|relation|phone */
    public String toLine() {
        return id + "|" + name + "|" + relation + "|" + phone;
    }

    public static Caregiver fromLine(String[] f) {
        return new Caregiver(Integer.parseInt(f[0]), f[1], f[2], f[3]);
    }

    public void toJson(JsonBuilder j) {
        j.beginObject().field("id", id).field("name", name).field("relation", relation).field("phone", phone).endObject();
    }
}
