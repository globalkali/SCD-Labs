import unittest
from strings import reverse_string, is_palindrome, count_vowels


class TestStringUtilities(unittest.TestCase):
    def test_reverse_string(self):
        self.assertEqual(reverse_string("hello"), "olleh")
        self.assertEqual(reverse_string("a"), "a")

    def test_reverse_empty_string(self):
        self.assertEqual(reverse_string(""), "")

    def test_is_palindrome_true(self):
        self.assertTrue(is_palindrome("madam"))
        self.assertTrue(is_palindrome("racecar"))

    def test_is_palindrome_false(self):
        self.assertFalse(is_palindrome("python"))

    def test_is_palindrome_ignores_case_and_spaces(self):
        self.assertTrue(is_palindrome("Never odd or even"))
        self.assertTrue(is_palindrome("Madam"))

    def test_is_palindrome_empty_string(self):
        self.assertTrue(is_palindrome(""))

    def test_count_vowels(self):
        self.assertEqual(count_vowels("hello world"), 3)
        self.assertEqual(count_vowels("AEIOU"), 5)

    def test_count_vowels_no_vowels(self):
        self.assertEqual(count_vowels("rhythm"), 0)
        self.assertEqual(count_vowels(""), 0)

    def test_invalid_input(self):
        with self.assertRaises(TypeError):
            reverse_string(123)
        with self.assertRaises(TypeError):
            is_palindrome(None)
        with self.assertRaises(TypeError):
            count_vowels(5.5)


if __name__ == "__main__":
    unittest.main()
