"""
Kai6Iu 20-API B2B Cloud Suite — Python Quickstart Examples
Requires: pip install requests
Set env var: export RAPIDAPI_KEY="YOUR_RAPIDAPI_KEY"
Browse all 20 APIs (Free tier + $2.99-$4.99/mo PRO): https://kai6iu-api-directory.pages.dev/
"""
import os
import requests

KEY = os.environ.get("RAPIDAPI_KEY", "YOUR_RAPIDAPI_KEY")


def call_rapidapi(host: str, path: str, params: dict) -> dict:
    r = requests.get(
        f"https://{host}{path}",
        params=params,
        headers={"x-rapidapi-host": host, "x-rapidapi-key": KEY},
        timeout=15,
    )
    r.raise_for_status()
    return r.json()


if __name__ == "__main__":
    # 1. US SEC EDGAR XBRL Financials ($4.99/mo PRO)
    print("SEC AAPL:", call_rapidapi(
        "us-sec-edgar-company-filings-cik-xbrl-financials.p.rapidapi.com",
        "/v1/financials", {"ticker": "AAPL"}
    ).get("companyName"))

    # 2. Multi-Exchange Crypto Spot & Arbitrage Spread ($3.99/mo PRO)
    print("BTC ARB:", call_rapidapi(
        "real-time-crypto-ticker-arbitrage-spread-ohlc.p.rapidapi.com",
        "/v1/ticker", {"symbol": "BTC", "quote": "USD"}
    ).get("arbitrage"))

    # 3. URL to Clean Markdown for RAG / LLM ($2.99/mo PRO)
    print("MARKDOWN TOKENS:", call_rapidapi(
        "url-to-clean-markdown-ai-article-extractor-api.p.rapidapi.com",
        "/v1/extract", {"url": "https://example.com"}
    ).get("estimatedTokens"))

    # 4. Email Deliverability + Disposable + Live MX/SPF/DMARC ($3.99/mo PRO)
    print("EMAIL SCORE:", call_rapidapi(
        "email-validator-disposable-live-mx-spf-dmarc.p.rapidapi.com",
        "/v1/verify", {"email": "hello@github.com"}
    ).get("deliverabilityScore"))
