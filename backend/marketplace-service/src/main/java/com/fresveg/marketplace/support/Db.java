package com.fresveg.marketplace.support;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Collection;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/** Runs SQL. Maps, lists and JSON nodes are passed as JSON text, so their placeholder must be ?::jsonb. */
@Component
public class Db {
    private final JdbcTemplate jdbc;
    private final JsonMapper mapper;

    public Db(JdbcTemplate jdbc, JsonMapper mapper) {
        this.jdbc = jdbc;
        this.mapper = mapper;
    }

    public List<Row> list(String sql, Object... args) {
        return jdbc.query(sql, (rs, index) -> row(rs), convert(args));
    }

    /** The first row, or null. */
    public Row first(String sql, Object... args) {
        List<Row> rows = list(sql, args);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    /** Returns the number of changed rows. */
    public int update(String sql, Object... args) {
        return jdbc.update(sql, convert(args));
    }

    private Row row(ResultSet rs) throws SQLException {
        var meta = rs.getMetaData();
        var columns = new LinkedHashMap<String, Object>();
        for (int i = 1; i <= meta.getColumnCount(); i++) {
            Object value;
            if (meta.getColumnTypeName(i).equals("jsonb")) {
                String json = rs.getString(i);
                value = json == null ? null : mapper.readTree(json);
            } else {
                value = rs.getObject(i);
                if (value instanceof Timestamp timestamp) {
                    value = timestamp.toInstant();
                }
            }
            columns.put(meta.getColumnLabel(i), value);
        }
        return new Row(columns);
    }

    private Object[] convert(Object[] args) {
        var converted = new Object[args.length];
        for (int i = 0; i < args.length; i++) {
            converted[i] = switch (args[i]) {
                case JsonNode json -> json.toString();
                case Map<?, ?> map -> mapper.writeValueAsString(map);
                case Collection<?> list -> mapper.writeValueAsString(list);
                case Instant instant -> instant.atOffset(ZoneOffset.UTC);
                case null, default -> args[i];
            };
        }
        return converted;
    }
}
