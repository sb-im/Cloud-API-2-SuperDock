package com.dji.fh.feature.dashboard.spi.sdk;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;

import com.dji.fh.feature.dashboard.spi.FlightTaskQueryService;
import com.dji.fh.feature.user.repository.UserRepository;
import com.dji.fh.kernel.spi.query.DeviceQueryService;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;

class SdkDashboardAutoConfigurationTest {
    private final ApplicationContextRunner runner = new ApplicationContextRunner()
            .withUserConfiguration(SdkDashboardAutoConfiguration.class)
            .withBean(DeviceQueryService.class, () -> List::of)
            .withBean(UserRepository.class, () -> mock(UserRepository.class));

    @Test
    void nativeSdkModeDoesNotRequireTopologyConfiguration() {
        runner.withPropertyValues("fh.skeleton.sdk.mode=sdk").run(context -> {
            assertThat(context).hasNotFailed().hasSingleBean(FlightTaskQueryService.class)
                    .doesNotHaveBean(SuperDockTaskAirports.class);
        });
    }

    @Test
    void explicitEnablementAddsReaderWithoutSendingRequestsAtStartup() {
        runner.withPropertyValues("fh.skeleton.sdk.mode=sdk",
                "fh.skeleton.feature.dashboard.superdock-task-discovery-enabled=true").run(context -> {
                    assertThat(context).hasNotFailed().hasSingleBean(FlightTaskQueryService.class)
                            .hasSingleBean(SuperDockTaskAirports.class);
                });
    }

    @Test
    void explicitDisablementPreservesNativeQuery() {
        runner.withPropertyValues("fh.skeleton.sdk.mode=sdk",
                "fh.skeleton.feature.dashboard.superdock-task-discovery-enabled=false").run(context -> {
                    assertThat(context).hasNotFailed().hasSingleBean(FlightTaskQueryService.class)
                            .doesNotHaveBean(SuperDockTaskAirports.class);
                });
    }

    @Test
    void mockModeDoesNotActivateSdkOrTopologyDiscovery() {
        runner.withPropertyValues("fh.skeleton.sdk.mode=mock",
                "fh.skeleton.feature.dashboard.superdock-task-discovery-enabled=true").run(context -> {
                    assertThat(context).hasNotFailed().doesNotHaveBean(SuperDockTaskAirports.class)
                            .doesNotHaveBean(SdkDashboardAutoConfiguration.class);
                });
    }
}
