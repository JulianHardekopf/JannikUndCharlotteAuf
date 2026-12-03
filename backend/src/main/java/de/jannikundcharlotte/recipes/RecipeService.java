package de.jannikundcharlotte.recipes;

import de.jannikundcharlotte.common.BadRequestException;
import de.jannikundcharlotte.common.NotFoundException;
import de.jannikundcharlotte.images.ImageService;
import de.jannikundcharlotte.recipes.RecipeDtos.IngredientDto;
import de.jannikundcharlotte.recipes.RecipeDtos.RecipeDetail;
import de.jannikundcharlotte.recipes.RecipeDtos.RecipeInput;
import de.jannikundcharlotte.recipes.RecipeDtos.RecipeSummary;
import de.jannikundcharlotte.recipes.RecipeDtos.TagCount;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.TreeMap;

@Service
@Transactional
public class RecipeService {

    private final RecipeRepository repository;
    private final ImageService images;

    public RecipeService(RecipeRepository repository, ImageService images) {
        this.repository = repository;
        this.images = images;
    }

    /**
     * Rezeptliste mit optionaler Volltextsuche (Titel, Beschreibung, Zutaten) und Tag-Filter.
     * Bei einem privaten Kochbuch mit einigen hundert Rezepten reicht das Filtern im Speicher völlig.
     */
    @Transactional(readOnly = true)
    public List<RecipeSummary> list(String query, String tag) {
        String q = normalize(query);
        String t = normalizeTag(tag);
        return repository.findAll(Sort.by(Sort.Direction.DESC, "updatedAt")).stream()
                .filter(r -> t == null || r.getTags().contains(t))
                .filter(r -> q == null || matches(r, q))
                .map(RecipeService::toSummary)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<TagCount> tags() {
        Map<String, Long> counts = new TreeMap<>();
        for (Recipe r : repository.findAll()) {
            for (String tag : r.getTags()) {
                counts.merge(tag, 1L, Long::sum);
            }
        }
        return counts.entrySet().stream()
                .map(e -> new TagCount(e.getKey(), e.getValue()))
                .sorted(Comparator.comparingLong(TagCount::count).reversed().thenComparing(TagCount::tag))
                .toList();
    }

    @Transactional(readOnly = true)
    public RecipeDetail get(long id) {
        return toDetail(find(id));
    }

    public RecipeDetail create(RecipeInput input) {
        Recipe recipe = new Recipe();
        apply(recipe, input);
        return toDetail(repository.save(recipe));
    }

    public RecipeDetail update(long id, RecipeInput input) {
        Recipe recipe = find(id);
        apply(recipe, input);
        return toDetail(repository.saveAndFlush(recipe));
    }

    public void delete(long id) {
        repository.delete(find(id));
    }

    private Recipe find(long id) {
        return repository.findById(id).orElseThrow(() -> new NotFoundException("Rezept"));
    }

    private void apply(Recipe recipe, RecipeInput input) {
        if (input.coverImageId() != null && !images.exists(input.coverImageId())) {
            throw new BadRequestException("Titelbild existiert nicht");
        }
        recipe.setTitle(input.title().trim());
        recipe.setDescription(blankToNull(input.description()));
        recipe.setServings(input.servings());
        recipe.setDurationMinutes(input.durationMinutes());
        recipe.setCoverImageId(input.coverImageId());

        recipe.getIngredients().clear();
        if (input.ingredients() != null) {
            input.ingredients().forEach(i ->
                    recipe.getIngredients().add(new Ingredient(blankToNull(i.amount()), i.name().trim())));
        }
        recipe.getSteps().clear();
        if (input.steps() != null) {
            input.steps().stream().map(String::trim).forEach(recipe.getSteps()::add);
        }
        recipe.getTags().clear();
        if (input.tags() != null) {
            input.tags().stream().map(RecipeService::normalizeTag).filter(Objects::nonNull)
                    .forEach(recipe.getTags()::add);
        }
    }

    private static boolean matches(Recipe r, String q) {
        if (contains(r.getTitle(), q) || contains(r.getDescription(), q)) {
            return true;
        }
        return r.getIngredients().stream().anyMatch(i -> contains(i.getName(), q))
                || r.getTags().stream().anyMatch(tag -> contains(tag, q));
    }

    private static boolean contains(String haystack, String needle) {
        return haystack != null && haystack.toLowerCase(Locale.GERMAN).contains(needle);
    }

    private static String normalize(String s) {
        return s == null || s.isBlank() ? null : s.trim().toLowerCase(Locale.GERMAN);
    }

    static String normalizeTag(String tag) {
        String t = normalize(tag);
        return t == null ? null : t.replaceAll("\\s+", " ");
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }

    private static RecipeSummary toSummary(Recipe r) {
        return new RecipeSummary(r.getId(), r.getTitle(), r.getDescription(), r.getServings(),
                r.getDurationMinutes(), r.getCoverImageId(), List.copyOf(r.getTags()), r.getUpdatedAt());
    }

    private static RecipeDetail toDetail(Recipe r) {
        return new RecipeDetail(r.getId(), r.getTitle(), r.getDescription(), r.getServings(), r.getDurationMinutes(),
                r.getCoverImageId(),
                r.getIngredients().stream().map(i -> new IngredientDto(i.getAmount(), i.getName())).toList(),
                List.copyOf(r.getSteps()), List.copyOf(r.getTags()), r.getCreatedAt(), r.getUpdatedAt());
    }
}
