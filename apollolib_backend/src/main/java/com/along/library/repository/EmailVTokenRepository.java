package com.along.library.repository;

import com.along.library.entity.email.EmailVToken;
import com.along.library.entity.email.EmailVTokenPurpose;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.Optional;

public interface EmailVTokenRepository extends JpaRepository<EmailVToken, Long> {

    @Modifying
    @Query("""
        update EmailVToken t
        set t.verified = true,
            t.expiryDate = :now
        where t.account.accountId = :accountId
          and t.purpose = :purpose
          and t.verified = false
          and t.expiryDate > :now
    """)
    int revokeActiveTokens(
            @Param("accountId") Integer accountId,
            @Param("purpose") EmailVTokenPurpose purpose,
            @Param("now") LocalDateTime now
    );

    Optional<EmailVToken> findByToken(String token);
}

