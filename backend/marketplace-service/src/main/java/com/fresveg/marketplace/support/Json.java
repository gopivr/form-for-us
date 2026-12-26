package com.fresveg.marketplace.support;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.Map;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.node.ArrayNode;
import tools.jackson.databind.node.JsonNodeFactory;

/**
 * Lenient access to JSON from browsers and from older database rows, where
 * numbers can arrive as text and any field can be missing.
 */
public final class Json {
    private Json() {
    }

    /** The first of the fields that has a non-blank text or number, or null. */
    public static String text(JsonNode node, String... fields) {
        for (String field : fields) {
            JsonNode value = node == null ? null : node.get(field);
            if (value != null && value.isValueNode() && !value.isNull()) {
                String text = value.asString().strip();
                if (!text.isEmpty()) {
                    return text;
                }
            }
        }
        return null;
    }

    public static String textOr(String fallback, JsonNode node, String... fields) {
        String text = text(node, fields);
        return text == null ? fallback : text;
    }

    /** The number in the first of the fields that has one, or null. */
    public static BigDecimal number(JsonNode node, String... fields) {
        for (String field : fields) {
            String text = text(node, field);
            if (text != null && text.length() <= 40) {
                try {
                    var number = new BigDecimal(text);
                    if (Math.abs((long) number.scale()) <= 40) { // 1e999999999 would exhaust memory later
                        return number;
                    }
                } catch (NumberFormatException e) {
                    // Not a number; try the next field.
                }
            }
        }
        return null;
    }

    /** Like {@link #number}, without decimals and limited to the int range. */
    public static Integer integer(JsonNode node, String... fields) {
        BigDecimal number = number(node, fields);
        if (number == null) {
            return null;
        }
        return (int) Math.clamp(number.longValue(), Integer.MIN_VALUE, Integer.MAX_VALUE);
    }

    public static Boolean bool(JsonNode node, String field) {
        String text = text(node, field);
        return text == null ? null : text.equalsIgnoreCase("true");
    }

    public static boolean has(JsonNode node, String field) {
        return node != null && node.hasNonNull(field);
    }

    public static ArrayNode array(JsonNode node) {
        return node instanceof ArrayNode array ? array : JsonNodeFactory.instance.arrayNode();
    }

    /** A map that keeps its order and, unlike Map.of, accepts null: map("key", value, "key", value). */
    public static Map<String, Object> map(Object... keysAndValues) {
        var map = new LinkedHashMap<String, Object>();
        for (int i = 0; i < keysAndValues.length; i += 2) {
            map.put((String) keysAndValues[i], keysAndValues[i + 1]);
        }
        return map;
    }
}
