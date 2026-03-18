import com.poco.core.invest.domain.model.InvestmentHolding;
import com.poco.core.invest.domain.repository.EtfProductRepository;
import com.poco.core.invest.domain.repository.InvestmentHoldingRepository;
import com.poco.core.invest.domain.repository.InvestmentOrderRepository;
import com.poco.core.global.error.exception.BaseException;
import com.poco.core.global.error.model.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class InvestmentOrderService {

    private final InvestmentOrderRepository investmentOrderRepository;
    private final EtfProductRepository etfProductRepository;
    private final InvestmentHoldingRepository investmentHoldingRepository;

    @Transactional
    public InvestmentOrderResponse placeOrder(InvestmentOrderRequest request) {
        EtfProduct product = etfProductRepository.findById(request.getEtfProductId())
                .orElseThrow(() -> new BaseException(ErrorCode.NOT_FOUND));

        BigDecimal totalAmount = request.getPrice().multiply(new BigDecimal(request.getQuantity()));

        // 가상 주문 생성 및 저장
        InvestmentOrder order = InvestmentOrder.builder()
                .investmentAccountId(request.getInvestmentAccountId())
                .etfProduct(product)
                .orderType(request.getOrderType())
                .quantity(request.getQuantity())
                .price(request.getPrice())
                .totalAmount(totalAmount)
                .orderStatus(InvestmentOrder.OrderStatus.FILLED)
                .orderedAt(LocalDateTime.now())
                .build();

        InvestmentOrder savedOrder = investmentOrderRepository.save(order);

        // 보유 현황 업데이트
        updateHoldings(request, product);

        return mapToResponse(savedOrder);
    }

    private void updateHoldings(InvestmentOrderRequest request, EtfProduct product) {
        InvestmentHolding holding = investmentHoldingRepository
                .findByInvestmentAccountIdAndEtfProductEtfProductId(request.getInvestmentAccountId(), product.getEtfProductId())
                .orElse(InvestmentHolding.builder()
                        .investmentAccountId(request.getInvestmentAccountId())
                        .etfProduct(product)
                        .quantity(0)
                        .averageBuyPrice(BigDecimal.ZERO)
                        .build());

        int delta = request.getOrderType() == InvestmentOrder.OrderType.BUY ? request.getQuantity() : -request.getQuantity();
        holding.updateHolding(delta, request.getPrice());

        investmentHoldingRepository.save(holding);
    }

    public List<InvestmentOrderResponse> getOrdersByAccount(Long accountId) {
        return investmentOrderRepository.findAllByInvestmentAccountIdOrderByOrderedAtDesc(accountId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public InvestmentOrderResponse getOrderDetail(Long orderId) {
        InvestmentOrder order = investmentOrderRepository.findById(orderId)
                .orElseThrow(() -> new BaseException(ErrorCode.NOT_FOUND));
        return mapToResponse(order);
    }

    public List<com.poco.core.invest.api.response.InvestmentHoldingResponse> getHoldings(Long investmentAccountId) {
        return investmentHoldingRepository.findAllByInvestmentAccountId(investmentAccountId).stream()
                .map(h -> com.poco.core.invest.api.response.InvestmentHoldingResponse.builder()
                        .holdingId(h.getHoldingId())
                        .etfProductId(h.getEtfProduct().getEtfProductId())
                        .quantity(h.getQuantity())
                        .averageBuyPrice(h.getAverageBuyPrice())
                        .build())
                .collect(Collectors.toList());
    }

    private InvestmentOrderResponse mapToResponse(InvestmentOrder order) {
        return InvestmentOrderResponse.builder()
                .investmentOrderId(order.getInvestmentOrderId())
                .investmentAccountId(order.getInvestmentAccountId())
                .etfProductId(order.getEtfProduct().getEtfProductId())
                .orderType(order.getOrderType())
                .quantity(order.getQuantity())
                .price(order.getPrice())
                .totalAmount(order.getTotalAmount())
                .orderStatus(order.getOrderStatus())
                .orderedAt(order.getOrderedAt())
                .build();
    }
}
