package de.jannikundcharlotte.recipes;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public final class RecipeDtos {

    private RecipeDtos() {
    }

    public record IngredientDto(@Size(max = 100) String amount, @NotBlank @Size(max = 300) String name) {
    }

    /** Eingabe zum Anlegen und Ändern. */
    public record RecipeInput(
            @NotBlank @Size(max = 200) String title,
            @Size(max = 20_000) String description,
            @Min(1) @Max(100) Integer servings,
            @Min(0) @Max(10_000) Integer durationMinutes,
            UUID coverImageId,
            @Valid @Size(max = 200) List<IngredientDto> ingredients,
            @Size(max = 100) List<@NotBlank @Size(max = 5_000) String> steps,
            @Size(max = 30) List<@NotBlank @Size(max = 60) String> tags) {
    }

    public record RecipeSummary(Long id, String title, String description, Integer servings,
                                Integer durationMinutes, UUID coverImageId, List<String> tags, Instant updatedAt) {
    }

    public record RecipeDetail(Long id, String title, String description, Integer servings, Integer durationMinutes,
                               UUID coverImageId, List<IngredientDto> ingredients, List<String> steps,
                               List<String> tags, Instant createdAt, Instant updatedAt) {
    }

    public record TagCount(String tag, long count) {
    }
}
