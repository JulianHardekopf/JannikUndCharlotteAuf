package de.jannikundcharlotte.common;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;

import java.util.UUID;

/** Hintergrund: einfarbig, Verlauf aus zwei Farben oder hochgeladenes Bild. */
@Embeddable
public class Background {

    @Enumerated(EnumType.STRING)
    @Column(name = "bg_type", nullable = false, length = 20)
    private BackgroundType type = BackgroundType.COLOR;

    @Column(name = "bg_color1", length = 7)
    private String color1;

    @Column(name = "bg_color2", length = 7)
    private String color2;

    @Column(name = "bg_angle")
    private Integer angle;

    @Column(name = "bg_image_id")
    private UUID imageId;

    protected Background() {
    }

    public Background(BackgroundType type, String color1, String color2, Integer angle, UUID imageId) {
        this.type = type;
        this.color1 = color1;
        this.color2 = color2;
        this.angle = angle;
        this.imageId = imageId;
    }

    public static Background color(String color) {
        return new Background(BackgroundType.COLOR, color, null, null, null);
    }

    public BackgroundType getType() { return type; }
    public String getColor1() { return color1; }
    public String getColor2() { return color2; }
    public Integer getAngle() { return angle; }
    public UUID getImageId() { return imageId; }
}
