import os
import time
import random
import uuid
from concurrent.futures import ThreadPoolExecutor, as_completed

try:
    import requests
except ImportError:
    raise SystemExit("Please install requests first: pip install requests")

# === CONFIG ===================================================================

BASE_URL = os.getenv(
    "ONEBANK_API_BASE_URL",
    "https://05c3z52cid.execute-api.us-east-1.amazonaws.com/prod",
)

# How many transfers to fire in one run
TOTAL_TRANSFERS = int(os.getenv("LOADGEN_TOTAL", "2000"))

# How many requests in-flight at once
CONCURRENCY = int(os.getenv("LOADGEN_CONCURRENCY", "50"))

# 👉 IMPORTANT: put ONLY routes that you know work from Postman
# Start with just ONE known-good route if you're not sure.
ROUTES = [
    {
        "fromTerritory": "RBLTT",
        "toTerritory": "RBLUS",
        "sourceCurrency": "USD",
        "targetCurrency": "USD",
    },
    # Add more valid routes if you have them configured:
    # {
    #     "fromTerritory": "RBLTT",
    #     "toTerritory": "RBLBB",
    #     "sourceCurrency": "USD",
    #     "targetCurrency": "USD",
    # },
]

# Optional: percentage of intentionally invalid routes to trigger failures
FAILURE_PERCENT = float(os.getenv("LOADGEN_FAILURE_PERCENT", "0"))  # e.g. "0.15" = 15%

INVALID_ROUTES = [
    # Example invalid corridor to trigger RoutingException:
    {
        "fromTerritory": "RBLTT",
        "toTerritory": "RBLSX",
        "sourceCurrency": "TTD",
        "targetCurrency": "USD",
    }
]


# === HELPERS ==================================================================


def pick_route() -> dict:
    """Pick a valid route most of the time; sometimes an invalid one (for demo)."""
    if INVALID_ROUTES and FAILURE_PERCENT > 0 and random.random() < FAILURE_PERCENT:
        return random.choice(INVALID_ROUTES)
    return random.choice(ROUTES)


def random_amount() -> float:
    """Random transfer amount between 100 and 100000."""
    return round(random.uniform(100, 100000), 2)


def make_idempotency_key(i: int) -> str:
    """Idempotency key that is unique per request."""
    return f"lg-{int(time.time())}-{i}-{uuid.uuid4()}"


def send_transfer_once(payload):
    url = f"{BASE_URL}/transfers"
    started = time.time()
    resp = requests.post(url, json=payload, timeout=30)
    latency_ms = (time.time() - started) * 1000

    try:
        data = resp.json()
    except ValueError:
        data = {"raw": resp.text}

    return resp.status_code, latency_ms, data


def send_transfer_with_retry(payload, max_retries=1):
    """Send a transfer, retrying once on 5xx with same idempotencyKey."""
    attempt = 1
    status, latency, data = send_transfer_once(payload)

    if 200 <= status < 300:
        return status, latency, data, attempt

    # Retry only on 5xx and only once
    if attempt <= max_retries and 500 <= status < 600:
        print(
            f"[loadgen] 5xx ({status}) for {payload['clientReference']} "
            "– retrying once with same idempotencyKey…"
        )
        attempt += 1
        status, latency, data = send_transfer_once(payload)

    return status, latency, data, attempt


def create_transfer(i: int):
    """Fire a single transfer and return (status_code, latency_ms)."""
    route = pick_route()
    payload = {
        "clientReference": f"LOADGEN-{str(i).zfill(6)}",
        "idempotencyKey": make_idempotency_key(i),
        "fromTerritory": route["fromTerritory"],
        "toTerritory": route["toTerritory"],
        "sourceCurrency": route["sourceCurrency"],
        "targetCurrency": route["targetCurrency"],
        "sourceAmount": random_amount(),
    }

    try:
        status, latency, data, attempts = send_transfer_with_retry(payload)

        if 200 <= status < 300:
            transfer_id = data.get("transferId") or data.get("id")
            print(
                f"#{i} OK {status} in {latency:.1f}ms "
                f"attempts={attempts} transferId={transfer_id}"
            )
        else:
            print(
                f"#{i} FAIL {status} after {attempts} attempts in {latency:.1f}ms: "
                f"{data.get('error') or data.get('message') or data.get('raw')}"
            )

        return status, latency

    except Exception as e:
        print(f"#{i} ERROR {e}")
        return 0, 0.0


def main():
    print(
        f"Starting load: {TOTAL_TRANSFERS} transfers, "
        f"concurrency={CONCURRENCY}, base={BASE_URL}"
    )
    print(f"Routes configured: {len(ROUTES)} valid, {len(INVALID_ROUTES)} invalid")
    if FAILURE_PERCENT > 0 and INVALID_ROUTES:
        print(f"~{int(FAILURE_PERCENT * 100)}% will be intentional invalid routes")

    latencies = []
    success = 0
    failures = 0

    with ThreadPoolExecutor(max_workers=CONCURRENCY) as executor:
        futures = {
            executor.submit(create_transfer, i): i
            for i in range(1, TOTAL_TRANSFERS + 1)
        }

        completed = 0
        for future in as_completed(futures):
            status, latency = future.result()
            if latency:
                latencies.append(latency)

            if 200 <= status < 300:
                success += 1
            elif status != 0:
                failures += 1

            completed += 1
            if completed % 500 == 0 or completed == TOTAL_TRANSFERS:
                print(
                    f"Progress: {completed}/{TOTAL_TRANSFERS} "
                    f"(success={success}, failures={failures})"
                )

    avg = sum(latencies) / len(latencies) if latencies else 0.0
    print(
        f"DONE. success={success}, failures={failures}, "
        f"avgLatency={avg:.1f}ms"
    )


if __name__ == "__main__":
    main()