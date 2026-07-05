from app.analytics.technicals import calculate_technical_metrics


def test_technical_metrics_are_deterministic_for_rising_prices() -> None:
    metrics = {
        metric.code: metric
        for metric in calculate_technical_metrics([100 + index * 0.5 for index in range(260)])
    }

    assert metrics["sma_50"].value == 217.25
    assert metrics["price_vs_sma_200"].status == "good"
    assert metrics["return_20d"].value is not None
    assert metrics["max_drawdown_1y"].value == 0
