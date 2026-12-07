package com.dji.fh.feature.dashboard.spi.sdk;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.net.URI;
import java.net.URISyntaxException;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.function.LongSupplier;
import org.springframework.core.env.Environment;

/** Optional topology discovery using the task SDK's configured platform identity. */
final class SuperDockTaskAirports {
    private static final List<String> MODELS = List.of("3-88104-0", "3-88105-0", "3-88106-0");
    private static final String PREFIX = "fh.skeleton.sdk.real.";
    private static final String PATH = "/gateway/device/api/v1/manager/device/topologies";
    private static final int PAGE_SIZE = 100;
    private static final int MAX_PAGES = 100;
    private static final long TOTAL_TIMEOUT_NANOS = Duration.ofSeconds(15).toNanos();
    private final Environment config;
    private final ObjectMapper mapper = new ObjectMapper();
    private final HttpClient client;
    private final LongSupplier nanoTime;

    SuperDockTaskAirports(Environment config) {
        this(config, HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(3))
                .followRedirects(HttpClient.Redirect.NEVER).build(), System::nanoTime);
    }

    SuperDockTaskAirports(Environment config, HttpClient client, LongSupplier nanoTime) {
        this.config = config;
        this.client = client;
        this.nanoTime = nanoTime;
    }

    List<String> list() {
        URI endpoint = endpoint();
        String header = config.getProperty(PREFIX + "http-auth-header-key", "");
        String value = config.getProperty(PREFIX + "http-auth-header-value", "");
        if (header.isBlank() || value.isBlank() || "auth_keys".equalsIgnoreCase(header)) {
            throw new IllegalStateException("Topology discovery requires configured HTTP authentication");
        }
        long startedAt = nanoTime.getAsLong();
        Set<String> sns = new LinkedHashSet<>();
        for (String model : MODELS) {
            long expectedTotal = -1;
            long expectedSize = -1;
            for (int page = 1; page <= MAX_PAGES; page++) {
                URI url = URI.create(endpoint + "?model_key=" + model + "&page_size=" + PAGE_SIZE
                        + "&page_num=" + page);
                HttpRequest request;
                try {
                    request = HttpRequest.newBuilder(url).timeout(remainingTimeout(startedAt))
                            .header("auth_keys", header).header(header, value).GET().build();
                } catch (IllegalArgumentException e) {
                    throw new IllegalStateException("Invalid topology HTTP configuration");
                }
                JsonNode root = read(request);
                remainingTimeout(startedAt);
                if (root == null || number(root.path("code")) != 0) throw invalidResponse();
                JsonNode rows = root.at("/data/list");
                JsonNode pagination = root.at("/data/pagination");
                long size = number(pagination.path("page_size"));
                long total = number(pagination.path("total"));
                if (number(pagination.path("page_num")) != page || size < 1 || size > PAGE_SIZE
                        || total < 0 || total > size * MAX_PAGES
                        || (page > 1 && (total != expectedTotal || size != expectedSize))) {
                    throw invalidResponse();
                }
                expectedTotal = total;
                expectedSize = size;
                if (total == 0 && page == 1 && (rows.isNull() || rows.isMissingNode())) break;
                long expectedRows = Math.min(size, total - (page - 1L) * size);
                if (!rows.isArray() || rows.size() != expectedRows) throw invalidResponse();
                for (JsonNode row : rows) {
                    if (!model.equals(row.at("/model_info/model_key").asText())
                            || !"airport".equals(row.at("/model_info/class").asText())) continue;
                    JsonNode sn = row.path("device_sn");
                    if (!sn.isTextual() || sn.textValue().isBlank()) throw invalidResponse();
                    sns.add(sn.textValue());
                }
                if ((long) page * size >= total) break;
            }
        }
        return List.copyOf(sns);
    }

    private URI endpoint() {
        try {
            String address = config.getRequiredProperty(PREFIX + "address");
            URI host = URI.create(address.contains("://") ? address : "https://" + address);
            int port = Integer.parseInt(config.getRequiredProperty(PREFIX + "port"));
            if (host.getHost() == null || host.getUserInfo() != null
                    || !Set.of("https", "http").contains(host.getScheme())
                    || (host.getRawPath() != null && !host.getRawPath().isEmpty() && !"/".equals(host.getRawPath()))
                    || host.getRawQuery() != null || host.getRawFragment() != null
                    || (host.getPort() != -1 && host.getPort() != port) || port < 1 || port > 65535) {
                throw new IllegalArgumentException();
            }
            return new URI(host.getScheme(), null, host.getHost(), port, PATH, null, null);
        } catch (IllegalArgumentException | IllegalStateException | URISyntaxException e) {
            throw new IllegalStateException("Invalid platform endpoint for topology discovery");
        }
    }

    private Duration remainingTimeout(long startedAt) {
        long remaining = TOTAL_TIMEOUT_NANOS - (nanoTime.getAsLong() - startedAt);
        if (remaining <= 0) throw new IllegalStateException("Airport topology deadline exceeded");
        return Duration.ofNanos(Math.min(remaining, Duration.ofSeconds(5).toNanos()));
    }

    private static long number(JsonNode node) {
        return node.isIntegralNumber() && node.canConvertToLong() ? node.longValue() : -1;
    }

    private static IllegalStateException invalidResponse() {
        return new IllegalStateException("Invalid airport topology response");
    }

    private JsonNode read(HttpRequest request) {
        try {
            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() != 200) {
                throw new IllegalStateException("Airport topology HTTP " + response.statusCode());
            }
            return mapper.readTree(response.body());
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Airport topology read interrupted", e);
        } catch (JsonProcessingException e) {
            // Avoid retaining arbitrary platform response bodies in exception logs.
            throw invalidResponse();
        } catch (IOException e) {
            throw new IllegalStateException("Airport topology read failed", e);
        }
    }
}
