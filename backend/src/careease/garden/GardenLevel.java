package careease.garden;

/**
 * The garden's five levels. A level depends only on growth points from finished activities - never on how the
 * person felt - and growth points never go down.
 */
public final class GardenLevel {
    /** Growth points needed for levels 1 to 5. */
    public static final int[] NEEDS = {0, 3, 7, 12, 20};
    private static final String[][] NAMES = {
        {"A Little Beginning", "Growing Together", "A Peaceful Place", "A Blooming World", "A Garden of Memories"},
        {"Permulaan Kecil", "Membesar Bersama", "Tempat yang Damai", "Dunia yang Mekar", "Taman Kenangan"},
        {"小小的开始", "一起成长", "宁静之所", "繁花世界", "回忆花园"},
        {"ஒரு சிறு தொடக்கம்", "ஒன்றாக வளர்வோம்", "அமைதியான இடம்", "மலரும் உலகம்", "நினைவுகளின் தோட்டம்"},
    };

    private GardenLevel() {
    }

    public static int forGrowth(int growth) {
        int level = 1;
        for (int i = 1; i < NEEDS.length; i++) {
            if (growth >= NEEDS[i]) {
                level = i + 1;
            }
        }
        return level;
    }

    public static String name(int level, int lang) {
        return NAMES[lang][level - 1];
    }

    /** Growth points needed for the next level, or -1 at the top level. */
    public static int nextAt(int level) {
        return level >= NEEDS.length ? -1 : NEEDS[level];
    }
}
