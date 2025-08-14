package com.nutrition.enums;

public enum ActivityLevel {
    SEDENTARY("久坐"),
    LIGHT("轻体力"),
    MODERATE("中体力"),
    HEAVY("重体力"),
    VERY_HEAVY("极重体力");

    private final String displayName;

    ActivityLevel(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}
