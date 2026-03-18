import com.poco.core.invest.api.response.InvestmentAccountConnectionResponse;
import com.poco.core.invest.domain.model.InvestmentAccountConnection;
import com.poco.core.invest.domain.repository.InvestmentAccountConnectionRepository;
import com.poco.core.global.response.BaseResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Tag(name = "Invest Order", description = "가상 투자 주문 관리 API")
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class InvestmentOrderController {

    private final InvestmentOrderService investmentOrderService;
    private final InvestmentAccountConnectionRepository connectionRepository;

    @Operation(summary = "사용자 증권 계좌 연동 상태 조회", description = "사용자의 증권 계좌 연동 상태 목록을 조회합니다.")
    @GetMapping("/users/{userId}/investment-account-connections")
    public BaseResponse<List<InvestmentAccountConnectionResponse>> getConnectionStatus(@PathVariable Long userId) {
        List<InvestmentAccountConnectionResponse> responses = connectionRepository.findAllByUserId(userId).stream()
                .map(c -> InvestmentAccountConnectionResponse.builder()
                        .investmentAccountConnectionId(c.getId())
                        .institutionCode(c.getInstitutionCode())
                        .connectionStatus(c.getConnectionStatus().name())
                        .connectedAt(c.getConnectedAt())
                        .build())
                .collect(Collectors.toList());
        return BaseResponse.ok(responses);
    }

    @Operation(summary = "가상 투자 주문 생성", description = "특정 증권 계좌에 대해 ETF 가상 매수·매도 주문을 생성합니다.")
    @PostMapping("/investment-orders")
    public BaseResponse<InvestmentOrderResponse> placeOrder(@RequestBody InvestmentOrderRequest request) {
        return BaseResponse.ok(investmentOrderService.placeOrder(request));
    }

    @Operation(summary = "증권 계좌 주문 내역 조회", description = "특정 증권 계좌의 가상 매수·매도 주문 내역을 조회합니다.")
    @GetMapping("/investment-accounts/{investmentAccountId}/investment-orders")
    public BaseResponse<List<InvestmentOrderResponse>> getOrdersByAccount(@PathVariable Long investmentAccountId) {
        return BaseResponse.ok(investmentOrderService.getOrdersByAccount(investmentAccountId));
    }

    @Operation(summary = "가상 투자 주문 상세 조회", description = "특정 가상 투자 주문의 상세 정보를 조회합니다.")
    @GetMapping("/investment-orders/{investmentOrderId}")
    public BaseResponse<InvestmentOrderResponse> getOrderDetail(@PathVariable Long investmentOrderId) {
        return BaseResponse.ok(investmentOrderService.getOrderDetail(investmentOrderId));
    }

    @Operation(summary = "보유 종목 조회", description = "특정 증권 계좌의 보유 ETF 목록을 조회합니다.")
    @GetMapping("/investment-accounts/{investmentAccountId}/holdings")
    public BaseResponse<List<com.poco.core.invest.api.response.InvestmentHoldingResponse>> getHoldings(@PathVariable Long investmentAccountId) {
        return BaseResponse.ok(investmentOrderService.getHoldings(investmentAccountId));
    }
}
