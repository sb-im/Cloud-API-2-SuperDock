package com.dji.fh.feature.dashboard.spi.sdk;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.function.Function;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.mock.env.MockEnvironment;

/** Local synthetic HTTP responses only: no platform credentials or device calls. */
class SuperDockTaskAirportsTest {
    private HttpServer server;
    private MockEnvironment environment;
    private Function<String, String> response;
    private int status = 200;
    private final List<String> queries = new CopyOnWriteArrayList<>();
    private final List<String> headers = new CopyOnWriteArrayList<>();

    @BeforeEach
    void start() throws Exception {
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        response = query -> page(1, 100, 0, "[]");
        server.createContext("/gateway/device/api/v1/manager/device/topologies", exchange -> {
            String query = exchange.getRequestURI().getQuery();
            queries.add(query);
            headers.add(exchange.getRequestHeaders().getFirst("auth_keys") + ":"
                    + exchange.getRequestHeaders().getFirst("X-Synthetic-Auth"));
            byte[] body = response.apply(query).getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(status, body.length);
            exchange.getResponseBody().write(body);
            exchange.close();
        });
        server.start();
        String prefix = "fh.skeleton.sdk.real.";
        environment = new MockEnvironment()
                .withProperty(prefix + "address", "http://127.0.0.1")
                .withProperty(prefix + "port", Integer.toString(server.getAddress().getPort()))
                .withProperty(prefix + "http-auth-header-key", "X-Synthetic-Auth")
                .withProperty(prefix + "http-auth-header-value", "synthetic-test-value");
    }

    @AfterEach
    void stop() { server.stop(0); }

    @Test
    void queriesAllThreeRealModelsAndUsesConfiguredIdentity() {
        response = query -> {
            String model = query.split("&")[0].substring("model_key=".length());
            return page(1, 100, 1, "[" + row("fixture-" + model, model, "airport") + "]");
        };
        assertThat(new SuperDockTaskAirports(environment).list()).containsExactly(
                "fixture-3-88104-0", "fixture-3-88105-0", "fixture-3-88106-0");
        assertThat(queries).hasSize(3);
        assertThat(headers).containsOnly("X-Synthetic-Auth:synthetic-test-value");
    }

    @Test
    void followsPagesFiltersOtherModelsAndDeduplicates() {
        response = query -> {
            if (!query.contains("model_key=3-88105-0")) return page(1, 100, 0, "[]");
            if (query.contains("page_num=1")) return page(1, 2, 4, "["
                    + row("fixture-a", "3-88105-0", "airport") + ","
                    + row("fixture-other-model", "3-88106-0", "airport") + "]");
            return page(2, 2, 4, "[" + row("fixture-a", "3-88105-0", "airport") + ","
                    + row("fixture-drone", "3-88105-0", "drone") + "]");
        };
        assertThat(new SuperDockTaskAirports(environment).list()).containsExactly("fixture-a");
        assertThat(queries).hasSize(4);
    }

    @ParameterizedTest
    @ValueSource(strings = {"[]", "null", "MISSING"})
    void permitsEmptyFirstPageWhenTotalIsZero(String rows) {
        response = query -> page(1, 100, 0, rows);
        assertThat(new SuperDockTaskAirports(environment).list()).isEmpty();
        assertThat(queries).hasSize(3);
    }

    @ParameterizedTest
    @ValueSource(strings = {"{}", "42", "\"wrong\""})
    void rejectsWrongListTypesEvenWhenTotalIsZero(String rows) {
        response = query -> page(1, 100, 0, rows);
        assertThatThrownBy(() -> new SuperDockTaskAirports(environment).list())
                .isInstanceOf(IllegalStateException.class).hasMessage("Invalid airport topology response");
    }

    @ParameterizedTest
    @ValueSource(strings = {"[]", "null", "MISSING"})
    void rejectsIncompleteNonemptyResult(String rows) {
        response = query -> page(1, 100, 1, rows);
        assertThatThrownBy(() -> new SuperDockTaskAirports(environment).list())
                .isInstanceOf(IllegalStateException.class);
    }

    @Test
    void rejectsIncorrectPagination() {
        response = query -> page(2, 100, 0, "[]");
        assertThatThrownBy(() -> new SuperDockTaskAirports(environment).list())
                .isInstanceOf(IllegalStateException.class);
        response = query -> page(1, 0, 0, "[]");
        assertThatThrownBy(() -> new SuperDockTaskAirports(environment).list())
                .isInstanceOf(IllegalStateException.class);
    }

    @Test
    void rejectsBusinessErrorsHttpErrorsAndInvalidJson() {
        response = query -> "{\"code\":9,\"data\":{}}";
        assertThatThrownBy(() -> new SuperDockTaskAirports(environment).list())
                .isInstanceOf(IllegalStateException.class);
        status = 503;
        assertThatThrownBy(() -> new SuperDockTaskAirports(environment).list())
                .isInstanceOf(IllegalStateException.class).hasMessage("Airport topology HTTP 503");
        status = 200;
        response = query -> "invalid-json";
        assertThatThrownBy(() -> new SuperDockTaskAirports(environment).list())
                .isInstanceOf(IllegalStateException.class);
    }

    @Test
    void doesNotTurnReadFailuresIntoEmptyResults() {
        server.stop(0);
        assertThatThrownBy(() -> new SuperDockTaskAirports(environment).list())
                .isInstanceOf(IllegalStateException.class).hasMessage("Airport topology read failed");
    }


    @ParameterizedTest
    @ValueSource(strings = {"", "null", "[]", "{}"})
    void rejectsMissingOrNonObjectResponse(String body) {
        response = query -> body;
        assertThatThrownBy(() -> new SuperDockTaskAirports(environment).list())
                .isInstanceOf(IllegalStateException.class).hasMessage("Invalid airport topology response");
    }

    @ParameterizedTest
    @ValueSource(strings = {"code", "page_num", "page_size", "total"})
    void doesNotCoercePaginationOrBusinessCode(String field) {
        String valid = page(1, 100, 0, "[]");
        for (String bad : List.of("\"0\"", "0.5", "null", "true", "9223372036854775808")) {
            response = query -> valid.replaceAll("\"" + field + "\":\\d+", "\"" + field + "\":" + bad);
            assertThatThrownBy(() -> new SuperDockTaskAirports(environment).list())
                    .as("field=%s value=%s", field, bad).isInstanceOf(IllegalStateException.class);
        }
    }

    @Test
    void rejectsContradictoryRowCountsAndExcessiveTotals() {
        for (String body : List.of(
                page(1, 100, 0, "[" + row("fixture-a", "3-88104-0", "airport") + "]"),
                page(1, 100, 2, "[" + row("fixture-a", "3-88104-0", "airport") + "]"),
                page(1, 100, 10001, "[]"), page(1, 101, 0, "[]"))) {
            response = query -> body;
            assertThatThrownBy(() -> new SuperDockTaskAirports(environment).list())
                    .isInstanceOf(IllegalStateException.class);
        }
    }

    @ParameterizedTest
    @ValueSource(strings = {"total", "page_size"})
    void rejectsPaginationChangingBetweenPages(String field) {
        response = query -> {
            String rows = "[" + row("fixture-a", "3-88104-0", "airport") + "]";
            if (query.contains("page_num=1")) return page(1, 1, 2, rows);
            return page(2, field.equals("page_size") ? 2 : 1, field.equals("total") ? 3 : 2, rows);
        };
        assertThatThrownBy(() -> new SuperDockTaskAirports(environment).list())
                .isInstanceOf(IllegalStateException.class);
        assertThat(queries).hasSize(2);
    }

    @ParameterizedTest
    @ValueSource(strings = {"123", "null", "\" \"", "{}"})
    void rejectsInvalidSnOnMatchingAirport(String sn) {
        response = query -> page(1, 100, 1, "["
                + row("fixture-a", "3-88104-0", "airport").replace("\"fixture-a\"", sn) + "]");
        assertThatThrownBy(() -> new SuperDockTaskAirports(environment).list())
                .isInstanceOf(IllegalStateException.class);
    }

    @ParameterizedTest
    @ValueSource(strings = {"ftp://example.invalid", "http://user:pass@example.invalid",
            "http://example.invalid/path", "http://example.invalid?q=x", "http://example.invalid#x",
            "http://example.invalid:1", "http://"})
    void rejectsAmbiguousEndpointsBeforeSendingCredentials(String address) {
        environment.setProperty("fh.skeleton.sdk.real.address", address);
        assertThatThrownBy(() -> new SuperDockTaskAirports(environment).list())
                .isInstanceOf(IllegalStateException.class)
                .hasMessage("Invalid platform endpoint for topology discovery");
        assertThat(queries).isEmpty();
    }

    @ParameterizedTest
    @ValueSource(strings = {"0", "65536", "not-a-port"})
    void rejectsInvalidPorts(String port) {
        environment.setProperty("fh.skeleton.sdk.real.port", port);
        assertThatThrownBy(() -> new SuperDockTaskAirports(environment).list())
                .isInstanceOf(IllegalStateException.class);
        assertThat(queries).isEmpty();
    }

    @Test
    void rejectsMissingAuthenticationAndInvalidHeaderWithoutLeakingValues() {
        environment.setProperty("fh.skeleton.sdk.real.http-auth-header-value", "");
        assertThatThrownBy(() -> new SuperDockTaskAirports(environment).list())
                .isInstanceOf(IllegalStateException.class);
        environment.setProperty("fh.skeleton.sdk.real.http-auth-header-value", "synthetic\r\ninvalid");
        assertThatThrownBy(() -> new SuperDockTaskAirports(environment).list())
                .isInstanceOf(IllegalStateException.class).hasMessage("Invalid topology HTTP configuration");
        environment.setProperty("fh.skeleton.sdk.real.http-auth-header-key", "auth_keys");
        assertThatThrownBy(() -> new SuperDockTaskAirports(environment).list())
                .isInstanceOf(IllegalStateException.class);
        assertThat(queries).isEmpty();
    }

    @Test
    void rejectsRedirectsRatherThanForwardingIdentity() {
        status = 302;
        assertThatThrownBy(() -> new SuperDockTaskAirports(environment).list())
                .isInstanceOf(IllegalStateException.class).hasMessage("Airport topology HTTP 302");
        assertThat(queries).hasSize(1);
    }

    @Test
    void enforcesOneDeadlineAcrossAllModels() {
        var now = new java.util.concurrent.atomic.AtomicLong();
        response = query -> {
            now.addAndGet(java.time.Duration.ofSeconds(8).toNanos());
            return page(1, 100, 0, "[]");
        };
        var reader = new SuperDockTaskAirports(environment, java.net.http.HttpClient.newHttpClient(), now::get);
        assertThatThrownBy(reader::list).isInstanceOf(IllegalStateException.class)
                .hasMessage("Airport topology deadline exceeded");
        assertThat(queries).hasSize(2);
    }

    @Test
    void preservesThreadInterruption() {
        var reader = new SuperDockTaskAirports(environment);
        try {
            Thread.currentThread().interrupt();
            assertThatThrownBy(reader::list).isInstanceOf(IllegalStateException.class)
                    .hasMessage("Airport topology read interrupted");
            assertThat(Thread.currentThread().isInterrupted()).isTrue();
        } finally {
            Thread.interrupted();
        }
    }

    private static String page(int number, int size, int total, String rows) {
        return "{\"code\":0,\"data\":{\"pagination\":{\"page_num\":" + number
                + ",\"page_size\":" + size + ",\"total\":" + total + "}"
                + (rows.equals("MISSING") ? "" : ",\"list\":" + rows) + "}}";
    }

    private static String row(String sn, String model, String deviceClass) {
        return "{\"device_sn\":\"" + sn + "\",\"online_status\":false,\"model_info\":{\"model_key\":\""
                + model + "\",\"class\":\"" + deviceClass + "\"}}";
    }
}
