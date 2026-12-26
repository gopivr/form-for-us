package com.fresveg.marketplace.order;

import static org.assertj.core.api.Assertions.assertThat;

import java.math.BigDecimal;
import org.junit.jupiter.api.Test;

class CoordinatesTest {
    private static final Coordinates IKEJA = new Coordinates(6.6018, 3.3515);
    private static final Coordinates VICTORIA_ISLAND = new Coordinates(6.4281, 3.4219);

    @Test
    void measuresDistances() {
        assertThat(IKEJA.kilometresTo(VICTORIA_ISLAND)).isBetween(20.0, 21.5);
    }

    @Test
    void paysRidersByDistanceOrOrderValue() {
        assertThat(Coordinates.riderEarning(new BigDecimal("100"), IKEJA, IKEJA)).isEqualByComparingTo("580");
        assertThat(Coordinates.riderEarning(new BigDecimal("1000"), null, IKEJA)).isEqualByComparingTo("500");
        assertThat(Coordinates.riderEarning(new BigDecimal("20000"), IKEJA, null)).isEqualByComparingTo("1600");
    }

    @Test
    void ignoresImpossiblePositions() {
        assertThat(Coordinates.of(0.0, 0.0)).isNull();
        assertThat(Coordinates.of(91.0, 3.0)).isNull();
        assertThat(Coordinates.of(null, 3.0)).isNull();
    }
}
