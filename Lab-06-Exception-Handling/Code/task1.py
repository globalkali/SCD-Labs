class TooManyAttemptsError(Exception):
    pass


class NegativeNumberError(Exception):
    pass


def read_integer(prompt, attempts=3):
    # retry mechanism: the user gets 3 tries
    for attempt in range(1, attempts + 1):
        try:
            value = int(input(prompt))  # text and decimals fail here
            if value < 0:
                raise NegativeNumberError("Negative numbers are not allowed.")
            return value
        except ValueError:
            print(f"Error: enter a whole number, not text. ({attempt}/{attempts})")
        except NegativeNumberError as error:
            print(f"Error: {error} ({attempt}/{attempts})")
    raise TooManyAttemptsError("Too many invalid attempts.")
