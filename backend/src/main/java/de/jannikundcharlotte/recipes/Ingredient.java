package de.jannikundcharlotte.recipes;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

@Embeddable
public class Ingredient {

    @Column(length = 100)
    private String amount;

    @Column(nullable = false, length = 300)
    private String name;

    protected Ingredient() {
    }

    public Ingredient(String amount, String name) {
        this.amount = amount;
        this.name = name;
    }

    public String getAmount() { return amount; }
    public String getName() { return name; }
}
