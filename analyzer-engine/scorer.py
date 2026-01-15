def calculate_score(d):
    score = 0

    # Financial (30)
    roe = d.get("roe", 18)
    if roe and roe > 15:
        score += 20
    debt = d.get("debt", 0.3)
    if debt is not None and debt < 0.5:
        score += 10

    # Technical (25)
    price = d.get("price")
    sma50 = d.get("sma50")
    if price and sma50 and price > sma50:
        score += 15
    
    rsi = d.get("rsi")
    if rsi and 40 < rsi < 70:
        score += 10

    # Order Book (20)
    order_book = d.get("orderBook", {})
    buy_pressure = order_book.get("buyPressure", 0)
    if buy_pressure > 0.6:
        score += 20

    # Delivery (15)
    delivery = d.get("delivery", 65)
    if delivery and delivery > 60:
        score += 15

    # Risk (10)
    high52 = d.get("high52")
    if price and high52 and price < high52 * 0.9:
        score += 10

    return min(score, 100)
