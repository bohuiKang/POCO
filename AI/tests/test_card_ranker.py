import pytest
from app.models.spending_profile import SpendingProfile
from app.models.card_candidate import CardCandidate
from app.services.card_ranker import rank_cards, evaluate_card

@pytest.fixture
def sample_spending():
    return SpendingProfile(
        user_id="user_100",
        month="2025-02",
        categories={"식비": 300000, "교통": 100000},
        total_spending=400000
    )

def test_evaluate_card_meets_requirement(sample_spending):
    card = CardCandidate(
        card_id="card_1",
        card_name="Card A",
        benefit_categories=["식비"],
        expected_benefit=15000,
        monthly_limit=20000,
        min_spending_requirement=300000, # 충족
        annual_fee=0
    )
    result = evaluate_card(sample_spending, card)
    assert result["meets_requirement"] is True
    assert result["actual_benefit"] == 15000 # limit이 더 크므로 expected 그대로

def test_evaluate_card_fails_requirement(sample_spending):
    card = CardCandidate(
        card_id="card_2",
        card_name="Card B",
        benefit_categories=["교통"],
        expected_benefit=30000,
        monthly_limit=50000,
        min_spending_requirement=500000, # 미달 (40만<50만)
        annual_fee=0
    )
    result = evaluate_card(sample_spending, card)
    assert result["meets_requirement"] is False
    assert result["actual_benefit"] == 0 # 실적 미달 시 혜택 0

def test_evaluate_card_limit_cap(sample_spending):
    card = CardCandidate(
        card_id="card_3",
        card_name="Card C",
        benefit_categories=["식비", "교통"],
        expected_benefit=40000,
        monthly_limit=25000, # 예상혜택보다 한도가 작음
        min_spending_requirement=300000,
        annual_fee=0
    )
    result = evaluate_card(sample_spending, card)
    assert result["meets_requirement"] is True
    assert result["actual_benefit"] == 25000 # 한도에 캡핑됨

def test_rank_cards(sample_spending):
    cards = [
        CardCandidate(
            card_id="c1", card_name="C1", benefit_categories=["식비"],
            expected_benefit=15000, monthly_limit=20000, min_spending_requirement=300000, annual_fee=0
        ), # actual: 15000
        CardCandidate(
            card_id="c2", card_name="C2", benefit_categories=["식비"],
            expected_benefit=30000, monthly_limit=50000, min_spending_requirement=500000, annual_fee=0
        ), # actual: 0 (미달)
        CardCandidate(
            card_id="c3", card_name="C3", benefit_categories=["식비"],
            expected_benefit=40000, monthly_limit=25000, min_spending_requirement=300000, annual_fee=0
        )  # actual: 25000 (캡핑)
    ]
    ranked = rank_cards(sample_spending, cards)
    assert ranked[0]["card_id"] == "c3"
    assert ranked[1]["card_id"] == "c1"
    assert ranked[2]["card_id"] == "c2"
