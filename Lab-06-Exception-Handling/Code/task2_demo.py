calls = [
    "safe_add(5, 3)", "safe_subtract(5, 8)", "safe_multiply(4, 2.5)",
    "safe_divide(10, 0)", "safe_divide(10, 4)", "safe_floor_divide(7, 0)",
    "safe_modulus(10, 3)", "safe_power(2, 10)", "safe_power(10, 1000)",
    "safe_power(10, -1000)", "safe_sqrt(16)", "safe_sqrt(-4)",
    "safe_log(0)", "safe_factorial(5)", "safe_factorial(-3)",
    "safe_average([4, 8, 6])", "safe_average([])", "safe_absolute(-9)",
    "safe_add(5, 'a')", "safe_multiply(1e200, 1e200)",
    "safe_multiply(1e-200, 1e-200)",
]
for call in calls:
    print(call, "->", eval(call))
