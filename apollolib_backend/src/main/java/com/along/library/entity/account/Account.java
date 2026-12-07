package com.along.library.entity.account;

import com.along.library.entity.Role;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Builder
@Data
@AllArgsConstructor
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
@Table(name = "account")
public class Account {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "account_id", columnDefinition = "INT IDENTITY PRIMARY KEY")
    Integer accountId;

    @Column(name = "username", nullable = false, unique = true, length = 50, columnDefinition = "NVARCHAR(50)")
    String userName;

    @Column(name = "password_hash", nullable = false, length = 255, columnDefinition = "NVARCHAR(255)")
    String passwordHash;

    @Column(name = "full_name", length = 100, columnDefinition = "NVARCHAR(100)")
    String fullName;

    @Column(name = "email", nullable = false, unique = true, length = 100, columnDefinition = "NVARCHAR(100)")
    String email;

    @Column(name = "phone", length = 20, columnDefinition = "NVARCHAR(20)")
    String phone;

    @Column(name = "address", length = 255, columnDefinition = "NVARCHAR(255)")
    String address;

    @Column(name = "used_balance", precision = 12, scale = 2, columnDefinition = "DECIMAL(12,2) DEFAULT 0")
    BigDecimal usedBalance = BigDecimal.ZERO;

    @ManyToOne
    @JoinColumn(name = "role_id", referencedColumnName = "role_id", nullable = false)
    private Role role;

    @Column(name = "avatar", columnDefinition = "NVARCHAR(MAX)")
    String avatar;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", length = 20, nullable = false,
            columnDefinition = "NVARCHAR(20) DEFAULT 'inactive' CHECK (status IN ('active','inactive','banned'))")
    AccountStatus status = AccountStatus.inactive;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false, columnDefinition = "DATETIME DEFAULT GETDATE()")
    LocalDateTime createdAt;

    @Column(name = "bank_account_number", length = 50, columnDefinition = "NVARCHAR(50)")
    String bankAccountNumber;

    @Column(name = "bank_name", length = 255, columnDefinition = "NVARCHAR(255)")
    String bankName;

    @Column(name = "bank_code", length = 50, columnDefinition = "NVARCHAR(50)")
    String bankCode;

    @PrePersist
    public void prePersist() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        if (usedBalance == null) {
            usedBalance = BigDecimal.ZERO;
        }
        if (status == null) {
            status = AccountStatus.inactive;
        }
        if (role == null) {
            Role defaultRole = new Role();
            defaultRole.setRoleId(3);
            role = defaultRole;
        }
    }
}
