package com.linguaai.content;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "lessons")
@Getter
@Setter
@NoArgsConstructor
public class Lesson {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id")
    private CourseCategory category;

    private String title;
    private String description;

    @Column(name = "youtube_embed_url")
    private String youtubeEmbedUrl;

    @Column(name = "duration_minutes")
    private int durationMinutes;

    @Column(name = "sort_order")
    private int sortOrder;

    public Lesson(CourseCategory category, String title, String description, String youtubeEmbedUrl, int durationMinutes, int sortOrder) {
        this.category = category;
        this.title = title;
        this.description = description;
        this.youtubeEmbedUrl = youtubeEmbedUrl;
        this.durationMinutes = durationMinutes;
        this.sortOrder = sortOrder;
    }
}
