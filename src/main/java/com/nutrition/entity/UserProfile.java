package com.nutrition.entity;

import com.nutrition.enums.ActivityLevel;
import com.nutrition.enums.Allergy;
import com.nutrition.enums.CoreDemand;
import com.nutrition.enums.Gender;
import com.nutrition.enums.SpecialPopulation;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "user_profiles")
public class UserProfile {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "user_id", nullable = false)
    private Long userId;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Gender gender;
    
    @Column(nullable = false)
    private Integer age;
    
    @Column(nullable = false, precision = 5, scale = 2)
    private BigDecimal height;
    
    @Column(nullable = false, precision = 5, scale = 2)
    private BigDecimal weight;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "activity_level", nullable = false)
    private ActivityLevel activityLevel;
    
    @ElementCollection(targetClass = SpecialPopulation.class)
    @Enumerated(EnumType.STRING)
    @CollectionTable(name = "user_profile_special_population", 
                     joinColumns = @JoinColumn(name = "user_profile_id"))
    @Column(name = "special_population")
    private List<SpecialPopulation> specialPopulation;
    
    @ElementCollection(targetClass = Allergy.class)
    @Enumerated(EnumType.STRING)
    @CollectionTable(name = "user_profile_allergies", 
                     joinColumns = @JoinColumn(name = "user_profile_id"))
    @Column(name = "allergy")
    private List<Allergy> allergies;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "core_demand", nullable = false)
    private CoreDemand coreDemand;
    
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
    
    // 构造函数
    public UserProfile() {}
    
    public UserProfile(Long userId, Gender gender, Integer age, BigDecimal height, 
                      BigDecimal weight, ActivityLevel activityLevel, List<SpecialPopulation> specialPopulation, 
                      List<Allergy> allergies, CoreDemand coreDemand) {
        this.userId = userId;
        this.gender = gender;
        this.age = age;
        this.height = height;
        this.weight = weight;
        this.activityLevel = activityLevel;
        this.specialPopulation = specialPopulation;
        this.allergies = allergies;
        this.coreDemand = coreDemand;
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }
    
    // Getters and Setters
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public Long getUserId() {
        return userId;
    }
    
    public void setUserId(Long userId) {
        this.userId = userId;
    }
    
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
    
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
    
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
    
    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
    
    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
