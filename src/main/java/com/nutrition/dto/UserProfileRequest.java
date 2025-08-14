package com.nutrition.dto;

import com.nutrition.enums.ActivityLevel;
import com.nutrition.enums.Allergy;
import com.nutrition.enums.CoreDemand;
import com.nutrition.enums.Gender;
import com.nutrition.enums.SpecialPopulation;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.util.List;

public class UserProfileRequest {
    
    @NotNull(message = "性别不能为空")
    private Gender gender;
    
    @NotNull(message = "年龄不能为空")
    @Min(value = 1, message = "年龄必须大于0")
    @Max(value = 150, message = "年龄不能超过150")
    private Integer age;
    
    @NotNull(message = "身高不能为空")
    @DecimalMin(value = "50.0", message = "身高不能小于50cm")
    @DecimalMax(value = "300.0", message = "身高不能超过300cm")
    private BigDecimal height;
    
    @NotNull(message = "体重不能为空")
    @DecimalMin(value = "10.0", message = "体重不能小于10kg")
    @DecimalMax(value = "500.0", message = "体重不能超过500kg")
    private BigDecimal weight;
    
    @NotNull(message = "活动水平不能为空")
    private ActivityLevel activityLevel;
    
    private List<SpecialPopulation> specialPopulation;
    
    private List<Allergy> allergies;
    
    @NotNull(message = "核心诉求不能为空")
    private CoreDemand coreDemand;
    
    // 构造函数
    public UserProfileRequest() {}
    
    // Getters and Setters
    public Gender getGender() {
        return gender;
    }
    
    public void setGender(Gender gender) {
        this.gender = gender;
    }
    
    public Integer getAge() {
        return age;
    }
    
    public void setAge(Integer age) {
        this.age = age;
    }
    
    public BigDecimal getHeight() {
        return height;
    }
    
    public void setHeight(BigDecimal height) {
        this.height = height;
    }
    
    public BigDecimal getWeight() {
        return weight;
    }
    
    public void setWeight(BigDecimal weight) {
        this.weight = weight;
    }
    
    public ActivityLevel getActivityLevel() {
        return activityLevel;
    }
    
    public void setActivityLevel(ActivityLevel activityLevel) {
        this.activityLevel = activityLevel;
    }
    
    public List<SpecialPopulation> getSpecialPopulation() {
        return specialPopulation;
    }
    
    public void setSpecialPopulation(List<SpecialPopulation> specialPopulation) {
        this.specialPopulation = specialPopulation;
    }
    
    public List<Allergy> getAllergies() {
        return allergies;
    }
    
    public void setAllergies(List<Allergy> allergies) {
        this.allergies = allergies;
    }
    
    public CoreDemand getCoreDemand() {
        return coreDemand;
    }
    
    public void setCoreDemand(CoreDemand coreDemand) {
        this.coreDemand = coreDemand;
    }
}
