from functools import reduce


def process_list(func, data):
    # func is a function passed in as an argument (higher-order function)
    result = []
    for item in data:
        # apply func to every element and store the answer
        result.append(func(item))
    return result

numbers = [1, 2, 3, 4, 5]
# small functions written with lambda, passed into process_list
# (each one is a one-line function)
square = lambda x: x * x
cube = lambda x: x * x * x
double = lambda x: x * 2
triple = lambda x: x * 3
half = lambda x: x / 2
negative = lambda x: -x
plus_ten = lambda x: x + 10
remainder = lambda x: x % 2

print("Original:", numbers)
print("Squared :", process_list(square, numbers))
print("Cubed :", process_list(cube, numbers))
print("Doubled :", process_list(double, numbers))
print("Tripled :", process_list(triple, numbers))
print("Halved :", process_list(half, numbers))
print("Negative:", process_list(negative, numbers))
print("Plus 10 :", process_list(plus_ten, numbers))
print("Remainder:", process_list(remainder, numbers))


# ---------------- Task 2 ----------------
# list of 10 student marks
marks = [85, 45, 67, 32, 90, 58, 41, 76, 49, 63]
print("Original marks :", marks)
# map() applies the curve (+5) to every mark
curved = list(map(lambda m: m + 5, marks))
print("Curved marks :", curved)
# filter() keeps only the marks that are 50 or more
passing = list(filter(lambda m: m >= 50, curved))
print("Passing marks :", passing)
# reduce() adds all marks into one total, then divide by how many marks
total = reduce(lambda a, b: a + b, passing)
average = total / len(passing)
print("Average mark :", average)

# ---------------- Task 3 ----------------
# recursive function that flattens a nested list

def flatten_list(nested):
    flat = []
    for item in nested:
        if isinstance(item, list):
            # item is a list itself -> call the function again (recursion)
            flat = flat + flatten_list(item)
        else:
            # item is a normal number -> add it to the flat list
            flat = flat + [item]
    return flat

data = [1, [2, [3, 4], 5]]
print("Nested:", data)
print("Flat :", flatten_list(data))
