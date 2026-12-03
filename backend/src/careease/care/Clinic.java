package careease.care;

import careease.util.JsonBuilder;

/** A clinic or hospital that can be booked through CareEase. The demo directory is fictional. */
public class Clinic {
    private final int id;
    private final String name;
    private final String kind;        // CLINIC or HOSPITAL
    private final String address;
    private final String phone;
    private final double lat;
    private final double lon;
    private final String languages;   // e.g. "ms,en,zh"
    private final boolean wheelchair;
    private final int openHour;
    private final int closeHour;
    private final boolean openSaturday;

    public Clinic(int id, String name, String kind, String address, String phone, double lat, double lon, String languages,
                  boolean wheelchair, int openHour, int closeHour, boolean openSaturday) {
        this.id = id;
        this.name = name;
        this.kind = kind;
        this.address = address;
        this.phone = phone;
        this.lat = lat;
        this.lon = lon;
        this.languages = languages;
        this.wheelchair = wheelchair;
        this.openHour = openHour;
        this.closeHour = closeHour;
        this.openSaturday = openSaturday;
    }

    public int getId() { return id; }
    public String getName() { return name; }
    public String getAddress() { return address; }
    public int getOpenHour() { return openHour; }
    public int getCloseHour() { return closeHour; }
    public boolean isOpenSaturday() { return openSaturday; }

    public boolean speaks(String langCode) {
        String[] codes = languages.split(",");
        for (int i = 0; i < codes.length; i++) {
            if (codes[i].trim().equals(langCode)) {
                return true;
            }
        }
        return false;
    }

    /** Straight-line distance in km (haversine formula). */
    public double distanceKm(double fromLat, double fromLon) {
        double r = 6371;
        double dLat = Math.toRadians(lat - fromLat);
        double dLon = Math.toRadians(lon - fromLon);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(fromLat)) * Math.cos(Math.toRadians(lat)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        return 2 * r * Math.asin(Math.sqrt(a));
    }

    /** id|name|kind|address|phone|lat|lon|languages|wheelchair|openHour|closeHour|openSaturday */
    public String toLine() {
        return id + "|" + name + "|" + kind + "|" + address + "|" + phone + "|" + lat + "|" + lon + "|" + languages + "|"
                + wheelchair + "|" + openHour + "|" + closeHour + "|" + openSaturday;
    }

    public static Clinic fromLine(String[] f) {
        return new Clinic(Integer.parseInt(f[0]), f[1], f[2], f[3], f[4], Double.parseDouble(f[5]), Double.parseDouble(f[6]),
                f[7], Boolean.parseBoolean(f[8]), Integer.parseInt(f[9]), Integer.parseInt(f[10]), Boolean.parseBoolean(f[11]));
    }

    public void toJson(JsonBuilder j, double distanceKm, String langCode) {
        j.beginObject().field("id", id).field("name", name).field("kind", kind).field("address", address)
                .field("phone", phone).field("distanceKm", Math.round(distanceKm * 10) / 10.0)
                .field("speaksYourLanguage", speaks(langCode)).field("wheelchair", wheelchair)
                .field("hours", String.format("%02d:00-%02d:00", openHour, closeHour)).field("openSaturday", openSaturday)
                .key("languages").beginArray();
        String[] codes = languages.split(",");
        for (int i = 0; i < codes.length; i++) {
            j.value(codes[i].trim());
        }
        j.endArray().endObject();
    }
}
