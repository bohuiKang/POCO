package com.poco.invest.domain.model;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;

@Entity
@Table(name = "accounts", schema = "invest")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class InvestmentAccount {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "account_id")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private InvestmentUser investmentUser;

    @Column(nullable = false, unique = true)
    private String accountNo;

    @Column(name = "account_name")
    private String accountName;  // 계좌 별칭

    @Column(name = "fin_account_no")
    private String finAccountNo;  // 금융망 미래에셋 계좌번호

    private String status;

    private BigDecimal cashBalance;

    public void addBalance(BigDecimal amount) {
        if (this.cashBalance == null) this.cashBalance = BigDecimal.ZERO;
        this.cashBalance = this.cashBalance.add(amount);
    }

    public void deductBalance(BigDecimal amount) {
        if (this.cashBalance == null) this.cashBalance = BigDecimal.ZERO;
        if (this.cashBalance.compareTo(amount) < 0) {
            throw new IllegalArgumentException("Insufficient balance in investment account");
        }
        this.cashBalance = this.cashBalance.subtract(amount);
    }

    public void updateCashBalance(BigDecimal balance) {
        this.cashBalance = balance;
    }
}
