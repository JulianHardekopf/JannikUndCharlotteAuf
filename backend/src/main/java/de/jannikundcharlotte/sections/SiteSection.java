package de.jannikundcharlotte.sections;

import de.jannikundcharlotte.auth.Section;
import de.jannikundcharlotte.common.Background;
import de.jannikundcharlotte.common.Mood;
import jakarta.persistence.Column;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

import java.time.Instant;

/** Überschrift, Einleitungstext und Hintergrund eines Bereichs (Kochbuch bzw. Ausstellung). */
@Entity
@Table(name = "site_section")
public class SiteSection {

    @Id
    @Enumerated(EnumType.STRING)
    @Column(name = "section_key", length = 20)
    private Section key;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(columnDefinition = "text")
    private String intro;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Mood mood;

    @Embedded
    private Background background;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    @PreUpdate
    void touch() {
        updatedAt = Instant.now();
    }

    public Section getKey() { return key; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getIntro() { return intro; }
    public void setIntro(String intro) { this.intro = intro; }
    public Mood getMood() { return mood; }
    public void setMood(Mood mood) { this.mood = mood; }
    public Background getBackground() { return background; }
    public void setBackground(Background background) { this.background = background; }
}
