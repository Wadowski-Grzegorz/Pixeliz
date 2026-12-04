package com.example.backend.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Getter
@Setter
@EqualsAndHashCode
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Table(name="user_statistics",
    indexes = @Index(name = "idx_click_count", columnList = "click_count")
)
public class UserStatistics {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Builder.Default
    @Column(nullable = false)
    private Long click_count = 0L;

    @JsonIgnore
    @OneToOne(mappedBy = "userStatistics")
    private User user;
}
