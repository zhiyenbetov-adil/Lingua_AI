package com.linguaai.ai;

import com.linguaai.user.AppUser;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "writing_checks")
@Getter
@Setter
@NoArgsConstructor
public class WritingCheck {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private AppUser user;

    private String title;

    @Column(name = "original_text")
    private String originalText;

    @Column(name = "corrected_text")
    private String correctedText;

    @Column(name = "grammar_notes")
    private String grammarNotes;

    private String recommendations;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    public WritingCheck(AppUser user, String title, String originalText, String correctedText, String grammarNotes, String recommendations) {
        this.user = user;
        this.title = title;
        this.originalText = originalText;
        this.correctedText = correctedText;
        this.grammarNotes = grammarNotes;
        this.recommendations = recommendations;
    }
}
