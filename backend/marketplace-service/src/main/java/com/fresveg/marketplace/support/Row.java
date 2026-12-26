package com.fresveg.marketplace.support;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Map;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.node.JsonNodeFactory;
import tools.jackson.databind.node.ObjectNode;

/** One database row. Column names are as in the query. */
public record Row(Map<String, Object> columns) {

    public Object get(String column) {
        if (!columns.containsKey(column)) {
            throw new IllegalArgumentException("The query did not select " + column);
        }
        return columns.get(column);
    }

    public String text(String column) {
        return (String) get(column);
    }

    /** Never null; an empty value counts as missing. */
    public String text(String column, String fallback) {
        String text = text(column);
        return text == null || text.isBlank() ? fallback : text;
    }

    public BigDecimal number(String column) {
        return switch (get(column)) {
            case null -> null;
            case BigDecimal decimal -> decimal;
            case Number other -> new BigDecimal(other.toString());
            default -> throw new IllegalArgumentException(column + " is not a number");
        };
    }

    public BigDecimal number(String column, BigDecimal fallback) {
        BigDecimal number = number(column);
        return number == null ? fallback : number;
    }

    public int integer(String column, int fallback) {
        BigDecimal number = number(column);
        return number == null ? fallback : number.intValue();
    }

    public boolean flag(String column) {
        return Boolean.TRUE.equals(get(column));
    }

    public Instant time(String column) {
        return (Instant) get(column);
    }

    /** The jsonb value, or null when the column is NULL or JSON null. */
    public JsonNode json(String column) {
        var node = (JsonNode) get(column);
        return node == null || node.isNull() ? null : node;
    }

    public JsonNode array(String column) {
        return Json.array(json(column));
    }

    /** A copy that can be changed. */
    public ObjectNode object(String column) {
        return json(column) instanceof ObjectNode object ? object.deepCopy() : JsonNodeFactory.instance.objectNode();
    }
}
