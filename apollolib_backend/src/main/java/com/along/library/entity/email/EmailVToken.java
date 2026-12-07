package com.along.library.entity.email;

import com.along.library.entity.account.Account;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

import java.time.LocalDateTime;

@Entity
@Table(name = "email_verification_token")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class EmailVToken {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "email_token_id", columnDefinition = "BIGINT")
    Long id;

    @Column(name = "token", nullable = false, unique = true, columnDefinition = "NVARCHAR(255)")
    String token;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "account_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    Account account;

    @Column(name="new_email", length = 100, columnDefinition = "NVARCHAR(100)")
    String newEmail;

    @Column(name = "expiry_date", nullable = false, columnDefinition = "DATETIME2")
    LocalDateTime expiryDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "purpose", nullable = false, columnDefinition = "NVARCHAR(50)")
    EmailVTokenPurpose purpose;

    @Column(name = "verified", nullable = false, columnDefinition = "BIT")
    @Builder.Default
    Boolean verified = false;

    public boolean isExpired() {
        return LocalDateTime.now().isAfter(expiryDate);
    }
}
