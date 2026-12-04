package careease.food;

/** Lunch in the weekly meal plan. */
public class Lunch extends MealSlot {
    @Override
    public String key() {
        return "LUNCH";
    }

    @Override
    public String name(int lang) {
        return new String[] {"Lunch", "Makan tengah hari", "午餐", "மதிய உணவு"}[lang];
    }

    @Override
    public String usualTime() {
        return "12:30";
    }

    @Override
    public String tip(int lang) {
        return new String[] {"Fill half the plate with vegetables.", "Isi separuh pinggan dengan sayur.", "盘子的一半放蔬菜。", "தட்டில் பாதி காய்கறிகள் இருக்கட்டும்."}[lang];
    }
}
