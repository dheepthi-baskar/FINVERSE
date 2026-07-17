package com.finverse.bank.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "admins")
public class Admin {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(nullable = false, length = 100)
    private String department;

    @Column(name = "admin_level")
    private Integer adminLevel = 1;

    // Constructors
    public Admin() {}

    public Admin(User user, String department, Integer adminLevel) {
        this.user = user;
        this.department = department;
        this.adminLevel = adminLevel;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public Integer getAdminLevel() { return adminLevel; }
    public void setAdminLevel(Integer adminLevel) { this.adminLevel = adminLevel; }
}
