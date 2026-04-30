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
@Table(name = "ready_dialogues")
@Getter
@Setter
@NoArgsConstructor
public class ReadyDialogue {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String scenario;
    private String level;
    private String title;
    private String dialogue;
    private String translation;
    private String keyPhrases;
    private String task;

    public ReadyDialogue(String scenario, String level, String title, String dialogue, String translation, String keyPhrases, String task) {
        this.scenario = scenario;
        this.level = level;
        this.title = title;
        this.dialogue = dialogue;
        this.translation = translation;
        this.keyPhrases = keyPhrases;
        this.task = task;
    }
}
