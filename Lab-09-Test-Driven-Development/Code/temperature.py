def to_celsius(fahrenheit):
    if type(fahrenheit) not in (int, float):
        raise TypeError("temperature must be a number")
    return (fahrenheit - 32) * 5 / 9


def to_fahrenheit(celsius):
    if type(celsius) not in (int, float):
        raise TypeError("temperature must be a number")
    return celsius * 9 / 5 + 32
