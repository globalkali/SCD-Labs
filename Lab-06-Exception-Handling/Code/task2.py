import math


def check_numbers(*values):
    # only int and float are allowed
    for value in values:
        if type(value) not in (int, float):
            raise TypeError("numbers only")


def check_result(result, underflow_possible=False):
    # overflow: the result is too big for a float
    if math.isinf(result):
        raise OverflowError("overflow")
    # underflow: a non-zero calculation became 0.0
    if underflow_possible and result == 0.0:
        raise ArithmeticError("underflow")
    return result


def safe_add(a, b):
    try:
        check_numbers(a, b)
        return check_result(a + b)
    except TypeError:
        return "Error: Invalid type, numbers only"
    except OverflowError:
        return "Error: Result is too large (overflow)"


def safe_subtract(a, b):
    try:
        check_numbers(a, b)
        return check_result(a - b)
    except TypeError:
        return "Error: Invalid type, numbers only"
    except OverflowError:
        return "Error: Result is too large (overflow)"


def safe_multiply(a, b):
    try:
        check_numbers(a, b)
        result = a * b
        check_result(result, underflow_possible=(a != 0 and b != 0))
        return result
    except TypeError:
        return "Error: Invalid type, numbers only"
    except OverflowError:
        return "Error: Result is too large (overflow)"
    except ArithmeticError:
        return "Error: Result is too small (underflow)"


def safe_divide(a, b):
    try:
        check_numbers(a, b)
        result = a / b
        check_result(result, underflow_possible=(a != 0))
        return result
    except TypeError:
        return "Error: Invalid type, numbers only"
    except ZeroDivisionError:
        return "Error: Cannot divide by zero"
    except OverflowError:
        return "Error: Result is too large (overflow)"
    except ArithmeticError:
        return "Error: Result is too small (underflow)"


def safe_floor_divide(a, b):
    try:
        check_numbers(a, b)
        return a // b
    except TypeError:
        return "Error: Invalid type, numbers only"
    except ZeroDivisionError:
        return "Error: Cannot divide by zero"


def safe_modulus(a, b):
    try:
        check_numbers(a, b)
        return a % b
    except TypeError:
        return "Error: Invalid type, numbers only"
    except ZeroDivisionError:
        return "Error: Cannot take modulus by zero"


def safe_power(a, b):
    try:
        check_numbers(a, b)
        result = math.pow(a, b)
        check_result(result, underflow_possible=(a != 0))
        return result
    except TypeError:
        return "Error: Invalid type, numbers only"
    except OverflowError:
        return "Error: Result is too large (overflow)"
    except ArithmeticError:
        return "Error: Result is too small (underflow)"
    except ValueError:
        return "Error: Invalid power operation"
    except ZeroDivisionError:
        return "Error: Zero cannot be raised to a negative power"


def safe_sqrt(a):
    try:
        check_numbers(a)
        if a < 0:
            return "Error: Cannot take square root of negative number"
        return math.sqrt(a)
    except TypeError:
        return "Error: Invalid type, numbers only"


def safe_log(a):
    try:
        check_numbers(a)
        if a <= 0:
            return "Error: Cannot take logarithm of zero or negative number"
        return math.log(a)
    except TypeError:
        return "Error: Invalid type, numbers only"


def safe_factorial(n):
    try:
        if type(n) != int:
            raise TypeError("integers only")
        if n < 0:
            return "Error: Cannot take factorial of negative number"
        if n > 5000:
            return "Error: Result is too large (overflow)"
        return math.factorial(n)
    except TypeError:
        return "Error: Factorial needs a whole number"


def safe_average(numbers):
    try:
        total = 0
        for number in numbers:
            check_numbers(number)
            total = total + number
        return total / len(numbers)
    except TypeError:
        return "Error: Invalid type, numbers only"
    except ZeroDivisionError:
        return "Error: Cannot average an empty list"


def safe_absolute(a):
    try:
        check_numbers(a)
        return abs(a)
    except TypeError:
        return "Error: Invalid type, numbers only"
