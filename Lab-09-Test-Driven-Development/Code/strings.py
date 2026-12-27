def check_text(s):
    if type(s) != str:
        raise TypeError("input must be a string")


def reverse_string(s):
    check_text(s)
    return s[::-1]


def is_palindrome(s):
    check_text(s)
    cleaned = ""
    for character in s.lower():
        if character != " ":
            cleaned += character
    return cleaned == cleaned[::-1]


def count_vowels(s):
    check_text(s)
    count = 0
    for character in s.lower():
        if character in "aeiou":
            count += 1
    return count
