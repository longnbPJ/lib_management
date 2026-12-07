package com.along.library.util;

import lombok.extern.slf4j.Slf4j;
import org.apache.commons.net.ntp.NTPUDPClient;
import org.apache.commons.net.ntp.TimeInfo;
import org.springframework.stereotype.Service;

import java.net.InetAddress;
import java.time.*;

@Service
@Slf4j
public class NtpTimeService {

    private static final String NTP_SERVER = "time.google.com";
    private static final ZoneId ZONE_VN = ZoneId.of("Asia/Ho_Chi_Minh");

    private Instant getNetworkTime() {
        NTPUDPClient client = new NTPUDPClient();
        client.setDefaultTimeout(2000);

        try {
            client.open();
            InetAddress address = InetAddress.getByName(NTP_SERVER);
            TimeInfo info = client.getTime(address);
            info.computeDetails();

            long time = info.getMessage().getTransmitTimeStamp().getTime();
            return Instant.ofEpochMilli(time);

        } catch (Exception e) {
            log.error("NTP error, using fallback system time", e);
            return Instant.now();
        } finally {
            client.close();
        }
    }

    public LocalDateTime now() {
        return LocalDateTime.ofInstant(getNetworkTime(), ZONE_VN);
    }

    public LocalDateTime nowUtc() {
        return LocalDateTime.ofInstant(getNetworkTime(), ZoneOffset.UTC);
    }
}
