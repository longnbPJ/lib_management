package com.along.library.entity;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

@Entity
@Builder
@Data
@AllArgsConstructor
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
@Table(name = "role")
public class Role {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "role_id")
    Integer roleId;

    @Column(name = "role_name", length = 20, nullable = false, unique = true,
            columnDefinition = "NVARCHAR(20) CHECK (role_name IN ('admin', 'librarian', 'reader'))")
    String roleName;

    @PrePersist
    public void prePersist() {
        if (roleName == null) {
            roleName = "reader";
        }
    }
}