package careease.garden;

import careease.util.JsonBuilder;

/** What just happened in the garden, so the screen can celebrate it: Milo's reply, rewards, a bloom, a new level. */
public class GardenEvent {
    private final String moment;
    private String line;
    private boolean aiLine;
    private int seeds, drops, tokens;
    private String decoration;
    private int bloomedPlant = -1;
    private int plantedPlant = -1;
    private int newLevel;
    private boolean support;

    public GardenEvent(String moment, String line) {
        this.moment = moment;
        this.line = line;
    }

    public String getMoment() { return moment; }
    public String getLine() { return line; }
    public boolean isAiLine() { return aiLine; }
    public int getSeeds() { return seeds; }
    public int getDrops() { return drops; }
    public int getTokens() { return tokens; }
    public String getDecoration() { return decoration; }
    public int getBloomedPlant() { return bloomedPlant; }
    public int getNewLevel() { return newLevel; }

    public void useAiLine(String text) {
        line = text;
        aiLine = true;
    }

    public void reward(int seedCount, int dropCount, int tokenCount) {
        seeds += seedCount;
        drops += dropCount;
        tokens += tokenCount;
    }

    public void setDecoration(String key) { decoration = key; }
    public void setBloomedPlant(int id) { bloomedPlant = id; }
    public void setPlantedPlant(int id) { plantedPlant = id; }
    public void setNewLevel(int level) { newLevel = level; }
    public void setSupport(boolean show) { support = show; }

    public boolean rewarded() {
        return seeds + drops + tokens > 0;
    }

    public void toJson(JsonBuilder j, int lang) {
        j.beginObject().field("moment", moment).field("look", Milo.look(moment)).field("line", line).field("ai", aiLine)
                .field("seeds", seeds).field("drops", drops).field("tokens", tokens)
                .field("decoration", decoration).field("decorationName", decoration == null ? null : Decoration.name(decoration, lang))
                .field("bloomedPlant", bloomedPlant).field("plantedPlant", plantedPlant)
                .field("newLevel", newLevel).field("newLevelName", newLevel > 0 ? GardenLevel.name(newLevel, lang) : null)
                .field("support", support).endObject();
    }
}
