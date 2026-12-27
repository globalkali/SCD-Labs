"""Lab 4 solutions after refactoring with flake8 and mypy feedback."""
from functools import reduce
from typing import Any, Callable, List


def process_list(func: Callable[[Any], Any], data: List[Any]) -> List[Any]:
    """Apply func to every element of data and return the new list."""
    return [func(item) for item in data]


def square(x: float) -> float:
    return x * x


def cube(x: float) -> float:
    return x * x * x


def double(x: float) -> float:
    return x * 2


def triple(x: float) -> float:
    return x * 3


def half(x: float) -> float:
    return x / 2


def negative(x: float) -> float:
    return -x


def plus_ten(x: float) -> float:
    return x + 10


def remainder(x: float) -> float:
    return x % 2


def task1() -> None:
    numbers = [1, 2, 3, 4, 5]
    print("Original:", numbers)
    print("Squared :", process_list(square, numbers))
    print("Cubed :", process_list(cube, numbers))
    print("Doubled :", process_list(double, numbers))
    print("Tripled :", process_list(triple, numbers))
    print("Halved :", process_list(half, numbers))
    print("Negative:", process_list(negative, numbers))
    print("Plus 10 :", process_list(plus_ten, numbers))
    print("Remainder:", process_list(remainder, numbers))


def task2() -> None:
    marks = [85, 45, 67, 32, 90, 58, 41, 76, 49, 63]
    print("Original marks :", marks)
    curved = list(map(lambda m: m + 5, marks))
    print("Curved marks :", curved)
    passing = list(filter(lambda m: m >= 50, curved))
    print("Passing marks :", passing)
    total = reduce(lambda a, b: a + b, passing)
    average = total / len(passing)
    print("Average mark :", average)


def flatten_list(nested: List[Any]) -> List[Any]:
    """Return a single flat list from a nested list (recursion)."""
    flat: List[Any] = []
    for item in nested:
        if isinstance(item, list):
            flat = flat + flatten_list(item)
        else:
            flat = flat + [item]
    return flat


def task3() -> None:
    data = [1, [2, [3, 4], 5]]
    print("Nested:", data)
    print("Flat :", flatten_list(data))


if __name__ == "__main__":
    task1()
    task2()
    task3()
