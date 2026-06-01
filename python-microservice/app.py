import os
import requests
from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app)


def get_api_key():
    return os.environ.get("ALPHA_VANTAGE_KEY", "") or request.args.get("apikey", "")


def fetch_alpha_vantage(symbol, api_key):
    if not api_key:
        return None, "No API key configured"

    try:
        r = requests.get("https://www.alphavantage.co/query", params={
            "function": "TIME_SERIES_DAILY",
            "symbol": symbol,
            "outputsize": "full",
            "apikey": api_key,
        }, timeout=15)
        data = r.json()

        if "Error Message" in data:
            return None, data["Error Message"]
        if "Note" in data:
            return None, "API rate limit reached. Wait a minute and retry."

        series = data.get("Time Series (Daily)")
        if not series:
            return None, "No time series data returned"

        closes = []
        highs = []
        lows = []
        first_close = None

        for date, values in sorted(series.items()):
            close = float(values["4. close"])
            high = float(values["2. high"])
            low = float(values["3. low"])
            closes.append(close)
            highs.append(high)
            lows.append(low)
            if first_close is None:
                first_close = close

        if len(closes) < 2:
            return None, "Not enough data points"

        current_price = closes[-1]
        high_52w = max(highs)
        low_52w = min(lows)
        avg_price = sum(closes) / len(closes)
        trend = "up" if closes[-1] > first_close else "down"

        return {
            "symbol": symbol,
            "currentPrice": round(current_price, 2),
            "high52Week": round(high_52w, 2),
            "low52Week": round(low_52w, 2),
            "averagePrice": round(avg_price, 2),
            "trend": trend,
        }, None

    except requests.Timeout:
        return None, "Alpha Vantage API timed out"
    except Exception as e:
        return None, str(e)


@app.route("/api/stats/<symbol>", methods=["GET"])
def get_stock_stats(symbol):
    sym = symbol.upper().strip()
    api_key = get_api_key()
    stats, error = fetch_alpha_vantage(sym, api_key)
    if stats:
        return jsonify(stats)
    return jsonify({"error": error}), 429 if "rate limit" in (error or "").lower() else 502


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "service": "StockPulse Python Microservice"})


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5001))
    app.run(host="0.0.0.0", port=port)
