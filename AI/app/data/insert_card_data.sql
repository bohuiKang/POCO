-- ============================================
-- card_products + card_product_benefits INSERT
-- ============================================

BEGIN;

-- [1] card_products

INSERT INTO card_products (card_product_id, card_issuer_name, card_name, card_type_name, annual_fee, card_image_url, status, created_at, updated_at, baseline_performance) VALUES (1, '신한카드', '신한카드 나라사랑카드 체크', '체크', 0.0, 'https://d1c5n4ri2guedi.cloudfront.net/card/2933/card_img/46578/2933card.png', 'ACTIVE', NOW(), NOW(), 100000) ON CONFLICT (card_product_id) DO NOTHING;
INSERT INTO card_products (card_product_id, card_issuer_name, card_name, card_type_name, annual_fee, card_image_url, status, created_at, updated_at, baseline_performance) VALUES (2, 'KB국민카드', '노리2 체크카드(Global)', '체크', 0.0, 'https://d1c5n4ri2guedi.cloudfront.net/card/2423/card_img/27142/2423card.png', 'ACTIVE', NOW(), NOW(), 200000) ON CONFLICT (card_product_id) DO NOTHING;
INSERT INTO card_products (card_product_id, card_issuer_name, card_name, card_type_name, annual_fee, card_image_url, status, created_at, updated_at, baseline_performance) VALUES (3, '우체국', '라이프+플러스 체크카드', '체크', 0.0, 'https://d1c5n4ri2guedi.cloudfront.net/card/575/card_img/21312/575card.png', 'ACTIVE', NOW(), NOW(), 300000) ON CONFLICT (card_product_id) DO NOTHING;
INSERT INTO card_products (card_product_id, card_issuer_name, card_name, card_type_name, annual_fee, card_image_url, status, created_at, updated_at, baseline_performance) VALUES (4, 'KB국민카드', 'KB Youth Club 체크카드', '체크', 0.0, 'https://d1c5n4ri2guedi.cloudfront.net/card/2929/card_img/45849/2929card_1.png', 'ACTIVE', NOW(), NOW(), 200000) ON CONFLICT (card_product_id) DO NOTHING;
INSERT INTO card_products (card_product_id, card_issuer_name, card_name, card_type_name, annual_fee, card_image_url, status, created_at, updated_at, baseline_performance) VALUES (5, '신한카드', '신한카드 SOL트래블 체크', '체크', 0.0, 'https://d1c5n4ri2guedi.cloudfront.net/card/2667/card_img/32473/2660card.png', 'ACTIVE', NOW(), NOW(), 0) ON CONFLICT (card_product_id) DO NOTHING;
INSERT INTO card_products (card_product_id, card_issuer_name, card_name, card_type_name, annual_fee, card_image_url, status, created_at, updated_at, baseline_performance) VALUES (6, 'KB국민카드', '노리2 체크카드(KB Pay)', '체크', 0.0, 'https://d1c5n4ri2guedi.cloudfront.net/card/2422/card_img/27141/2422card.png', 'ACTIVE', NOW(), NOW(), 200000) ON CONFLICT (card_product_id) DO NOTHING;
INSERT INTO card_products (card_product_id, card_issuer_name, card_name, card_type_name, annual_fee, card_image_url, status, created_at, updated_at, baseline_performance) VALUES (7, '하나카드', '하나 나라사랑카드', '체크', 0.0, 'https://d1c5n4ri2guedi.cloudfront.net/card/2934/card_img/46852/2934card_2.png', 'ACTIVE', NOW(), NOW(), 0) ON CONFLICT (card_product_id) DO NOTHING;
INSERT INTO card_products (card_product_id, card_issuer_name, card_name, card_type_name, annual_fee, card_image_url, status, created_at, updated_at, baseline_performance) VALUES (8, 'KG모빌리언스', '모빌리언스카드', '체크', 0.0, 'https://d1c5n4ri2guedi.cloudfront.net/card/2321/card_img/23849/2321card.png', 'ACTIVE', NOW(), NOW(), 0) ON CONFLICT (card_product_id) DO NOTHING;
INSERT INTO card_products (card_product_id, card_issuer_name, card_name, card_type_name, annual_fee, card_image_url, status, created_at, updated_at, baseline_performance) VALUES (9, 'KB국민카드', 'KB 틴업 체크카드', '체크', 0.0, 'https://d1c5n4ri2guedi.cloudfront.net/card/2852/card_img/46803/2852card_1.png', 'ACTIVE', NOW(), NOW(), 0) ON CONFLICT (card_product_id) DO NOTHING;
INSERT INTO card_products (card_product_id, card_issuer_name, card_name, card_type_name, annual_fee, card_image_url, status, created_at, updated_at, baseline_performance) VALUES (10, 'KB국민카드', '토심이 첵첵 체크카드', '체크', 0.0, 'https://d1c5n4ri2guedi.cloudfront.net/card/2604/card_img/31223/2604card.png', 'ACTIVE', NOW(), NOW(), 300000) ON CONFLICT (card_product_id) DO NOTHING;
INSERT INTO card_products (card_product_id, card_issuer_name, card_name, card_type_name, annual_fee, card_image_url, status, created_at, updated_at, baseline_performance) VALUES (11, 'NH농협카드', 'NH20해봄체크카드', '체크', 0.0, 'https://d1c5n4ri2guedi.cloudfront.net/card/362/card_img/45717/362card.png', 'ACTIVE', NOW(), NOW(), 200000) ON CONFLICT (card_product_id) DO NOTHING;
INSERT INTO card_products (card_product_id, card_issuer_name, card_name, card_type_name, annual_fee, card_image_url, status, created_at, updated_at, baseline_performance) VALUES (12, '신한카드', '신한카드 SOL트립앤샵 체크', '체크', 0.0, 'https://d1c5n4ri2guedi.cloudfront.net/card/2935/card_img/46830/2935card_1.png', 'ACTIVE', NOW(), NOW(), 0) ON CONFLICT (card_product_id) DO NOTHING;
INSERT INTO card_products (card_product_id, card_issuer_name, card_name, card_type_name, annual_fee, card_image_url, status, created_at, updated_at, baseline_performance) VALUES (13, '신한카드', 'K-패스 신한카드 체크', '체크', 0.0, 'https://d1c5n4ri2guedi.cloudfront.net/card/2693/card_img/33495/2692card.png', 'ACTIVE', NOW(), NOW(), 200000) ON CONFLICT (card_product_id) DO NOTHING;
INSERT INTO card_products (card_product_id, card_issuer_name, card_name, card_type_name, annual_fee, card_image_url, status, created_at, updated_at, baseline_performance) VALUES (14, 'KB국민카드', '직장인보너스체크카드', '체크', 0.0, 'https://d1c5n4ri2guedi.cloudfront.net/card/350/card_img/20594/350card.png', 'ACTIVE', NOW(), NOW(), 200000) ON CONFLICT (card_product_id) DO NOTHING;
INSERT INTO card_products (card_product_id, card_issuer_name, card_name, card_type_name, annual_fee, card_image_url, status, created_at, updated_at, baseline_performance) VALUES (15, '삼성카드', 'K-패스 삼성체크카드', '체크', 0.0, 'https://d1c5n4ri2guedi.cloudfront.net/card/2563/card_img/29688/2563card.png', 'ACTIVE', NOW(), NOW(), 300000) ON CONFLICT (card_product_id) DO NOTHING;
INSERT INTO card_products (card_product_id, card_issuer_name, card_name, card_type_name, annual_fee, card_image_url, status, created_at, updated_at, baseline_performance) VALUES (16, '신한카드', '신한카드 플리 체크(산리오캐릭터즈)', '체크', 0.0, 'https://d1c5n4ri2guedi.cloudfront.net/card/2492/card_img/28476/2492card.png', 'ACTIVE', NOW(), NOW(), 0) ON CONFLICT (card_product_id) DO NOTHING;
INSERT INTO card_products (card_product_id, card_issuer_name, card_name, card_type_name, annual_fee, card_image_url, status, created_at, updated_at, baseline_performance) VALUES (17, 'KB국민카드', '스타플러스 체크카드', '체크', 0.0, 'https://d1c5n4ri2guedi.cloudfront.net/card/2588/card_img/30834/2588card.png', 'ACTIVE', NOW(), NOW(), 0) ON CONFLICT (card_product_id) DO NOTHING;
INSERT INTO card_products (card_product_id, card_issuer_name, card_name, card_type_name, annual_fee, card_image_url, status, created_at, updated_at, baseline_performance) VALUES (18, 'KB국민카드', '청춘대로 싱글 체크카드', '체크', 0.0, 'https://d1c5n4ri2guedi.cloudfront.net/card/335/card_img/20579/335card.png', 'ACTIVE', NOW(), NOW(), 300000) ON CONFLICT (card_product_id) DO NOTHING;
INSERT INTO card_products (card_product_id, card_issuer_name, card_name, card_type_name, annual_fee, card_image_url, status, created_at, updated_at, baseline_performance) VALUES (19, '삼성카드', '삼성체크카드 & CASHBACK', '체크', 0.0, 'https://d1c5n4ri2guedi.cloudfront.net/card/394/card_img/28057/394card.png', 'ACTIVE', NOW(), NOW(), 0) ON CONFLICT (card_product_id) DO NOTHING;
INSERT INTO card_products (card_product_id, card_issuer_name, card_name, card_type_name, annual_fee, card_image_url, status, created_at, updated_at, baseline_performance) VALUES (20, 'MG새마을금고', '카카오페이 체크카드', '체크', 0.0, 'https://d1c5n4ri2guedi.cloudfront.net/card/2094/card_img/21906/2094card.png', 'ACTIVE', NOW(), NOW(), 150000) ON CONFLICT (card_product_id) DO NOTHING;
INSERT INTO card_products (card_product_id, card_issuer_name, card_name, card_type_name, annual_fee, card_image_url, status, created_at, updated_at, baseline_performance) VALUES (21, 'KB국민카드', '스타체크카드', '체크', 0.0, 'https://d1c5n4ri2guedi.cloudfront.net/card/351/card_img/20595/351card.png', 'ACTIVE', NOW(), NOW(), 200000) ON CONFLICT (card_product_id) DO NOTHING;
INSERT INTO card_products (card_product_id, card_issuer_name, card_name, card_type_name, annual_fee, card_image_url, status, created_at, updated_at, baseline_performance) VALUES (22, 'KB국민카드', 'KB국민 기후동행체크카드', '체크', 0.0, 'https://d1c5n4ri2guedi.cloudfront.net/card/2770/card_img/38060/2770card.png', 'ACTIVE', NOW(), NOW(), 0) ON CONFLICT (card_product_id) DO NOTHING;
INSERT INTO card_products (card_product_id, card_issuer_name, card_name, card_type_name, annual_fee, card_image_url, status, created_at, updated_at, baseline_performance) VALUES (23, '신한카드', '신한 후불 기후동행 체크카드', '체크', 0.0, 'https://d1c5n4ri2guedi.cloudfront.net/card/2767/card_img/38057/2767card.png', 'ACTIVE', NOW(), NOW(), 200000) ON CONFLICT (card_product_id) DO NOTHING;
INSERT INTO card_products (card_product_id, card_issuer_name, card_name, card_type_name, annual_fee, card_image_url, status, created_at, updated_at, baseline_performance) VALUES (24, '카카오뱅크', '카카오뱅크 스마트 하이패스카드', '체크', 0.0, 'https://d1c5n4ri2guedi.cloudfront.net/card/2910/card_img/44943/2910card.png', 'ACTIVE', NOW(), NOW(), 0) ON CONFLICT (card_product_id) DO NOTHING;
INSERT INTO card_products (card_product_id, card_issuer_name, card_name, card_type_name, annual_fee, card_image_url, status, created_at, updated_at, baseline_performance) VALUES (25, 'NH농협카드', '내일배움체크카드', '체크', 0.0, 'https://d1c5n4ri2guedi.cloudfront.net/card/367/card_img/20608/367card.png', 'ACTIVE', NOW(), NOW(), 0) ON CONFLICT (card_product_id) DO NOTHING;
INSERT INTO card_products (card_product_id, card_issuer_name, card_name, card_type_name, annual_fee, card_image_url, status, created_at, updated_at, baseline_performance) VALUES (26, '신한카드', '신한카드 S-Line 체크', '체크', 0.0, 'https://d1c5n4ri2guedi.cloudfront.net/card/294/card_img/20517/294card.png', 'ACTIVE', NOW(), NOW(), 300000) ON CONFLICT (card_product_id) DO NOTHING;
INSERT INTO card_products (card_product_id, card_issuer_name, card_name, card_type_name, annual_fee, card_image_url, status, created_at, updated_at, baseline_performance) VALUES (27, '하나카드', '알뜰교통 비바 e 플래티늄 체크카드', '체크', 0.0, 'https://d1c5n4ri2guedi.cloudfront.net/card/746/card_img/27830/746card.png', 'ACTIVE', NOW(), NOW(), 250000) ON CONFLICT (card_product_id) DO NOTHING;

-- [2] card_product_benefits

INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (1, 1, '테마파크 최대 50% 할인', '여가비', 50.0, 0, $테마파크 최대 50% 할인
- 에버랜드, 롯데월드, 서울랜드 자유이용권 50% 할인
- 캐리비안베이 입장권 30% 할인
- 테마파크별 일 1회, 연 3회 할인
- 신한카드 나라사랑카드 체크의 전월(1일~말일) 이용금액이 30만원 이상인 경우 적용됩니다.
- 본인 자유이용권 및 입장권에 한하여 할인됩니다.$, $군마트 20% 캐시백
대중교통 20% 캐시백
CGV 관람권 6천원 제공
해외이용 1% 캐시백
CU 편의점 행사상품 10% 할인
Multi Membership 서비스$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (2, 1, 'CU 편의점 행사상품 10% 할인', '쇼핑', 10.0, 0, $CU 편의점 행사상품 10% 즉시할인
- 할인방법 : 즉시할인 대상 행사상품 10% 즉시할인
- 월 최대 5,000원 까지 할인됩니다.
- CU 오프라인 매장 및 포켓CU앱을 통한 결제 건에 대해 서비스가 제공됩니다.
- 전월 이용금액 관계 없이 서비스가 제공됩니다.
- 편의점 20% 캐시백과 중복 적용이 가능합니다.(단, 중복적용 될 경우 캐시백 서비스는 즉시할인 금액이 차감된 금액에서 적용됩니다.)
- 타 결제수단과 복합 결제 시 할인 적용 불가합니다. (전액 신한카드 나라사랑카드 체크 결제 시에만 적용)
- 일부 CU매장의 경우 할인 적용 불가합니다.
- 신한 SOL페이 외 일부 간편결제 건은 할인 적용 제외됩니다.$, $군마트 20% 캐시백
대중교통 20% 캐시백
CGV 관람권 6천원 제공
테마파크 최대 50% 할인
해외이용 1% 캐시백
Multi Membership 서비스$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (1, 2, '카페 10% 할인', '식비', 10.0, 0, $[일상] 스타벅스, 커피빈 10% 할인
- 전월 이용실적 조건 없음
- 건당 이용조건 없음
- 월 할인한도 : 3천원 (월 3만원 이용금액까지 할인)
- 스타벅스는 사이렌오더 결제 포함
- 할인제외 : 상품권/선불카드(선불전자지급수단 포함) 구입 및 충전, 백화점, 대형마트, 철도·역사, 호텔 등에 입점한 가맹점 등
- 본인회원 기준으로 월간 통합할인한도 내에서 혜택이 제공됩니다.$, $게임 10% 할인
공연 티켓 10% 할인
미용실 5% 할인
편의점 5% 할인
통신요금 2,500원 할인
넷플릭스 1,000원 할인
배달의 민족 1,000원 할인
해외 가맹점 2% 할인
공항라운지 무료$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (2, 2, '게임 10% 할인', '기타', 10.0, 0, $[일상] 구글플레이스토어, 앱스토어 10% 할인
- 전월 이용실적 20만원 이상 시 제공
- 건당 이용조건 없음
- 월 할인한도 : 5천원 (월 5만원 이용금액까지 할인)
- 가맹점명이 ''구글플레이스토어'', ''앱스토어''로 등록된 KB국민카드 가맹점에 한하여 제공
- 본인회원 기준으로 월간 통합할인한도 내에서 혜택이 제공됩니다.$, $카페 10% 할인
공연 티켓 10% 할인
미용실 5% 할인
편의점 5% 할인
통신요금 2,500원 할인
넷플릭스 1,000원 할인
배달의 민족 1,000원 할인
해외 가맹점 2% 할인
공항라운지 무료$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (3, 2, '공연 티켓 10% 할인', '기타', 10.0, 0, $[일상] 인터파크 티켓 10% 할인
- 전월 이용실적 20만원 이상 시 제공
- 건당 이용조건 없음
- 월 할인한도 : 7천원 (월 7만원 이용금액까지 할인)
- 공연 티켓 예매 시에만 제공
- 본인회원 기준으로 월간 통합할인한도 내에서 혜택이 제공됩니다.$, $카페 10% 할인
게임 10% 할인
미용실 5% 할인
편의점 5% 할인
통신요금 2,500원 할인
넷플릭스 1,000원 할인
배달의 민족 1,000원 할인
해외 가맹점 2% 할인
공항라운지 무료$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (4, 2, '미용실 5% 할인', '뷰티', 5.0, 0, $[일상] 올리브영, 미용실 업종 5% 할인
- 전월 이용실적 20만원 이상 시 제공
- 건당 이용조건 없음
- 월 할인한도 : 2천원 (월 4만원 이용금액까지 할인)
- KB국민카드 업종 분류 기준에 따라 지정 업종에 한하여 적용
- 본인회원 기준으로 월간 통합할인한도 내에서 혜택이 제공됩니다.$, $카페 10% 할인
게임 10% 할인
공연 티켓 10% 할인
편의점 5% 할인
통신요금 2,500원 할인
넷플릭스 1,000원 할인
배달의 민족 1,000원 할인
해외 가맹점 2% 할인
공항라운지 무료$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (5, 2, '편의점 5% 할인', '식비', 5.0, 0, $[일상] GS25, CU 5% 할인
- 전월 이용실적 20만원 이상 시 제공
- 건당 이용조건 없음
- 월 할인한도 : 2천원 (월 4만원 이용금액까지 할인)
- 할인제외: 상품권/선불카드(선불전자지급수단 포함) 구입 및 충전 금액
- 본인회원 기준으로 월간 통합할인한도 내에서 혜택이 제공됩니다.$, $카페 10% 할인
게임 10% 할인
공연 티켓 10% 할인
미용실 5% 할인
통신요금 2,500원 할인
넷플릭스 1,000원 할인
배달의 민족 1,000원 할인
해외 가맹점 2% 할인
공항라운지 무료$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (6, 2, '해외 가맹점 2% 할인', '기타', 2.0, 0, '[Global] 해외 가맹점 2% 할인', $카페 10% 할인
게임 10% 할인
공연 티켓 10% 할인
미용실 5% 할인
편의점 5% 할인
통신요금 2,500원 할인
넷플릭스 1,000원 할인
배달의 민족 1,000원 할인
공항라운지 무료$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (1, 3, '온라인 쇼핑 10% 할인', '쇼핑', 10.0, 0, $[국내 서비스]
온라인 쇼핑 10%
- G마켓, 옥션, 11번가, 쿠팡
* 건당 이용금액 3만원 이상 시 제공
홈쇼핑 10%
- CJ오쇼핑, GS SHOP, 현대홈쇼핑, 롯데홈쇼핑, NS홈쇼핑, 홈앤쇼핑, 공영홈쇼핑
* 건당 이용금액 5만원 이상 시 제공
* 온라인 / 모바일앱 이용건 포함 (CJ Mall등)$, $캐시백형 서비스
대형마트 10% 할인
반려동물 10% 할인
레저/스포츠 10% 할인
우체국 5% 캐시백
해외 전 가맹점 1% 캐시백
UniMile(유니마일) 플랫폼 서비스$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (2, 3, '대형마트 10% 할인', '생활비', 10.0, 0, $[국내 서비스]
대형마트 10%
- 이마트, 롯데마트, 홈플러스, 농협하나로마트 / 클럽
* 건당 이용금액 3만원 이상 시 월 2회 제공, 오프라인 한정
편의점 10%
- GS25, CU, 이마트24
* 월 2회 제공$, $캐시백형 서비스
온라인 쇼핑 10% 할인
반려동물 10% 할인
레저/스포츠 10% 할인
우체국 5% 캐시백
해외 전 가맹점 1% 캐시백
UniMile(유니마일) 플랫폼 서비스$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (3, 3, '반려동물 10% 할인', '기타', 10.0, 0, $[국내 서비스]
반려동물 10%
- 동물병원, 애완동물 관련
* BC카드 가맹점 업종 기준 적용. 해당 업종으로 등록되지 않은 가맹점에서 이용 시 서비스 미제공$, $캐시백형 서비스
온라인 쇼핑 10% 할인
대형마트 10% 할인
레저/스포츠 10% 할인
우체국 5% 캐시백
해외 전 가맹점 1% 캐시백
UniMile(유니마일) 플랫폼 서비스$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (4, 3, '레저/스포츠 10% 할인', '기타', 10.0, 0, $[국내 서비스]
레저/스포츠 10%
- 골프경기장, 골프연습장, 스크린골프, 볼링장, 테니스장, 수영장, 당구장, 헬스클럽
* BC카드 가맹점 업종 기준 적용. 해당 업종으로 등록되지 않은 가맹점에서 이용 시 서비스 미제공$, $캐시백형 서비스
온라인 쇼핑 10% 할인
대형마트 10% 할인
반려동물 10% 할인
우체국 5% 캐시백
해외 전 가맹점 1% 캐시백
UniMile(유니마일) 플랫폼 서비스$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (1, 4, '최대 50% 할인 (A팩)', '기타', 50.0, 0, $두 가지 혜택, 취향대로 Pick!
선택형 할인 서비스
- Youth Club 체크카드는 A팩 또는 B팩을 선택하여 1개 팩의 혜택을 받을 수 있습니다.
- 전월 이용실적 조건 : 전월 이용실적 20만원 이상 시 할인 혜택 제공됩니다.
- 최초 발급받은 Youth Club 체크카드 사용등록일(KB Pay 등 간편결제 등록 포함)로 부터 다음달 말일(실적유예기간)까지는 전월 이용실적 20만원 미만시에도 영역별 할인한도의 50%까지 할인됩니다. (단, 최초사용등록월의 실적이 20만원 이상일 경우에는 다음달에 해당 실적구간의 할인한도 적용)
- 할인혜택은 환급할인으로 해당 가맹점이 KB국민카드의 가맹점 업종코드(제휴업체코드) 상 할인대상 가맹점으로 등록된 경우에 한하여 제공됩니다. (예 : 영화 CGV 현장결제 및 공식 홈페이지/앱은 할인 제공되나, 외부업체 홈페이지/모바일 앱을 통한 카드이용은 할인 미제공)$, '최대 50% 할인 (B팩)') ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (2, 4, '최대 50% 할인 (B팩)', '기타', 50.0, 0, $두 가지 혜택, 취향대로 Pick!
선택형 할인 서비스
- Youth Club 체크카드는 A팩 또는 B팩을 선택하여 1개 팩의 혜택을 받을 수 있습니다.
- 전월 이용실적 조건 : 전월 이용실적 20만원 이상 시 할인 혜택 제공됩니다.
- 최초 발급받은 Youth Club 체크카드 사용등록일(KB Pay 등 간편결제 등록 포함)로 부터 다음달 말일(실적유예기간)까지는 전월 이용실적 20만원 미만시에도 영역별 할인한도의 50%까지 할인됩니다. (단, 최초사용등록월의 실적이 20만원 이상일 경우에는 다음달에 해당 실적구간의 할인한도 적용)
- 할인혜택은 환급할인으로 해당 가맹점이 KB국민카드의 가맹점 업종코드(제휴업체코드) 상 할인대상 가맹점으로 등록된 경우에 한하여 제공됩니다. (예 : 영화 CGV 현장결제 및 공식 홈페이지/앱은 할인 제공되나, 외부업체 홈페이지/모바일 앱을 통한 카드이용은 할인 미제공)$, '최대 50% 할인 (A팩)') ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (1, 5, '해외 대중교통 결제일 할인', '교통비', 1.0, 0, $해외 대중교통 컨택리스 방식으로 이용 시 1% 결제일 할인
- 해외 대중교통: 버스, 지하철, 트램 등
- 월 3천원까지 할인
※ 해외 대중교통 중 컨택리스 결제를 지원하는 대중교통에 한하여 결제일 할인 서비스가 제공되며, 택시 이용은 할인 대상에 포함되지 않습니다.
※ 국내 컨택리스 결제는 할인 대상이 아닙니다.
※ 전월 이용금액 관계없이 할인 서비스가 제공됩니다.
※ 비교통 카드로 발급하여도, 해외 대중교통 컨택리스 방식으로 이용 가능하며, 이용 시 1% 할인 서비스 제공됩니다.
※ 할인 서비스 금액은 매입 시점의 신한은행 최초 고시 전신환 매도율로 원화로 환산되어 제공됩니다.
※ 할인 서비스 적용 금액은 결제일에 일괄 캐시백됩니다.
컨택리스 방식이란?
- 카드를 단말기에 터치하여 결제하는 방식으로, 비접촉 결제가 가능합니다.$, $해외 이용 금액 현지 통화 결제
해외 수수료 면제
공항라운지 본인 무료 입장
편의점 5% 결제일 할인
국내 대중교통 1% 결제일 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (2, 5, '편의점 5% 결제일 할인', '쇼핑', 5.0, 0, $국내 4대 편의점 5% 결제일 할인
- 4대 편의점: GS25, CU, 세븐일레븐, 이마트24
- 편의점 통합 일 1회, 월 3회, 월 3천원까지 할인
※ 오프라인 매장에 한하여 적용되며, 인터넷이나 모바일 앱을 통한 온라인 거래는 할인 서비스가 제공되지 않습니다.
※ 서비스 대상 국내 편의점에서 이용 시 할인 서비스가 제공되며, 고객님이 이용하신 거래 순서대로 결제일 할인이 적용됩니다.$, $해외 이용 금액 현지 통화 결제
해외 수수료 면제
공항라운지 본인 무료 입장
해외 대중교통 결제일 할인
국내 대중교통 1% 결제일 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (3, 5, '국내 대중교통 1% 결제일 할인', '교통비', 1.0, 0, $국내 대중교통 1% 결제일 할인
- 국내 대중교통: 시내버스, 시외버스, 지하철, 공항버스, 공항철도
- 월 3천원까지 할인
※ 후불교통 기능을 이용한 터치(RF) 거래 시 결제일 할인 서비스가 제공되며, 고속버스 이용은 할인 대상에 포함되지 않습니다.
※ 버스 및 지하철 요금은 이용대금명세서에서 기재된 이용일 기준으로 서비스 제공됩니다.$, $해외 이용 금액 현지 통화 결제
해외 수수료 면제
공항라운지 본인 무료 입장
해외 대중교통 결제일 할인
편의점 5% 결제일 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (1, 6, '카페 10% 할인', '뷰티', 10.0, 0, $[일상] 스타벅스, 커피빈 10% 할인
- 전월 이용실적 조건 없음
- 건당 이용조건 없음
- 월 할인한도 : 3천원 (월 3만원 이용금액까지 할인)
- 스타벅스는 사이렌오더 결제 포함
- 할인제외 : 상품권/선불카드(선불전자지급수단 포함) 구입 및 충전, 백화점, 대형마트, 철도·역사, 호텔 등에 입점한 가맹점 등
- 본인회원 기준으로 월간 통합할인한도 내에서 혜택이 제공됩니다.$, $게임 10% 할인
공연 10% 할인
드럭스토어 5% 할인
편의점 5% 할인
디지털구독 1,000원 할인
배달 앱 1,000원 할인
통신 2,500원 할인
CGV 4,000원 할인
테마파크 15,000원 할인
오프라인 2% 추가 할인
온라인 2% 추가 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (2, 6, '게임 10% 할인', '기타', 10.0, 0, $[일상] 구글플레이스토어, 앱스토어 10% 할인
- 전월 이용실적 20만원 이상 시 제공
- 건당 이용조건 없음
- 월 할인한도 : 5천원 (월 5만원 이용금액까지 할인)
- 가맹점명이 ''구글플레이스토어'', ''앱스토어''로 등록된 KB국민카드 가맹점에 한하여 제공
- 본인회원 기준으로 월간 통합할인한도 내에서 혜택이 제공됩니다.$, $카페 10% 할인
공연 10% 할인
드럭스토어 5% 할인
편의점 5% 할인
디지털구독 1,000원 할인
배달 앱 1,000원 할인
통신 2,500원 할인
CGV 4,000원 할인
테마파크 15,000원 할인
오프라인 2% 추가 할인
온라인 2% 추가 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (3, 6, '공연 10% 할인', '기타', 10.0, 0, $[일상] 인터파크 티켓 10% 할인
- 전월 이용실적 20만원 이상 시 제공
- 건당 이용조건 없음
- 월 할인한도 : 7천원 (월 7만원 이용금액까지 할인)
- 공연 티켓 예매 시에만 제공
- 본인회원 기준으로 월간 통합할인한도 내에서 혜택이 제공됩니다.$, $카페 10% 할인
게임 10% 할인
드럭스토어 5% 할인
편의점 5% 할인
디지털구독 1,000원 할인
배달 앱 1,000원 할인
통신 2,500원 할인
CGV 4,000원 할인
테마파크 15,000원 할인
오프라인 2% 추가 할인
온라인 2% 추가 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (4, 6, '드럭스토어 5% 할인', '뷰티', 5.0, 0, $[일상] 올리브영, 미용실 업종 5% 할인
- 전월 이용실적 20만원 이상 시 제공
- 건당 이용조건 없음
- 월 할인한도 : 2천원 (월 4만원 이용금액까지 할인)
- KB국민카드 업종 분류 기준에 따라 지정 업종에 한하여 적용
- 본인회원 기준으로 월간 통합할인한도 내에서 혜택이 제공됩니다.$, $카페 10% 할인
게임 10% 할인
공연 10% 할인
편의점 5% 할인
디지털구독 1,000원 할인
배달 앱 1,000원 할인
통신 2,500원 할인
CGV 4,000원 할인
테마파크 15,000원 할인
오프라인 2% 추가 할인
온라인 2% 추가 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (5, 6, '편의점 5% 할인', '생활비', 5.0, 0, $[일상] GS25, CU 5% 할인
- 전월 이용실적 20만원 이상 시 제공
- 건당 이용조건 없음
- 월 할인한도 : 2천원 (월 4만원 이용금액까지 할인)
- 할인제외: 상품권/선불카드(선불전자지급수단 포함) 구입 및 충전 금액
- 본인회원 기준으로 월간 통합할인한도 내에서 혜택이 제공됩니다.$, $카페 10% 할인
게임 10% 할인
공연 10% 할인
드럭스토어 5% 할인
디지털구독 1,000원 할인
배달 앱 1,000원 할인
통신 2,500원 할인
CGV 4,000원 할인
테마파크 15,000원 할인
오프라인 2% 추가 할인
온라인 2% 추가 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (6, 6, '오프라인 2% 추가 할인', '기타', 2.0, 0, '[KB Pay] 오프라인 가맹점 2% 추가 할인', $카페 10% 할인
게임 10% 할인
공연 10% 할인
드럭스토어 5% 할인
편의점 5% 할인
디지털구독 1,000원 할인
배달 앱 1,000원 할인
통신 2,500원 할인
CGV 4,000원 할인
테마파크 15,000원 할인
온라인 2% 추가 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (7, 6, '온라인 2% 추가 할인', '기타', 2.0, 0, '[KB Pay] 온라인 가맹점 2% 추가 할인', $카페 10% 할인
게임 10% 할인
공연 10% 할인
드럭스토어 5% 할인
편의점 5% 할인
디지털구독 1,000원 할인
배달 앱 1,000원 할인
통신 2,500원 할인
CGV 4,000원 할인
테마파크 15,000원 할인
오프라인 2% 추가 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (1, 7, '대중교통 10% 할인', '교통비', 10.0, 0, $Basic (지난달 실적 10만원 이상 시 받는 서비스)
- 대중교통 : 시외버스, 고속버스, 철도(KTX/SRT/ITX)는 서비스에서 제외됨
- 국군콘도 : 호텔/콘도 내 F&B 및 입점 점포 등 이용금액은 서비스에서 제외됨
- 커피, 레스토랑, 패스트푸드 : 대형시설물(백화점, 할인점, 아울렛, 쇼핑몰, 휴게소, 공항, 호텔, 리조트, 역사, 마트) 입점점포 및 임대매장 결제, 배달 앱이나 식당 예약 앱을 통한 주문결제, 상품권 구입, 선불카드 및 선불전자지급수단 충전은 서비스에서 제외됨
- 온라인 쇼핑 : 공식 홈페이지(온라인/모바일 앱)를 통한 결제 건에 한하여 서비스가 제공되며, 상품 선택 시 연결된 다른 사이트 및 앱에서 결제한 경우와 오프라인 결제 건, 상품권, 여행, 항공권, 티켓, 도서, 공연 매출은 서비스에서 제외됨
- 어학시험 : 공식 사이트를 통한 응시료 결제에 한하여 서비스가 제공됨
- 서점 : 공식 홈페이지 및 오프라인 매장을 통한 결제 시에만 서비스가 제공됨
- 광역교통 : 공식 홈페이지(온라인/모바일 앱) 및 오프라인을 통한 결제 시에만 서비스가 제공되며, 여행사, 구매대행사이트, 온라인쇼핑몰(오픈마켓, 소설 등)을 통한 결제 건은 서비스에서 제외됨
- 놀이공원은 이용권 1인 1매 구매에 한해 서비스가 제공됨
지난달 실적 구간별 월 통합 할인한도$, $실적조건 없음
군 급여이체 시 서비스
금융 서비스$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (1, 8, 'KFC 10% 즉시할인', '기타', 10.0, 0, NULL, $온라인 1% 적립
오프라인 0.5% 적립
모빌마켓 2% 적립
편의점 최대 2% 적립
카페/베이커리 최대 7.5% 적립
대형마트/여가 최대 8% 적립
외식 브랜드 최대 4.5% 적립
KG모바일 결합 4.5% 혜택
다양한 충전수단 30% 소득공제
휴대폰결제로 비상금 만들기
페이북 및 간편결제 가능
최초 결제 시 2,000P 지급$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (1, 9, '오프라인 결제 2% 할인', '기타', 2.0, 0, $[공통] KB Pay 오프라인 결제 2% 할인
- KB Pay로 오프라인 가맹점 결제 시 제공 (타 서비스와 중복 적용)
- 월 할인한도 5천원 이내 제공
- 최초 발급월에는 서비스 미제공$, $CU, 세븐일레븐 5% 할인
다이소, 올리브영 5% 할인
독서실 업종 5% 할인
서점, 문구점 5% 할인
PC방 5% 할인
구글, 애플 스토어 5% 할인
패밀리레스토랑 10% 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (2, 9, 'CU, 세븐일레븐 5% 할인', '생활비', 5.0, 0, $[공통] CU, 세븐일레븐 5% 할인
- 오프라인 매장 결제 건에 한함
- 월 할인한도 1천원 이내 제공
- 실적유예 적용$, $오프라인 결제 2% 할인
다이소, 올리브영 5% 할인
독서실 업종 5% 할인
서점, 문구점 5% 할인
PC방 5% 할인
구글, 애플 스토어 5% 할인
패밀리레스토랑 10% 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (3, 9, '다이소, 올리브영 5% 할인', '쇼핑', 5.0, 0, $[공통] 다이소, 올리브영, KB Pay 쇼핑 5% 할인
- 다이소, 올리브영은 오프라인 매장 결제 건, KB Pay 쇼핑은 KB Pay 앱 > 쇼핑 결제 건에 한함 (직불 결제 및 상품권 여행 등 팝업 사이트 제외)
- 월 할인한도 1천원 이내 제공
- 실적유예 적용$, $오프라인 결제 2% 할인
CU, 세븐일레븐 5% 할인
독서실 업종 5% 할인
서점, 문구점 5% 할인
PC방 5% 할인
구글, 애플 스토어 5% 할인
패밀리레스토랑 10% 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (4, 9, '독서실 업종 5% 할인', '기타', 5.0, 0, $[공통] 독서실 업종 5% 할인
- 오프라인 매장 결제 건에 한함
- 월 할인한도 1천원 이내 제공
- 실적유예 적용$, $오프라인 결제 2% 할인
CU, 세븐일레븐 5% 할인
다이소, 올리브영 5% 할인
서점, 문구점 5% 할인
PC방 5% 할인
구글, 애플 스토어 5% 할인
패밀리레스토랑 10% 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (5, 9, '서점, 문구점 5% 할인', '기타', 5.0, 0, $[공통] 서점 업종, 문구점 업종 5% 할인
- 오프라인 매장 결제 건에 한함
- 월 할인한도 1천원 이내 제공
- 실적유예 적용$, $오프라인 결제 2% 할인
CU, 세븐일레븐 5% 할인
다이소, 올리브영 5% 할인
독서실 업종 5% 할인
PC방 5% 할인
구글, 애플 스토어 5% 할인
패밀리레스토랑 10% 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (6, 9, 'PC방 5% 할인', '여가비', 5.0, 0, $[놀이] PC방 5% 할인
- 오프라인 비디오방/게임방 업종 매장결제 건에 한함
- 월 할인한도 1천원 이내 재공
- 실적유예미적용$, $오프라인 결제 2% 할인
CU, 세븐일레븐 5% 할인
다이소, 올리브영 5% 할인
독서실 업종 5% 할인
서점, 문구점 5% 할인
구글, 애플 스토어 5% 할인
패밀리레스토랑 10% 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (7, 9, '구글, 애플 스토어 5% 할인', '기타', 5.0, 0, $[놀이] 구글 플레이스토어, 애플 앱스토어 5% 할인
- 구글 플레이스토어, 애플 앱스토어 가맹점 중 KB국민카드 가맹점명 ‘구글플레이스토어, 앱스토어''로 등록된 온라인 결제 건에 한함
- 월 할인한도 1천원 이내 제공
- 실적유예 미적용$, $오프라인 결제 2% 할인
CU, 세븐일레븐 5% 할인
다이소, 올리브영 5% 할인
독서실 업종 5% 할인
서점, 문구점 5% 할인
PC방 5% 할인
패밀리레스토랑 10% 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (8, 9, '패밀리레스토랑 10% 할인', '식비', 10.0, 0, '[외식 | 3구간 혜택] 패밀리레스토랑 업종 10% 할인', $오프라인 결제 2% 할인
CU, 세븐일레븐 5% 할인
다이소, 올리브영 5% 할인
독서실 업종 5% 할인
서점, 문구점 5% 할인
PC방 5% 할인
구글, 애플 스토어 5% 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (1, 10, '대중교통 4천원 할인', '교통비', 100.0, 0, $버스·지하철 2~4천원 청구할인
1구간
(30만원 이상
60만원 미만)
- 이용금액 3만원 이상 시 할인 적용
- 실적조건: KB국민 토심이 첵첵 체크카드로 전월 30만원 이상 이용시 제공 (동일계열카드 첵첵, 위글위글 첩첩, 토심이 첵첵 실적 합산)
- 실적유예기간 적용: 최초 카드 사용등록일로부터 다음달 말일까지 1구간 내에서 서비스 제공
- 이용대금명세서상 기재 된 이용일 기준 제공$, $편의점 4천원 환급
카페 4천원 환급
CGV 4천원 환급
텐바이텐 4천원 환급
간편결제 4천원 환급
뷰티 4천원 환급
도서 4천원 환급
공연 4천원 환급$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (1, 11, '놀이공원 50% 현장할인', '여가비', 50.0, 0, $[놀이해봄]
전국 놀이공원 할인
- 통합 월 1회, 연 6회 제공
- 서비스 조건 : 전월 이용실적 30만원 이상 시 제공
- 에버랜드, 롯데월드, 서울랜드, 통도환타지아, 어뮤즈먼트(경주월드), 이월드(대구), 광주패밀리랜드, 한국민속촌(용인): 본인 자유이용권 50% 현장할인
- 캐리비안베이, 캘리포니아비치(경주월드): 본인 입장료 30% 현장할인
- 아쿠아환타지아(통도): 본인 및 동반 1인 입장료 30% 현장할인
- 전주시 동물원: 본인 무료 입장(청구할인)
- 본 서비스는 카드 사용등록하신 달에는 제공되지 않으며 그 다음 달부터 서비스 조건 충족 시 제공 됩니다.$, $인천 공항라운지 무료이용
온라인 쇼핑몰 5% 할인
온라인 서점 5% 할인
교육 콘텐츠 서비스 제공
CGV 온라인 예매 2,000원 할인
배달앱 5% 할인
어플리케이션 1,000원 할인
자동납부 2,500원 할인
커피 20% 할인
GS25 5% 할인
대중교통 10% 할인
해외 이용금액 1% 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (2, 11, '온라인 쇼핑몰 5% 할인', '쇼핑', 5.0, 0, $[On-Line 서비스]
온라인 쇼핑몰 5% 할인
- G마켓, 옥션, 인터파크, 11번가, 농협몰
- 건당 이용금액 2만원 이상 시 최대 2,500원 할인(월 최대 8,000원 할인)
- 농협몰 : www.nonghyupmall.com$, $인천 공항라운지 무료이용
놀이공원 50% 현장할인
온라인 서점 5% 할인
교육 콘텐츠 서비스 제공
CGV 온라인 예매 2,000원 할인
배달앱 5% 할인
어플리케이션 1,000원 할인
자동납부 2,500원 할인
커피 20% 할인
GS25 5% 할인
대중교통 10% 할인
해외 이용금액 1% 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (3, 11, '온라인 서점 5% 할인', '쇼핑', 5.0, 0, $온라인 서점, 어학시험 5% 할인
- 온라인 서점: YES24, 인터파크도서, 알라딘, 교보문고, 반디앤루니스, 영풍문고
- 어학시험: 토익(스피킹), 텝스, JPT, KPE
- 건당 이용금액 2만원 이상 시 최대 2,500원 할인(월 최대 8,000원 할인)※ 어학시험은 월 1회, 연 6회 제공$, $인천 공항라운지 무료이용
놀이공원 50% 현장할인
온라인 쇼핑몰 5% 할인
교육 콘텐츠 서비스 제공
CGV 온라인 예매 2,000원 할인
배달앱 5% 할인
어플리케이션 1,000원 할인
자동납부 2,500원 할인
커피 20% 할인
GS25 5% 할인
대중교통 10% 할인
해외 이용금액 1% 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (4, 11, 'CGV 온라인 예매 2,000원 할인', '여가비', 100.0, 0, $CGV 온라인 예매(홈페이지, 모바일앱) 2,000원 할인
- 1만원 이상 결제 시 (월 1회)$, $인천 공항라운지 무료이용
놀이공원 50% 현장할인
온라인 쇼핑몰 5% 할인
온라인 서점 5% 할인
교육 콘텐츠 서비스 제공
배달앱 5% 할인
어플리케이션 1,000원 할인
자동납부 2,500원 할인
커피 20% 할인
GS25 5% 할인
대중교통 10% 할인
해외 이용금액 1% 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (5, 11, '배달앱 5% 할인', '쇼핑', 5.0, 0, $배달앱 5% 할인
- 배달의 민족, 요기요
- 건당 이용금액 1만원 이상 시 최대 1,000원 할인 (월 최대 6,000원 할인)$, $인천 공항라운지 무료이용
놀이공원 50% 현장할인
온라인 쇼핑몰 5% 할인
온라인 서점 5% 할인
교육 콘텐츠 서비스 제공
CGV 온라인 예매 2,000원 할인
어플리케이션 1,000원 할인
자동납부 2,500원 할인
커피 20% 할인
GS25 5% 할인
대중교통 10% 할인
해외 이용금액 1% 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (6, 11, '커피 20% 할인', '뷰티', 20.0, 0, $커피 20% 할인
- 스타벅스, 이디야
- 건당 이용금액 1만원 이상 시 (월 최대 3,000원 할인)
- 스타벅스는 사이렌 오더 결제건도 할인 혜택 적용$, $인천 공항라운지 무료이용
놀이공원 50% 현장할인
온라인 쇼핑몰 5% 할인
온라인 서점 5% 할인
교육 콘텐츠 서비스 제공
CGV 온라인 예매 2,000원 할인
배달앱 5% 할인
어플리케이션 1,000원 할인
자동납부 2,500원 할인
GS25 5% 할인
대중교통 10% 할인
해외 이용금액 1% 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (7, 11, 'GS25 5% 할인', '생활비', 5.0, 0, $GS25 5% 할인
- 건당 이용금액 1만원 이상 시 최대 1,000원 할인 (월 최대 3,000원 할인)
- 단 가두매장에 한하며, 백화점, 할인점, 쇼핑몰 내 입점매장은 할인서비스가 제외 될 수 있음$, $인천 공항라운지 무료이용
놀이공원 50% 현장할인
온라인 쇼핑몰 5% 할인
온라인 서점 5% 할인
교육 콘텐츠 서비스 제공
CGV 온라인 예매 2,000원 할인
배달앱 5% 할인
어플리케이션 1,000원 할인
자동납부 2,500원 할인
커피 20% 할인
대중교통 10% 할인
해외 이용금액 1% 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (8, 11, '대중교통 10% 할인', '교통비', 10.0, 0, $대중교통(버스/지하철) 10% 할인
- 각 교통사업자별 월 이용금액이 2만원 이상 시 (월 최대 3,000원 할인)
- 후불교통 이용건이며, 시외 · 고속버스는 제외됨$, $인천 공항라운지 무료이용
놀이공원 50% 현장할인
온라인 쇼핑몰 5% 할인
온라인 서점 5% 할인
교육 콘텐츠 서비스 제공
CGV 온라인 예매 2,000원 할인
배달앱 5% 할인
어플리케이션 1,000원 할인
자동납부 2,500원 할인
커피 20% 할인
GS25 5% 할인
해외 이용금액 1% 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (9, 11, '해외 이용금액 1% 할인', '기타', 1.0, 0, $해외 전가맹점 (해외직구 포함) 이용금액 1% 할인
- 건당 이용금액 2만원 이상 시
- 통합 월 할인한도와 별도로 월 최대 10만원 할인$, $인천 공항라운지 무료이용
놀이공원 50% 현장할인
온라인 쇼핑몰 5% 할인
온라인 서점 5% 할인
교육 콘텐츠 서비스 제공
CGV 온라인 예매 2,000원 할인
배달앱 5% 할인
어플리케이션 1,000원 할인
자동납부 2,500원 할인
커피 20% 할인
GS25 5% 할인
대중교통 10% 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (1, 12, '편의점 5% 결제일 할인', '식비', 5.0, 0, $국내 4대 편의점 5% 결제일 할인
* 4대 편의점: CU, GS25, 세븐일레븐, 이마트24
* 편의점 통합 일 1회, 월 3회, 월 3천원까지 할인
- 국내 오프라인 매장 이용금액만 할인되며, 해외 편의점 및 온라인 매장(인터넷/모바일 앱)이용금액은 할인되지 않습니다.
- 백화점, 할인점, 면세점, 공항 등 입점 매장 이용금액은 할인되지 않습니다.$, $현지통화 결제 서비스
해외 서비스 수수료 면제
해외 온라인 거래 포인트 적립
대중교통 1% 결제일 할인
마이셀렉트샵 캐시백$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (2, 12, '대중교통 1% 결제일 할인', '교통비', 1.0, 0, $국내 대중교통 1% 결제일 할인
* 국내 대중교통: 시내버스, 시외버스, 지하철, 공항버스, 공항철도
* 월 3천원까지 할인
- 후불교통 기능을 이용한 터치(RF) 거래 시 결제일 할인 서비스가 제공되며, 고속버스 이용은 할인 대상에 포함되지 않습니다.
- 버스 및 지하철 요금은 이용대금명세서에서 기재된 이용일 기준으로 서비스 제공됩니다.$, $현지통화 결제 서비스
해외 서비스 수수료 면제
해외 온라인 거래 포인트 적립
편의점 5% 결제일 할인
마이셀렉트샵 캐시백$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (1, 13, '대중교통 10% 할인', '교통비', 10.0, 0, $대중교통(버스, 지하철) 이용 시 10% 결제일 할인
- 후불교통 기능을 이용한 터치(RF) 거래 시 할인
- 고속버스, 공항버스, 시외버스, 공항철도는 할인되지 않음
대중교통 할인 서비스 할인한도
- 간편결제/생활할인 서비스와 별도 한도 운영됩니다
- 버스 및 지하철 요금은 실제 카드 사용일이 아닌, 이용대금명세서에 기재된 이용일 기준으로 서비스가 제공됩니다.$, $간편결제 2% 할인
생활서비스 2% 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (2, 13, '간편결제 2% 할인', '기타', 2.0, 0, $간편결제로 결제 시 2% 결제일 할인
- 간편결제 : 신한 SOL페이, 삼성페이, 카카오페이
- 해당 간편결제(Pay)에 K-패스 신한카드 등록 후 국내 온/오프라인 이용 시 할인됩니다.
- 간편결제를 통한 해외거래 및 교통카드 이용금액은 할인에서 제외됩니다.
- 간편결제(Pay)이용 시 제공되는 K-패스 신한카드 간편결제 할인 서비스는 신한카드가 제공하며, 기타 간편결제(Pay) 이용과 관련된 사항은 각각의 이용약관을 따릅니다.
간편결제/생활 할인 서비스 통합할인한도$, $대중교통 10% 할인
생활서비스 2% 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (3, 13, '생활서비스 2% 할인', '생활비', 2.0, 0, $생활서비스 2% 결제일 할인
배달앱 2% 결제일 할인
- 배달앱: 배달의 민족
- 공식 배달앱에서 ''앱 내 카드결제'' 시 할인되며, ''만나서/현장 카드 결제'', ''페이 결제'' 등 다른 결제 방식은 할인되지 않습니다.
편의점 2% 결제일 할인
- 편의점 : GS25, CU
- 오프라인 매장에 한하여 할인되며, 인터넷이나 모바일 앱을 통한 온라인 거래는 할인되지 않습니다.
커피전문점 2% 결제일 할인
- 커피전문점 : 스타벅스, 메가MGC커피, 매머드커피
-  오프라인 매장 및 공식 앱으로 결제 시 할인됩니다.
- 백화점, 할인점 등 입점 매장 및 상품권, 선불카드 구입/충전, 선물하기 건은 할인되지 않습니다.
올리브영 2% 결제일 할인
- 오프라인 매장 및 공식 홈페이지, 공식 앱으로 결제 시 할인됩니다.
- 백화점, 할인점 등 입점 매장 및 상품권, 선불카드 구입/충전, 선물하기 건은 할인되지 않습니다.
병원/약국 업종 2% 결제일 할인
- 병원/약국 업종 할인 서비스는 신한카드 가맹점 업종 기준에 따라 할인됩니다. 신한카드 가맹점 업종은 신한카드 고객센터(1544-7000) 또는 신한카드 홈페이지(www.shinhancard.com) ‘가맹점 찾기’에서 확인할 수 있습니다.
- 동물병원은 할인되지 않습니다.
OTT 2% 결제일 할인
- OTT : 넷플릭스, 유튜브 프리미엄
- 서비스 대상 가맹점 공식 홈페이지에 직접 접속하여 신청한 정기결제(자동이체)를 이용하는 경우에 한하여 서비스 적용됩니다. (1회성 일반구매 결제, 구글 플레이/애플 앱스토어 등 앱마켓을 통한 인앱결제, 통신요금 포함(합산) 결제건 은 할인되지 않습니다.)
간편결제/생활 할인 서비스 통합할인한도$, $대중교통 10% 할인
간편결제 2% 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (1, 14, '백화점 5% 할인', '쇼핑', 5.0, 0, $롯데·현대·신세계백화점 5% 환급할인
- 이용금액 건당 5만원~10만원까지 할인 적용(1회 최대 할인금액 5,000원)
- 실적조건 : 전월 이용실적 50만원 이상$, $국세 지자체 7천원 환급
GS칼텍스 주중 50원 환급
엔진오일교환 할인
SK렌터카 할인
아웃백 10% 환급
대중교통 5% 청구할인
이동통신요금 1천원 환급
에버랜드 50% 할인
해피포인트 5% 적립
통합할인한도$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (2, 14, '대중교통 5% 청구할인', '교통비', 5.0, 0, $버스·지하철 5% 청구할인
- 월 이용금액 2만원까지 할인
- 대중교통 할인 대상 : RF교통기관 업종 (KB국민카드 가맹점 업종 기준)
- 실적 조건 : 전월 이용실적 30만원 이상
- 실제 카드이용일이 아닌 이메일 이용내역서상 기재된 이용일 기준으로 할인 적용 됩니다.$, $국세 지자체 7천원 환급
GS칼텍스 주중 50원 환급
엔진오일교환 할인
SK렌터카 할인
백화점 5% 할인
아웃백 10% 환급
이동통신요금 1천원 환급
에버랜드 50% 할인
해피포인트 5% 적립
통합할인한도$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (3, 14, '에버랜드 50% 할인', '여가비', 50.0, 0, NULL, $국세 지자체 7천원 환급
GS칼텍스 주중 50원 환급
엔진오일교환 할인
SK렌터카 할인
백화점 5% 할인
아웃백 10% 환급
대중교통 5% 청구할인
이동통신요금 1천원 환급
해피포인트 5% 적립
통합할인한도$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (1, 15, 'CGV 3,000원 할인', '여가비', 100.0, 0, $CGV 3,000원 할인
서비스안내
- CGV 홈페이지 및 앱을 통해 5,000원 이상 결제 시 3,000원 즉시할인
- CGV 현장에서 5,000원 이상 결제 시 3,000원 현장할인
이용조건
- 통합 연 6회 제공(온라인 예매/현장 결제 각 일 1회, 연 3회)(연 기준: 1.1~12.31)
- 전월 이용금액 30만원 이상 시 제공
- 발급월+1개월까지는 전월 이용금액 30만원 미만 시에도 제공
- 캐시백 및 할인 제외 대상: 삼성카드 할인이 적용된 결제금액, 기프트/선불카드(포인트, 사이버머니 등 전자지급수단 포함) 구매 및 충전, 상품권구매건
유의사항
- 오프라인 결제 및 공식 홈페이지/앱을 통한 결제건에 한함
- 캐시백금액은 매출전표 접수 다음 달 15일(영업일 기준)에 해당 체크카드 결제계좌로 입금
- 할인 혜택은 승인일 기준으로 적용
- 캐시백 혜택 및 전월 이용금액 산정은 승인 시점 기준으로 적용. 다만, 해외 결제건 및 무승인 결제건(예: 대중교통, 이동통신 등 정기결제건 등)은 매출전표 접수일 기준으로 적용
- 삼성카드의 다른 결제일할인 혜택고 중복 적용되지 않으며, 할인 혜택이 큰 금액만 적용
- 자체 가맹점번호로 승인 처리되는 일부결제건(간편결제, 키오스크 등)은 할인 대상에서 제외
- 전월 이용금액 기준: 매월 1일부터 말일까지 이용한 일시불 및 할부 이용금액(단기카드대출(현금서비스), 장기카드대출(카드론), 각종 수수료 및 이자(할부수수료, 카드대출이자 등), 연체료, 연회비 납부건은 일시불 및 할부 이용금액에 해당되지 않음)
- 전월 이용금액 제외 대상: 건강보험/국민연금/고용보험/산재보험 및 장애인 고용부담금, 국세/지방세/공과금 납부건, 아파트 관리비, 부동산 임대료 납부건, 대중교통, 택시 이용금액, 이동통신요금 납부건, 유치원 납입금, 초/중/고등학교 학교 납입금, 대학 등록금 납부건, 기프트/선불카드(포인트, 사이버머니 등 전자지급수단 포함) 구매 및 충전, 상품권 구매건
- 삼성카드 가맹점 업종 분류 기준에 의한 등록 가맹점에 한함
- 삼성카드는 아래 항목을 공과금으로 분류함: 전기요금, 사회보험료(건강보험/국민연금/고용보험/산재보험), 우편요금, 도시가스요금, 여권 발급비용, 상하수도요금, 과태료, 범칙금, 벌금, 국가·공공기관·공공단체(지방자치단체, 공공조합, 영조물, 공재단)에서 개설한 가맹점 이용금액
- 결제 취소 시, 취소금액은 매출취소전표 접수월의 이용금액에서 차감 반영
- 혜택이 적용된 결제건이 취소될 경우, 할인, 포인트 적립 등의 횟수 및 한도는 매출취소전표가 접수된 이후에 복원
- 포인트가 적립된 결제건이 취소될 경우, 해당 포인트는 보유 포인트에서 자동 차감되며, 포인트 부족 시 카드 결제계좌에서 자동 출금$, $대중교통 10% 캐시백
이동통신 10% 캐시백
편의점 1,000원 캐시백$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (1, 16, '국내 이용 0.3% 할인', '기타', 0.3, 0, $국내 이용금액 최대 0.3% 할인
- 신한 SOL페이를 통한 결제 시 국내 신판(일시불+할부) 이용금액 0.3% 할인
- 신한 SOL페이가 아닌 방식으로 결제 시 국내 신판(일시불+할부) 이용금액 0.2% 할인
해외 이용금액 0.2% 할인
- 해외 일시불 이용금액에 대해 0.2% 할인
※ 전월 이용금액 조건/ 할인 한도 없음
※ ‘신한 SOL페이를 통한 결제’는 신한 SOL페이로 신한Pay 결제, 터치결제, QR · 바코드 결제, NFC 결제를 이용하는 경우를 의미하며 ARS결제, 일반 결제, Smart 결제, 기타 신한플레이 제휴 간편결제(삼성페이, 네이버페이, 페이코 등)는 해당하지 않습니다.
※ 할인된 금액은 고객님의 결제일에 결제계좌로 캐시백됩니다. (결제일이 휴일인 경우, 익일에 입금 반영됩니다.)
※ 해외 일시불 거래 후 할부로 전환하는 경우는 제외됩니다. ※ 해외 이용금액 할인 서비스는 해외겸용 카드 발급 후 이용 시 제공됩니다.
※ 해외 이용 시 별도의 수수료가 부과됩니다. 자세한 내용은 안내장 후면 해외이용 확인사항을 확인 바랍니다.
※ 해외 이용금액의 경우 해외 서비스 수수료가 포함된 총 원화 청구금액을 기준으로 서비스가 적용됩니다.
※ 할인/적립 서비스 제외를 포함한 유의사항 및 전월 이용금액 관련 세부기준은 [신한카드 플리(신용/체크) 공통 유의사항] 페이지에서 확인 바랍니다.$, $매월 2회 할인 쿠폰 제공
단골 가맹점 1천점 적립
카드 플레이트 선택 가능$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (1, 17, '카페 10% 할인', '식비', 10.0, 0, $스타벅스, 커피빈 10% 할인
- 본인회원 기준으로 월간 통합할인한도 내에서 혜택이 제공됩니다.
- 자세한 사항은 상품설명서(약관)를 확인해주세요.$, $게임 10% 할인
공연 10% 할인
미용실 5% 할인
편의점 5% 할인
디지털구독 1천원 할인
배달앱 1천원 할인
통신 2,500원 할인
영화 4천원 할인
테마파크 15천원 할인
해외 이용 2% 할인
공항라운지 무료 입장$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (2, 17, '게임 10% 할인', '기타', 10.0, 0, $구글플레이스토어, 앱스토어 10% 할인
- 본인회원 기준으로 월간 통합할인한도 내에서 혜택이 제공됩니다.
- 자세한 사항은 상품설명서(약관)를 확인해주세요.$, $카페 10% 할인
공연 10% 할인
미용실 5% 할인
편의점 5% 할인
디지털구독 1천원 할인
배달앱 1천원 할인
통신 2,500원 할인
영화 4천원 할인
테마파크 15천원 할인
해외 이용 2% 할인
공항라운지 무료 입장$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (3, 17, '공연 10% 할인', '여가비', 10.0, 0, $인터파크 티켓 10% 할인
- 본인회원 기준으로 월간 통합할인한도 내에서 혜택이 제공됩니다.
- 자세한 사항은 상품설명서(약관)를 확인해주세요.$, $카페 10% 할인
게임 10% 할인
미용실 5% 할인
편의점 5% 할인
디지털구독 1천원 할인
배달앱 1천원 할인
통신 2,500원 할인
영화 4천원 할인
테마파크 15천원 할인
해외 이용 2% 할인
공항라운지 무료 입장$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (4, 17, '미용실 5% 할인', '뷰티', 5.0, 0, $올리브영, 미용실 5% 할인
- 본인회원 기준으로 월간 통합할인한도 내에서 혜택이 제공됩니다.
- 자세한 사항은 상품설명서(약관)를 확인해주세요.$, $카페 10% 할인
게임 10% 할인
공연 10% 할인
편의점 5% 할인
디지털구독 1천원 할인
배달앱 1천원 할인
통신 2,500원 할인
영화 4천원 할인
테마파크 15천원 할인
해외 이용 2% 할인
공항라운지 무료 입장$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (5, 17, '편의점 5% 할인', '생활비', 5.0, 0, $GS25, CU 5% 할인
- 본인회원 기준으로 월간 통합할인한도 내에서 혜택이 제공됩니다.
- 자세한 사항은 상품설명서(약관)를 확인해주세요.$, $카페 10% 할인
게임 10% 할인
공연 10% 할인
미용실 5% 할인
디지털구독 1천원 할인
배달앱 1천원 할인
통신 2,500원 할인
영화 4천원 할인
테마파크 15천원 할인
해외 이용 2% 할인
공항라운지 무료 입장$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (6, 17, '해외 이용 2% 할인', '여가비', 2.0, 0, '해외 가맹점 2% 할인', $카페 10% 할인
게임 10% 할인
공연 10% 할인
미용실 5% 할인
편의점 5% 할인
디지털구독 1천원 할인
배달앱 1천원 할인
통신 2,500원 할인
영화 4천원 할인
테마파크 15천원 할인
공항라운지 무료 입장$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (1, 18, '편의점 10% 환급할인', '기타', 10.0, 0, $편의점 업종 5~10% 환급할인 (기본 5% + 싱글데이 추가 5%)
- 전월실적 30만원 이상~50만원 미만(1구간): 월 5천원 할인한도
- 전월실적 50만원 이상(2구간): 월 1만원 할인한도
- 최초 카드 발급 후 사용등록일로부터 다음 달 말일까지는 이용실적이 없는 경우에도 1구간(월간 할인한도 5천원) 이내에서 할인 제공됩니다.
- 할인대상 : 편의점 업종 (KB국민카드 가맹점 업종 기준)
- 제공조건 : 이용금액 건당 1만원 ~ 2만원까지 할인 제공
- 1회 최대 할인금액 1천원(싱글데이 추가 할인 제공 시 1회 최대 할인금액 2천원)
- 싱글데이 (매월 1/11/21/31일) 5% 추가 환급할인: 매월 1/11/21/31일에 편의점 서비스 5% 추가 환급할인 제공
(전월 이용실적에 따른 월간 할인한도 내에서 제공되며, 건당 이용금액 기준이 동일하게 적용)
- 실적조건
* 전월 이용실적 30만원 이상 시 월간 할인한도 5천원 이내에서 서비스 제공
* 전월 이용실적 50만원 이상 시 월간 할인한도 1만원 이내에서 서비스 제공$, $소셜커머스 10% 환급할인
대중교통 5% 환급할인
해외이용 10% 할인캐시백
여행 패키지 3% 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (2, 18, '소셜커머스 10% 환급할인', '쇼핑', 10.0, 0, $다이소/소셜커머스 5~10% 환급할인 (기본 5% + 싱글데이 추가 5%)
- 전월실적 30만원 이상~50만원 미만(1구간): 월 5천원 할인한도
- 전월실적 50만원 이상(2구간): 월 1만원 할인한도
- 최초 카드 발급 후 사용등록일로부터 다음 달 말일까지는 이용실적이 없는 경우에도 1구간(월간 할인한도 5천원) 이내에서 할인 제공됩니다.
다이소 5%~10% 환급할인
- 할인대상 : 다이소 직영 매장
- 제공조건 : 이용금액 건당 1만원 ~ 2만원까지 할인 제공
- 1회 최대 할인금액 1천원(싱글데이 추가 할인 제공 시 1회 최대 할인금액 2천원)
- 할인제외 : 온라인몰, 백화점·대형마트 입점 점포 제외
- 싱글데이 (매월 1/11/21/31일) 5% 추가 환급할인: 매월 1/11/21/31일에 다이소 5% 추가 환급할인 제공
(전월 이용실적에 따른 월간 할인한도 내에서 이용일 기준으로 제공되며, 건당 이용금액 기준이 동일하게 적용)
- 실적조건
* 전월 이용실적 30만원 이상 시 쇼핑 서비스의 월간 할인한도 5천원 이내에서 서비스 제공
* 전월 이용실적 50만원 이상 시 쇼핑 서비스의 월간 할인한도 1만원 이내에서 서비스 제공$, $편의점 10% 환급할인
대중교통 5% 환급할인
해외이용 10% 할인캐시백
여행 패키지 3% 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (3, 18, '대중교통 5% 환급할인', '교통비', 5.0, 0, $택시 5% 환급할인
- 전월실적 30만원 이상~50만원 미만(1구간): 월 3천원 할인한도
- 전월실적 50만원 이상(2구간): 월 3천원 할인한도
- 할인대상 : 택시 업종 (KB국민카드 가맹점 업종 기준)
- 제공조건 : 이용금액 건당 5천원 ~ 2만원까지 할인 제공
- 1회 최대 할인금액 1천원
- 실적조건: 전월 이용실적 30만원 이상 시 월간 할인한도 3천원 내에서 서비스 제공
(최초 발급 실적유예기간 미적용 : 실적조건 미충족 시 서비스 제공 불가)
대중교통 5% 환급할인
- 전월실적 30만원 이상~50만원 미만(1구간): 월 2천원 할인한도
- 전월실적 50만원 이상(2구간): 월 2천원 할인한도
- 대중교통 할인대상 : RF교통기관 업종 (버스/지하철)(KB국민카드 가맹점 업종 기준)
- 할인 제외 : 시외버스, 고속버스, 공항버스
- 제공조건 : RF 후불교통기능이 있는 카드로 월간 이용금액 4만원까지 이용분에 대해 할인 제공
- 실적조건: 전월 이용실적 30만원 이상 시 월간 할인한도 2천원 내에서 서비스 제공
(최초 발급 실적유예기간 미적용 : 실적조건 미충족 시 서비스 제공 불가)
- 전국 버스/지하철 이용 시 제공되며, 실제 이용일이 아닌 이메일 이용내역서 상 기재된 이용일 기준으로 할인 적용$, $편의점 10% 환급할인
소셜커머스 10% 환급할인
해외이용 10% 할인캐시백
여행 패키지 3% 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (4, 18, '해외이용 10% 할인캐시백', '여가비', 10.0, 0, $해외이용/해외직구 할인캐시백
- 전월실적 30만원 이상~50만원 미만(1구간): 월 5천원 할인한도
- 전월실적 50만원 이상(2구간): 월 5천원 할인한도
- 할인대상 : 해외이용/해외직구 등 해외 가맹점 매출분
- 제공조건 : 이용금액 건당 3만원 이상 시 할인 제공
- 실적조건: 전월 이용실적 30만원 이상 시 월간 할인한도 5천원 내에서 서비스 제공
(최초 발급 실적유예기간 미적용 : 실적조건 미충족 시 서비스 제공 불가)
- 해외이용금액은 당월 1일~말일까지 매입완료된 기준
예) 4월 이용(승인) 후 4월 매입분 : 4월 이용금액 포함 / 4월 이용(승인) 후 5월 매입분 : 5월 이용금액 포함
- 할인금액은 다음 달 둘째 주에 결제계좌로 입금
예) 3월 실적 충족 시 4월의 해외 이용금액을 합산하여 캐시백 금액을 산정 후 5월 결제계좌 입금$, $편의점 10% 환급할인
소셜커머스 10% 환급할인
대중교통 5% 환급할인
여행 패키지 3% 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (5, 18, '여행 패키지 3% 할인', '여가비', 3.0, 0, $라이프샵 여행 해외패키지 3% 현장할인
- 할인대상 : KB국민카드 고객전용 데스크를 통한 해외여행 패키지 상품 구매 시 할인 제공
- 할인제외 : 특별 기획가 상품 등 일부 상품 제외
- 전월 실적 조건 없음
- 전용 데스크: 하나투어 1644-0098 > 2번 > 2번 / 모두투어 1644-0098 > 2번 > 3번$, $편의점 10% 환급할인
소셜커머스 10% 환급할인
대중교통 5% 환급할인
해외이용 10% 할인캐시백$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (1, 19, '놀이공원 자유이용권 50% 할인', '여가비', 50.0, 0, $놀이공원 자유이용권 50%·워터파크 입장권 30% 현장할인
- 직전 3개월 월평균 일시불 및 할부 이용금액 30만원 이상 시 제공...$, $모든가맹점 최대 0.6% 캐시백
CGV 3,000원 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (1, 20, '카카오페이 15% 할인', '기타', 15.0, 0, $카카오페이 15% 할인
- 모바일 앱 및 PC 앱에서 카카오페이 간편결제를 이용하여 결제한 금액
- 월 4회
- 카카오톡을 기반으로 개인카드(신용/체크)를 등록하여 온라인(휴대폰 포함)에서 비밀번호만으로 결제할 수 있는 모바일 결제 시스템입니다.
- 카카오페이 이용방법 : 이용 중이신 ‘카카오톡’ 실행 후 더보기 내 ‘카카오페이’에서 카카오페이 체크카드를 포함한 전 신용/체크카드 등록 후 이용
- 자세한 서비스 확인은 카카오톡 → 더보기 내 ‘카카오페이’를 선택하시면 더 자세한 서비스 소개와 최신 결제 이용 가맹점의 내용을 확인하실 수 있습니다.
통합할인한도
- 전월실적 15만원 미만: 통합할인한도 0원
- 전월실적 15만원 이상 ~ 30만원 미만: 통합할인한도 5,000원
- 전월실적 30만원 이상 ~ 50만원 미만: 통합할인한도 10,000원
- 전월실적 50만원 이상: 통합할인한도 15,000원
유의사항
- 카카오페이체크카드는 전월 이용실적에 따라 모든 할인서비스에 통합하여 할인의 한도를 정하고 있습니다.
- 통합할인한도는 전월 정상사용실적(1일 ~ 말일)에 따라 부여됩니다.
- 단, 신규 발급카드 회원의 경우 발급월을 포함 2개월은 사용 실적이 15만원 미만인 경우에도 5천원의 한도를 부여합니다.
- 동일매출에 대하여 할인서비스가 중복될 경우 최종 할인금액이 높은 서비스의 할인율/할인액 및 할인 횟수가 적용됩니다.
- 전월 실적 산정 시 제세공과금, 상품권 및 선불카드 구입․충전 금액, 대학등록금, 대중교통 이용금액은 제외됩니다.
- 통합할인 한도는 매월 1일 생성되고 매월 말일 소멸되며 잔여 통합할인한도는 이월되지 않습니다.
- 모든 할인은 전월 이용금액에 따라 통합할인 한도 적용됩니다.
- 승인취소 및 매입취소는 전월 이용실적에서 제외되며, 취소가 익월 이후에 접수되는 경우에는 접수 월 실적에서 제외됩니다.$, $편의점 5% 할인
온라인쇼핑 10% 할인
어학시험 2천원 할인
영화 2천원 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (2, 20, '편의점 5% 할인', '생활비', 5.0, 0, $편의점 5% 할인
- CU, GS25, 세븐일레븐, 미니스톱
- 월 2회
통합할인한도
- 전월실적 15만원 미만: 통합할인한도 0원
- 전월실적 15만원 이상 ~ 30만원 미만: 통합할인한도 5,000원
- 전월실적 30만원 이상 ~ 50만원 미만: 통합할인한도 10,000원
- 전월실적 50만원 이상: 통합할인한도 15,000원
유의사항
- 카카오페이체크카드는 전월 이용실적에 따라 모든 할인서비스에 통합하여 할인의 한도를 정하고 있습니다.
- 통합할인한도는 전월 정상사용실적(1일 ~ 말일)에 따라 부여됩니다.
- 단, 신규 발급카드 회원의 경우 발급월을 포함 2개월은 사용 실적이 15만원 미만인 경우에도 5천원의 한도를 부여합니다.
- 동일매출에 대하여 할인서비스가 중복될 경우 최종 할인금액이 높은 서비스의 할인율/할인액 및 할인 횟수가 적용됩니다.
- 전월 실적 산정 시 제세공과금, 상품권 및 선불카드 구입․충전 금액, 대학등록금, 대중교통 이용금액은 제외됩니다.
- 통합할인 한도는 매월 1일 생성되고 매월 말일 소멸되며 잔여 통합할인한도는 이월되지 않습니다.
- 모든 할인은 전월 이용금액에 따라 통합할인 한도 적용됩니다.
- 승인취소 및 매입취소는 전월 이용실적에서 제외되며, 취소가 익월 이후에 접수되는 경우에는 접수 월 실적에서 제외됩니다.$, $카카오페이 15% 할인
온라인쇼핑 10% 할인
어학시험 2천원 할인
영화 2천원 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (3, 20, '온라인쇼핑 10% 할인', '쇼핑', 10.0, 0, $소셜커머스 10% 할인
- 티몬, 쿠팡, 위메프
- 월 4회
통합할인한도
- 전월실적 15만원 미만: 통합할인한도 0원
- 전월실적 15만원 이상 ~ 30만원 미만: 통합할인한도 5,000원
- 전월실적 30만원 이상 ~ 50만원 미만: 통합할인한도 10,000원
- 전월실적 50만원 이상: 통합할인한도 15,000원
유의사항
- 카카오페이체크카드는 전월 이용실적에 따라 모든 할인서비스에 통합하여 할인의 한도를 정하고 있습니다.
- 통합할인한도는 전월 정상사용실적(1일 ~ 말일)에 따라 부여됩니다.
- 단, 신규 발급카드 회원의 경우 발급월을 포함 2개월은 사용 실적이 15만원 미만인 경우에도 5천원의 한도를 부여합니다.
- 동일매출에 대하여 할인서비스가 중복될 경우 최종 할인금액이 높은 서비스의 할인율/할인액 및 할인 횟수가 적용됩니다.
- 전월 실적 산정 시 제세공과금, 상품권 및 선불카드 구입․충전 금액, 대학등록금, 대중교통 이용금액은 제외됩니다.
- 통합할인 한도는 매월 1일 생성되고 매월 말일 소멸되며 잔여 통합할인한도는 이월되지 않습니다.
- 모든 할인은 전월 이용금액에 따라 통합할인 한도 적용됩니다.
- 승인취소 및 매입취소는 전월 이용실적에서 제외되며, 취소가 익월 이후에 접수되는 경우에는 접수 월 실적에서 제외됩니다.$, $카카오페이 15% 할인
편의점 5% 할인
어학시험 2천원 할인
영화 2천원 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (1, 21, '버스·지하철 5% 청구할인', '교통비', 5.0, 0, $버스·지하철 5% 청구할인
- 교통이용금액 월 2만원까지 할인적용(최대 1천원할인)
- 대중교통 할인 대상 : RF교통기관 업종(KB국민카드 가맹점 업종 기준)
- 할인 제외 : 시외버스, 고속버스, 공항버스
- 실적 조건 : 전월 이용실적 30만원 이상
- 실제 카드이용일이 아닌 이메일 이용내역서상 기재된 이용일 기준으로 할인 제공 됩니다.$, $GS칼텍스 리터당 주중 50원
이동통신요금 2,500원 환급할인
CGV 3,000원 환급할인
에버랜드 50% 환급할인
G마켓·옥션 3% 환급할인
올리브영 5% 환급할인
교보문고 3% 환급할인
아웃백·VIPS 10% 환급할인
통합할인한도$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (2, 21, '에버랜드 50% 환급할인', '여가비', 50.0, 0, $에버랜드 50% 환급할인
- 건당 이용금액 3만원 이상, 최대 이용금액 5만원까지 할인적용 (1회 최대 할인금액 25,000원)
- 제공조건 : 현장 티켓 구매
- 할인제외 : 인터넷 예매
- 최초 발급 후 사용등록일로부터 30일 까지는 월간 통합할인한도 5천원 이내에서 할인 제공됩니다.$, $버스·지하철 5% 청구할인
GS칼텍스 리터당 주중 50원
이동통신요금 2,500원 환급할인
CGV 3,000원 환급할인
G마켓·옥션 3% 환급할인
올리브영 5% 환급할인
교보문고 3% 환급할인
아웃백·VIPS 10% 환급할인
통합할인한도$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (3, 21, 'G마켓·옥션 3% 환급할인', '쇼핑', 3.0, 0, $G마켓·옥션 3% 환급할인
- 건당 이용금액 3만원 이상, 최대 이용금액 10만원까지 할인적용 (1회 최대 할인금액 3,000원)
- 할인제외 : G마켓 일부 품목 (모바일결제, 여행상품 등)
- 할인제외 : 옥션 제휴 링크사이트 일부 품목 (공연, 영화, 숙박, 모바일결제, Skype 등)
- 최초 발급 후 사용등록일로부터 30일 까지는 월간 통합할인한도 5천원 이내에서 할인 제공됩니다.$, $버스·지하철 5% 청구할인
GS칼텍스 리터당 주중 50원
이동통신요금 2,500원 환급할인
CGV 3,000원 환급할인
에버랜드 50% 환급할인
올리브영 5% 환급할인
교보문고 3% 환급할인
아웃백·VIPS 10% 환급할인
통합할인한도$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (4, 21, '올리브영 5% 환급할인', '생활비', 5.0, 0, $올리브영 5% 환급할인
- 건당 이용금액 3만원 이상, 최대 이용금액 5만원까지 할인적용 (1회 최대 할인금액 2,500원)
- 할인제외 : 상품권 구매 및 선불카드 구입·충전금액 / 백화점·대형할인점 입점 점포
- 최초 발급 후 사용등록일로부터 30일 까지는 월간 통합할인한도 5천원 이내에서 할인 제공됩니다.$, $버스·지하철 5% 청구할인
GS칼텍스 리터당 주중 50원
이동통신요금 2,500원 환급할인
CGV 3,000원 환급할인
에버랜드 50% 환급할인
G마켓·옥션 3% 환급할인
교보문고 3% 환급할인
아웃백·VIPS 10% 환급할인
통합할인한도$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (5, 21, '교보문고 3% 환급할인', '교육', 3.0, 0, $교보문고 3% 환급할인
- 건당 이용금액 2만원 이상, 최대 이용금액 5만원까지 할인적용 (1회 최대 할인금액 1,500원)
- 제공조건 : 현장구매 및 교보문고 홈페이지(www.kyobobook.co.kr)·교보문고 앱 결제
- 할인 제외 : 핫트랙스 이용금액
- 최초 발급 후 사용등록일로부터 30일 까지는 월간 통합할인한도 5천원 이내에서 할인 제공됩니다.$, $버스·지하철 5% 청구할인
GS칼텍스 리터당 주중 50원
이동통신요금 2,500원 환급할인
CGV 3,000원 환급할인
에버랜드 50% 환급할인
G마켓·옥션 3% 환급할인
올리브영 5% 환급할인
아웃백·VIPS 10% 환급할인
통합할인한도$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (6, 21, '아웃백·VIPS 10% 환급할인', '식비', 10.0, 0, $아웃백·VIPS 10% 환급할인
- 건당 이용금액 3만원 이상, 최대 이용금액 10만원까지 할인적용 (1회 최대 할인금액 10,000원)
- 할인제외 : 상품권 구매 / 백화점·대형할인점 입점 점포
- 최초 발급 후 사용등록일로부터 30일 까지는 월간 통합할인한도 5천원 이내에서 할인 제공됩니다.$, $버스·지하철 5% 청구할인
GS칼텍스 리터당 주중 50원
이동통신요금 2,500원 환급할인
CGV 3,000원 환급할인
에버랜드 50% 환급할인
G마켓·옥션 3% 환급할인
올리브영 5% 환급할인
교보문고 3% 환급할인
통합할인한도$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (1, 22, '쇼핑 결제 20% 할인', '쇼핑', 20.0, 0, '올리브영은 오프라인 매장 및 공식 홈페이지/모바일 앱 결제 건에 한하며, 백화점/대형마트 등 일부 입점 매장 제외.', '대중교통 무제한 이용') ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (1, 23, '온라인 5% 할인', '쇼핑', 5.0, 0, $온라인 5% 할인
온라인 할인 서비스 영역 할인한도
온라인 쇼핑몰 5% 결제일 할인
- 온라인 쇼핑몰: 11번가, GS SHOP
- ﻿GS SHOP은 TV 및 온라인/모바일 홈쇼핑 이용 시 할인됩니다.
OTT 5% 결제일 할인
- OTT:넷플릭스
- 서비스 대상 가맹점 공식 홈페이지에 직접 접속하여 신청한 정기결제(자동이체)를 이용하는 경우에 한하여 서비스 적용됩니다. (1회성 일반구매 결제, 구글 플레이/애플 앱스토어 등 앱마켓을 통한 인앱결제, 통신요금 포함(합산) 결제건은 할인되지 않습니다.)
배달앱 5% 결제일 할인
- 배달앱: 요기요, 땡겨요
- ﻿﻿공식 배달앱에서 ''앱 내 카드결제''가 아닌, ''현장결제''(물품을 받을 때 결제) 이용금액은 할인되지 않습니다.
온라인 서점 5% 결제일 할인
- 온라인 서점: 교보문고, yes24
온라인/오프라인 할인 서비스 공통 유의사항
- 할인 서비스는 거래건별 할인 전 이용금액 1만원 이상 시 적용되며 (최대 1,000원까지 할인), 각 서비스 영역별(온라인 쇼핑몰, OTT, 배달앱, 온라인 서점, 커피, 편의점, 잡화) 일 1회 할인됩니다.$, $후불 기후동행카드 서비스
커피 5% 할인
편의점 5% 할인
잡화 5% 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (2, 23, '커피 5% 할인', '뷰티', 5.0, 0, $오프라인 5% 혜택
오프라인 서비스 영역 혜택 한도
커피 5% 결제일 할인
- ﻿커피: 스타벅스,커피빈, 이디야
- ﻿﻿오프라인 매장 또는 공식 앱으로 결제할 경우 할인됩니다.
- 백화점, 할인점 등 입점 매장 및 상품권, 선불카드 구입/충전, 선물하기 건은 할인되지 않습니다.$, $후불 기후동행카드 서비스
온라인 5% 할인
편의점 5% 할인
잡화 5% 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (3, 23, '편의점 5% 할인', '생활비', 5.0, 0, $오프라인 5% 혜택
오프라인 서비스 영역 혜택 한도
편의점 5% 결제일 할인
- ﻿﻿편의점: GS25, CU
- ﻿﻿오프라인 매장에서 결제할 경우 할인됩니다.
- ﻿﻿인터넷이나 모바일 앱을 통한 온라인 거래 및 온라인 매장/백화점/할인점 등 입점 매장은 할인되지 않습니다.$, $후불 기후동행카드 서비스
온라인 5% 할인
커피 5% 할인
잡화 5% 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (4, 23, '잡화 5% 할인', '기타', 5.0, 0, $오프라인 5% 혜택
오프라인 서비스 영역 혜택 한도
잡화 5% 결제일 할인
- ﻿﻿잡화: 올리브영, 다이소
- ﻿﻿오프라인 매장에서 결제할 경우 할인됩니다.
- ﻿﻿인터넷이나 모바일 앱을 통한 온라인 거래 및 온라인 매장/백화점/할인점 등 입점 매장은 할인되지 않습니다.$, $후불 기후동행카드 서비스
온라인 5% 할인
커피 5% 할인
편의점 5% 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (1, 24, '하이패스 통행료 최대 50% 할인', '교통비', 50.0, 0, $하이패스 할인 안내
- 한국도로공사에서 제공하는 할인 혜택이 적용되며 통행료의 20~50% 할인이 가능합니다.
- 출퇴근 할인
* 도로공사 고속도로 중 진출입 요금소 거리 기준
* 20km 미만 시 시간에 따라 20% 또는 50% 할인
- 중소형 사업용 화물차 심야 할인
* 사업용 화물차 및 대여업용 건설 기계 등 할인 전용 하이패스 단말기 장착 차량
* 이용비율에 따라 30~50% 할인
- 경차할인
* 6종(경차) 등록 단말기 장착 차량, 배기량 1000cc 미만 차량 50% 할인
- 친환경 자동차 할인
* 전기, 수소차 할인전용 하이패스 단말기 장착 차량
* 2025년 40%, 2026년 30%, 2027년 20% 할인
- 국가유공자 및 장애인 할인
* 통합 복지카드 소지자, 감면전용 하이패스 단말기 장착차량 50% 할인 또는 면제
※ 통행료 할인은 한국도로공사에서 제공하는 서비스이며, 한국도로공사의 정책에 따라 변경될 수 있습니다.
※ 상세내용은 도로공사 홈페이지(www.ex.co.kr)를 참고하시기 바랍니다.$, '하이패스 카드 소개') ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (1, 25, '문화 서비스 10% 청구 할인', '여가비', 10.0, 0, $문화 서비스(영화, 커피, 서적) 10% 청구 할인
- 통합 월 3회,회당 할인한도 1,500원(월 할인한도 4,500원)
- 할인금액은 매출전표 접수일 익영업일에 결제계좌 입금
- 영화: CGV, 롯데시네마, 씨너스, 메가박스
- 커피: 스타벅스, 커피빈, 탐앤탐스
* 상품권 구매(기프트카드 구입 · 충전포함)및 백화점/할인점 입점 점포 할인 제외
- 서적: 교보문고, 영풍문고, 반디앤루니스, Yes24, 알라딘, 인터파크도서
* 백화점, 할인점 및 일부 대학 입점 매장 제외$, $내일배움카드 지원
주유소 3% NH포인트 적립
대형마트 5% NH포인트 적립
여행 할인 3~5%$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (2, 25, '여행 할인 3~5%', '여가비', 5.0, 0, $해외 로밍, 여행 호텔 할인(현장할인)
- 와이드 모바일
- ☎1566-9070, 통화요금 5% 할인, 임대폰 무료 지원
국내·외 여행스케치 현장 할인(3~5%)
- 반드시 채움스케치 홈페이지 (www.cheumsketch.co.kr) 통해 예약 시 할인 가능
- 일부 특가상품 제외
- 문의 : 채움스케치 여행 고객센터(1599-4312)$, $내일배움카드 지원
주유소 3% NH포인트 적립
대형마트 5% NH포인트 적립
문화 서비스 10% 청구 할인$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (1, 26, '요식업종 5% 할인', '식비', 5.0, 0, $요식업종 이용금액의 5% 할인
- 캐시백 할인
- 오전 11시 ~ 오후 2시 이용금액에 한하여 제공
- 1만원 이상(할인 전 승인금액 기준) 이용 시 일 1회, 월 5회, 건당 최대 1,000원 할인
- 업종 구분은 해당 가맹점의 신한카드 등록 내용에 따르며, 일부 실제와 상이할 수 있음
할인서비스 유의사항
- 본 할인서비스는 통합할인한도내에서 모두 제공되며, 실적에 따라 이용이 제한될 수 있습니다.
- 교통 할인 서비스는 S–Line 체크카드를 후불 교통카드로 발급받으시는 경우에 제공되며, 후불 교통카드로 발급받지 않으신 경우 주유할인 서비스가 제공됩니다.
- S–Line 체크 후불교통카드는 주유할인 서비스가 제공되지 않습니다.$, $가맹점 0.5% 적립
교통비 5% 할인
홈쇼핑 5% 할인
금융 우대 서비스
신한카드 S-Line 체크 할인한도$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (2, 26, '교통비 5% 할인', '교통비', 5.0, 0, $버스, 지하철 이용금액의 5% 할인 (후불교통 카드 선택 시)
- 캐시백 할인
- 월 최대 5,000원까지 할인
- S-Line 체크카드를 후불교통카드로 이용 시 제공
- 신한카드 교통카드 서비스 가능 지역에 한해 할인 적용
* (단, 공항버스, 공항리무진, 공항철도, 터널, 인천대교, 신공항 하이웨이 제외)
SK주유소 주유 시 리터당 40원 할인 (후불교통카드 미 선택 시)
- 캐시백 할인
- 휘발유, 경유, 등유에 한함(LPG 제외)
- 일 1회(주유금액 5만원 이하), 매월 30만원까지 할인 적용
- 할인금액은 정유사가 통보한 휘발유 표준 고시유가 기준 적용
할인서비스 유의사항
- 본 할인서비스는 통합할인한도내에서 모두 제공되며, 실적에 따라 이용이 제한될 수 있습니다.
- 교통 할인 서비스는 S–Line 체크카드를 후불 교통카드로 발급받으시는 경우에 제공되며, 후불 교통카드로 발급받지 않으신 경우 주유할인 서비스가 제공됩니다.
- S–Line 체크 후불교통카드는 주유할인 서비스가 제공되지 않습니다.$, $가맹점 0.5% 적립
요식업종 5% 할인
홈쇼핑 5% 할인
금융 우대 서비스
신한카드 S-Line 체크 할인한도$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (3, 26, '홈쇼핑 5% 할인', '쇼핑', 5.0, 0, $홈쇼핑 이용금액의 5% 할인
- 캐시백 할인
- CJ, 현대, GS, 롯데 홈쇼핑에 한함
- 월 2회, 건당 최대 2,500원 할인
해외 이용금액의 5% 할인
- 캐시백 할인
- 월 2회, 건당 최대 2,500원 할인
- 해외 가맹점 구분은 신한카드 가맹점 등록 내용에 따르며, 일부 실제와 상이할 수 있음
할인서비스 유의사항
- 본 할인서비스는 통합할인한도내에서 모두 제공되며, 실적에 따라 이용이 제한될 수 있습니다.
- 교통 할인 서비스는 S–Line 체크카드를 후불 교통카드로 발급받으시는 경우에 제공되며, 후불 교통카드로 발급받지 않으신 경우 주유할인 서비스가 제공됩니다.
- S–Line 체크 후불교통카드는 주유할인 서비스가 제공되지 않습니다.$, $가맹점 0.5% 적립
요식업종 5% 할인
교통비 5% 할인
금융 우대 서비스
신한카드 S-Line 체크 할인한도$) ON CONFLICT (card_product_benefit_id) DO NOTHING;
INSERT INTO card_product_benefits (card_product_benefit_id, card_product_id, benefit_name, benefit_category_name, discount_rate, benefit_limit_amount, raw_description, benefit_summary) VALUES (1, 27, '해외 배송 대행료 20% 할인', '기타', 20.0, 0, $해외 직접 구매 배송 대행료 20% 할인
- 한진 이하넥스를 통해 해외 직접 구매 배송 대행료 THE빠른 서비스로 결제 시 20% 할인
* 월 2회, 연 최대 8회, 1회당 최대 3천원 한도로 제공되며 전월 카드 사용금액에 관계 없이 서비스 제공됩니다.$, $대중교통 15% 캐시백
온라인 쇼핑 최대 5천원 캐시백$) ON CONFLICT (card_product_benefit_id) DO NOTHING;

COMMIT;