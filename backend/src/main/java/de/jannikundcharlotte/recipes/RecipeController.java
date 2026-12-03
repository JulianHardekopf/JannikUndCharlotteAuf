package de.jannikundcharlotte.recipes;

import de.jannikundcharlotte.recipes.RecipeDtos.RecipeDetail;
import de.jannikundcharlotte.recipes.RecipeDtos.RecipeInput;
import de.jannikundcharlotte.recipes.RecipeDtos.RecipeSummary;
import de.jannikundcharlotte.recipes.RecipeDtos.TagCount;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/recipes")
public class RecipeController {

    private final RecipeService recipes;

    public RecipeController(RecipeService recipes) {
        this.recipes = recipes;
    }

    @GetMapping
    public List<RecipeSummary> list(@RequestParam(required = false) String q,
                                    @RequestParam(required = false) String tag) {
        return recipes.list(q, tag);
    }

    @GetMapping("/tags")
    public List<TagCount> tags() {
        return recipes.tags();
    }

    @GetMapping("/{id}")
    public RecipeDetail get(@PathVariable long id) {
        return recipes.get(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RecipeDetail create(@Valid @RequestBody RecipeInput input) {
        return recipes.create(input);
    }

    @PutMapping("/{id}")
    public RecipeDetail update(@PathVariable long id, @Valid @RequestBody RecipeInput input) {
        return recipes.update(id, input);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable long id) {
        recipes.delete(id);
    }
}
