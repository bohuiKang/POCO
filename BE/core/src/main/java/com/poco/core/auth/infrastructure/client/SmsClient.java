package com.poco.core.auth.infrastructure.client;

import com.solapi.sdk.SolapiClient;
import com.solapi.sdk.message.model.Message;
import com.solapi.sdk.message.service.DefaultMessageService;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * 솔라피(Solapi) SDK를 이용한 SMS 발송 클라이언트
 */
@Slf4j
@Component
public class SmsClient {

    @Value("${solapi.sms.apiKey}")
    private String apiKey;

    @Value("${solapi.sms.secretKey}")
    private String secretKey;

    @Value("${solapi.sms.senderPhone}")
    private String senderPhone;

    private DefaultMessageService messageService;

    @PostConstruct
    public void init() {
        this.messageService = SolapiClient.INSTANCE.createInstance(apiKey, secretKey);
        log.info("SmsClient initialized with sender: {}", senderPhone);
    }

    /**
     * 인증번호 SMS 발송
     * @param to 수신번호
     * @param code 인증번호
     */
    public void sendVerificationCode(String to, String code) {
        String text = String.format("[POCO]\n인증번호: [%s]\n타인에게는 절대 알려주지 마세요!", code);
        
        Message message = new Message();
        message.setFrom(senderPhone);
        message.setTo(to);
        message.setText(text);
        log.info("[SMS] 인증번호 발송: {}", code);

        // try {
        //     log.info("[SMS] 인증번호 발송: {}", code);
        //     this.messageService.send(message);
        // } catch (Exception e) {
        //     log.error("[SMS 발송 실패 상세 사유]: {}", e.getMessage());
        //     throw new CustomException(ErrorCode.AUTH_CODE_SEND_FAILED);
        // }
    }
}
