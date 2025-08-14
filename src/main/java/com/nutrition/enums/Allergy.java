package com.nutrition.enums;

public enum Allergy {
    NUTS("坚果类"),
    SEAFOOD("海鲜类"),
    EGGS("鸡蛋"),
    SOYBEAN("大豆"),
    WHEAT("小麦");

    private final String displayName;

    Allergy(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}
