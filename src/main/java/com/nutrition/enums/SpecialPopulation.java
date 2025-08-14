package com.nutrition.enums;

public enum SpecialPopulation {
    DIABETES("糖尿病"),
    HYPERTENSION("高血压"),
    HYPERURICEMIA("高尿酸"),
    PREGNANT("孕妇"),
    CHILD("儿童"),
    ELDERLY("老人");

    private final String displayName;

    SpecialPopulation(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}
