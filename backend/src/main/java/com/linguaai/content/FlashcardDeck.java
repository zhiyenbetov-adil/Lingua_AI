package com.linguaai.content;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "flashcard_decks")
@Getter
@Setter
@NoArgsConstructor
public class FlashcardDeck {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String slug;
    private String title;
    private String level;
    private String description;

    public FlashcardDeck(String slug, String title, String level, String description) {
        this.slug = slug;
        this.title = title;
        this.level = level;
        this.description = description;
    }
}
