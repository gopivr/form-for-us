package com.fresveg.marketplace.farm;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class BookingsTest {
    @ParameterizedTest
    @CsvSource({"'₦20,000 / night', 20000", "'1500.50', 1500.50", "'3 rooms', 3", "'Free', 0", "'', 0"})
    void readsNumbersFromFreeText(String text, String expected) {
        assertThat(Bookings.numberIn(text)).isEqualByComparingTo(expected);
    }
}
