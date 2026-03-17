import pytest
from app.models.spending_profile import SpendingProfile
from app.models.card_candidate import CardCandidate
from app.services.benefit_matcher import match_benefits

@pytest.fixture
def sample_spending():
    return SpendingProfile(
        user_id="user_100",
        month="2025-02",
        categories={"식비": 300000, "교통": 100000, "쇼핑": 200000},
        total_spending=600000
    )

@pytest.fixture
def sample_card():
    return CardCandidate(
        card_id="card_1",
        card_name="Test Card",
        benefit_categories=["식비", "교통"],
        expected_benefit=20000,
        monthly_limit=30000,
        min_spending_requirement=300000,
        annual_fee=15000,
        notes="None"
    )

def test_match_benefits(sample_spending, sample_card):
    result = match_benefits(sample_spending, sample_card)
    
    assert "식비" in result["matched_categories"]
    assert "교통" in result["matched_categories"]
    assert "쇼핑" not in result["matched_categories"]
    
    # 식비 30만 + 교통 10만 = 40만
    assert result["covered_spending"] == 400000
    
    # 총 60만 중 40만 = 0.666...
    assert round(result["coverage_ratio"], 4) == round(400000 / 600000, 4)
