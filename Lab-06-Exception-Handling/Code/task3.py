import time
import requests
from requests.exceptions import Timeout, ConnectionError, HTTPError, JSONDecodeError

FALLBACK = {"status": "fallback", "data": None}


def safe_fetch(url, retries=3):
    for attempt in range(1, retries + 1):
        try:
            response = requests.get(url, timeout=2)
            response.raise_for_status()  # raises HTTPError for 4xx/5xx
            return {"status": "success", "data": response.json()}
        except Timeout:
            print(f"Attempt {attempt}/{retries}: request timed out")
        except ConnectionError:
            print(f"Attempt {attempt}/{retries}: connection error")
        except HTTPError as error:
            print(f"Attempt {attempt}/{retries}: HTTP error {error.response.status_code}")
        except JSONDecodeError:
            print(f"Attempt {attempt}/{retries}: invalid JSON received")
        if attempt < retries:
            time.sleep(1)  # wait 1 second, then retry
    return FALLBACK
