# POCO 서비스 시연 시나리오

---

## 1. 온보딩

계좌 인증부터 AI 예산 추천까지, 처음 한 번의 설정으로 자산관리 구조를 완성한다.

| 사용자 행동 | 시스템 반응 |
|------------|------------|
| 앱을 실행하고 온보딩을 시작한다 | 스플래시 화면 이후 온보딩 화면으로 진입한다 |
| 본인 명의 계좌번호를 입력하고 1원 계좌 인증을 요청한다 | 입력한 계좌로 1원이 입금되며, 입금자명 뒤 4자리 코드 확인으로 인증서가 발급된다 |
| 6자리 PIN을 설정한다 | 입력 시마다 키패드 배열이 무작위로 섞이며 보안 인증 수단이 등록된다 |
| 마이데이터 연동 기관을 선택하고 연동한다 | 금융 데이터를 불러오고 자산 분석을 준비한다 |
| AI 예산 추천을 요청한다 | 소비 내역을 분석하여 카테고리별 예산안을 생성한다 |
| 추천 예산을 확인하고 일부 항목을 조정한 뒤 확정한다 | 맞춤형 예산안이 저장되고 홈 화면으로 이동한다 |

<table style="width: 100%; border-collapse: collapse;">
  <tr>
    <td style="text-align: center; border: none;">
      <img src="../gif/onboarding_1.gif" width="340px"><br>
      <sub>인증서 발급</sub>
    </td>
    <td style="text-align: center; border: none;">
      <img src="../gif/onboarding_2.gif" width="340px"><br>
      <sub>마이데이터/오픈뱅킹 연동 및 급여 입력</sub>
    </td>
    <td style="text-align: center; border: none;">
      <img src="../gif/onboarding_3.gif" width="340px"><br>
      <sub>AI 예산 추천</sub>
    </td>
  </tr>
</table>

> 스플래시 → 1원 계좌 인증(인증서 발급) → PIN 설정 → AI 예산 추천 → 홈 화면 진입

---

## 2. 홈화면 및 이체

예산 현황을 한눈에 확인하고, 결제 전 카테고리 통장에서 주거래 계좌로 의식적 이체를 진행한다.

홈 화면에서는 주거래 계좌 잔액, 카테고리별 예산 소진율, D-데이 배지를 통해 소비 상황을 파악할 수 있다. 결제가 필요할 때는 해당 카테고리 통장에서 주거래 계좌로 직접 이체한 뒤 체크카드로 결제하는 구조로, 소비 전 한 번 더 판단하게 만드는 행동심리학적 마찰을 제공한다.

| 사용자 행동 | 시스템 반응 |
|------------|------------|
| 홈 화면에서 주거래 계좌 잔액과 카테고리 예산을 확인한다 | 잔액 부족 상태와 카테고리별 예산 소진율을 시각적으로 표시한다 |
| 카테고리 칩의 D-데이 배지를 탭한다 | AI 예산 소진 예측 기반의 경고 메시지가 말풍선으로 표시된다 |
| 이체를 결정하고 칩의 이체 버튼을 탭한다 | 이체 화면이 열리고 출금 계좌(카테고리 통장)와 잔액이 자동 설정된다 |
| 금액을 입력하고 PIN으로 이체를 승인한다 | 이체가 완료되고 주거래 계좌 잔액이 즉시 갱신된다 |

```
카테고리 통장  →  주거래 계좌  →  결제
```

<table style="width: 100%; border-collapse: collapse;">
  <tr>
    <td style="text-align: center; border: none;">
      <img src="../gif/home.png" width="340px"><br>
      <sub>홈화면</sub>
    </td>
    <td style="text-align: center; border: none;">
      <img src="../gif/transfer.gif" width="340px"><br>
      <sub>이체</sub>
    </td>
  </tr>
</table>

> 홈 화면 진입 → D-데이 배지 & AI 코멘트 확인 → 카테고리 통장에서 이체 → PIN 승인 → 잔액 갱신

---

## 3. 급여 입금

월급이 입금되면 사전에 설정한 예산 구조에 따라 자금이 카테고리별로 자동 분배된다.

POCO는 월급 입금을 감지하는 즉시 홈 화면에 자동 분배 제안을 표시한다. 사용자가 승인하면 식비, 교통비, 쇼핑비 등 카테고리 통장으로 자금이 이동하고, 각 잔액이 즉시 반영된다.

| 사용자 행동 | 시스템 반응 |
|------------|------------|
| 홈 화면에 진입한다 | 월급 입금을 감지하고 자동 분배 제안을 팝업으로 표시한다 |
| 자동 분배 제안을 확인한다 | 식비, 교통비, 쇼핑비 등 카테고리별 분배 금액을 안내한다 |
| 분배 진행을 승인한다 | 설정된 예산 기준에 따라 자금이 각 카테고리 통장으로 이동한다 |
| 분배 완료 화면을 확인한다 | 분배 결과와 최신 잔액 정보가 반영된다 |

<table style="width: 100%; border-collapse: collapse;">
  <tr>
    <td style="text-align: center; border: none;">
      <img src="../gif/salary.png" width="340px"><br>
      <sub>급여 입금</sub>
    </td>
    <td style="text-align: center; border: none;">
      <img src="../gif/home2.png" width="340px"><br>
      <sub>급여 입금 후</sub>
    </td>
  </tr>
</table>

> 홈 진입 → 월급 감지 → 분배 제안 팝업 → 승인 → 카테고리 통장 잔액 갱신

---

## 4. 리포트 & 카드 추천

이번 달 소비를 한눈에 파악하고, 소비 패턴에 맞는 카드를 추천받는다.

| 사용자 행동 | 시스템 반응 |
|------------|------------|
| 홈 화면에서 과소비 위험 알림을 확인한다 | 소비 경고 배지와 안내 메시지를 표시한다 |
| 리포트 화면으로 이동한다 | 월간 소비 리포트와 카테고리별 지출 비중을 보여준다 |
| 특정 카테고리를 선택한다 | 해당 카테고리의 소비 금액과 최근 추이를 시각화하여 제공한다 |
| 소비 인사이트를 확인한다 | AI 기반 요약 문구를 통해 소비 패턴을 설명한다 |
| 카드 추천 탭으로 이동한다 | 소비 패턴을 분석하여 혜택이 최적화된 카드 목록을 추천한다 |

<table style="width: 100%; border-collapse: collapse;">
  <tr>
    <td style="text-align: center; border: none;">
      <img src="../gif/report.gif" width="340px"><br>
      <sub>리포트</sub>
    </td>
    <td style="text-align: center; border: none;">
      <img src="../gif/card.gif" width="340px"><br>
      <sub>카드 추천</sub>
    </td>
  </tr>
</table>

> 과소비 경고 확인 → 리포트 진입 → 카테고리 선택 → AI 인사이트 → 카드 추천 확인

---

## 5. 증권

잉여 자금을 실시간 시세 기반으로 투자까지 연결한다.

| 사용자 행동 | 시스템 반응 |
|------------|------------|
| 투자 탭으로 이동한다 | 예수금과 AI 추천 ETF 상품 목록을 표시한다 |
| 추천 상품 카드를 탭해 상세 화면으로 진입한다 | 과거 캔들 데이터를 불러오고 WebSocket으로 실시간 시세 수신을 시작한다 |
| LIVE 뱃지와 실시간 캔들 차트, RSI 지표를 확인한다 | 1분봉 캔들이 실시간으로 갱신되고 RSI·이동평균(MA5) 지표가 표시된다 |
| 수량을 입력하고 매수를 진행한다 | 주문이 완료되고 예수금 및 보유 ETF 목록이 즉시 갱신된다 |

<table style="width: 100%; border-collapse: collapse;">
  <tr>
    <td style="text-align: center; border: none;">
      <img src="../gif/invest.gif" width="340px"><br>
      <sub>증권</sub>
    </td>
  </tr>
</table>

> 투자 탭 진입 → 추천 상품 상세 → LIVE 캔들 & RSI 확인 → 매수 → 예수금 갱신