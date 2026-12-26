package com.fresveg.marketplace.support;

import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/** Error responses in the shape the web app expects: {"error": "message"}. */
@RestControllerAdvice
public class ErrorHandler {
    private static final Logger LOG = LoggerFactory.getLogger(ErrorHandler.class);

    @ExceptionHandler
    ResponseEntity<Map<String, String>> api(ApiException e) {
        return body(e.status(), e.getMessage());
    }

    @ExceptionHandler
    ResponseEntity<Map<String, String>> unreadable(HttpMessageNotReadableException e) {
        return body(HttpStatus.BAD_REQUEST, "The request is not valid JSON.");
    }

    @ExceptionHandler
    ResponseEntity<Map<String, String>> notStorable(DataIntegrityViolationException e) {
        LOG.warn("The database rejected a value", e);
        return body(HttpStatus.BAD_REQUEST, "One of the values is too long, too large or already in use.");
    }

    @ExceptionHandler
    ResponseEntity<Map<String, String>> other(Exception e) {
        // Spring's own exceptions, such as an unknown address or a wrong method.
        if (e instanceof ErrorResponse response && response.getStatusCode().is4xxClientError()) {
            var status = HttpStatus.resolve(response.getStatusCode().value());
            return body(response.getStatusCode(), status == null ? "Invalid request." : status.getReasonPhrase());
        }
        LOG.error("Request failed", e);
        return body(HttpStatus.INTERNAL_SERVER_ERROR, "Something went wrong. Please try again.");
    }

    private static ResponseEntity<Map<String, String>> body(HttpStatusCode status, String message) {
        return ResponseEntity.status(status).body(Map.of("error", message));
    }
}
