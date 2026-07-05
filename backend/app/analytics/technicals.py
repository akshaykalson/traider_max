from dataclasses import dataclass
from math import sqrt
from statistics import stdev


FORMULA_VERSION = "technicals-v1"


@dataclass(frozen=True)
class TechnicalMetric:
    code: str
    category: str
    value: float | None
    formatted_value: str
    status: str
    formula: str


def calculate_technical_metrics(closes: list[float]) -> list[TechnicalMetric]:
    if len(closes) < 2:
        return []

    latest = closes[-1]
    sma_50 = _mean(closes[-50:]) if len(closes) >= 50 else None
    sma_200 = _mean(closes[-200:]) if len(closes) >= 200 else None
    ema_12 = _ema(closes, 12) if len(closes) >= 12 else None
    ema_26 = _ema(closes, 26) if len(closes) >= 26 else None
    macd = ema_12 - ema_26 if ema_12 is not None and ema_26 is not None else None
    rsi = _rsi(closes, 14)
    return_20d = latest / closes[-21] - 1 if len(closes) >= 21 and closes[-21] else None
    volatility = _annualized_volatility(closes[-21:]) if len(closes) >= 21 else None
    drawdown = _max_drawdown(closes[-252:])

    return [
        _metric("sma_50", "trend", sma_50, "price average over 50 trading sessions", "currency"),
        _metric("sma_200", "trend", sma_200, "price average over 200 trading sessions", "currency"),
        _metric(
            "price_vs_sma_50",
            "trend",
            latest / sma_50 - 1 if sma_50 else None,
            "latest_close / SMA_50 - 1",
            "percent",
            good_above=0,
        ),
        _metric(
            "price_vs_sma_200",
            "trend",
            latest / sma_200 - 1 if sma_200 else None,
            "latest_close / SMA_200 - 1",
            "percent",
            good_above=0,
        ),
        _metric("macd", "trend", macd, "EMA_12 - EMA_26", "number", good_above=0),
        _metric("rsi_14", "momentum", rsi, "RSI using 14-session Wilder smoothing", "number"),
        _metric(
            "return_20d", "momentum", return_20d, "latest_close / close_20_sessions_ago - 1", "percent", good_above=0
        ),
        _metric(
            "volatility_20d",
            "risk",
            volatility,
            "stdev(daily_returns_20d) * sqrt(252)",
            "percent",
            bad_above=0.45,
        ),
        _metric("max_drawdown_1y", "risk", drawdown, "minimum(close / running_peak - 1) over 252 sessions", "percent"),
    ]


def _metric(
    code: str,
    category: str,
    value: float | None,
    formula: str,
    display: str,
    good_above: float | None = None,
    bad_above: float | None = None,
) -> TechnicalMetric:
    status = "neutral"
    if value is not None and good_above is not None:
        status = "good" if value >= good_above else "bad"
    if value is not None and bad_above is not None:
        status = "bad" if value >= bad_above else "good"
    if code == "rsi_14" and value is not None:
        status = "bad" if value >= 70 or value <= 30 else "neutral"
    if code == "max_drawdown_1y" and value is not None:
        status = "bad" if value <= -0.30 else "good" if value >= -0.15 else "neutral"

    if value is None:
        formatted = "N/A"
    elif display == "percent":
        formatted = f"{value * 100:.1f}%"
    elif display == "currency":
        formatted = f"${value:,.2f}"
    else:
        formatted = f"{value:.2f}"
    return TechnicalMetric(code, category, value, formatted, status, formula)


def _mean(values: list[float]) -> float:
    return sum(values) / len(values)


def _ema(values: list[float], period: int) -> float:
    multiplier = 2 / (period + 1)
    result = _mean(values[:period])
    for value in values[period:]:
        result = (value - result) * multiplier + result
    return result


def _rsi(values: list[float], period: int) -> float | None:
    if len(values) <= period:
        return None
    changes = [current - previous for previous, current in zip(values, values[1:])]
    gains = [max(change, 0) for change in changes]
    losses = [max(-change, 0) for change in changes]
    average_gain = _mean(gains[:period])
    average_loss = _mean(losses[:period])
    for gain, loss in zip(gains[period:], losses[period:]):
        average_gain = (average_gain * (period - 1) + gain) / period
        average_loss = (average_loss * (period - 1) + loss) / period
    if average_loss == 0:
        return 100.0
    return 100 - (100 / (1 + average_gain / average_loss))


def _annualized_volatility(values: list[float]) -> float | None:
    returns = [current / previous - 1 for previous, current in zip(values, values[1:]) if previous]
    return stdev(returns) * sqrt(252) if len(returns) >= 2 else None


def _max_drawdown(values: list[float]) -> float | None:
    if not values:
        return None
    peak = values[0]
    worst = 0.0
    for value in values:
        peak = max(peak, value)
        worst = min(worst, value / peak - 1)
    return worst
