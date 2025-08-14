package com.nutrition.enums;

public enum CoreDemand {
    WEIGHT_LOSS("减脂塑形"),
    MUSCLE_GAIN("增肌增重"),
    MAINTAIN("维持现状"),
    HEALTH_IMPROVEMENT("改善健康");

    private final String displayName;

    CoreDemand(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}
