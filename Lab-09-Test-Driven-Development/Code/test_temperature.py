import unittest
from temperature import to_celsius, to_fahrenheit


class TestTemperature(unittest.TestCase):
    def test_freezing_point(self):
        self.assertEqual(to_celsius(32), 0)
        self.assertEqual(to_fahrenheit(0), 32)

    def test_boiling_point(self):
        self.assertEqual(to_celsius(212), 100)
        self.assertEqual(to_fahrenheit(100), 212)

    def test_body_temperature(self):
        self.assertAlmostEqual(to_celsius(98.6), 37)
        self.assertAlmostEqual(to_fahrenheit(37), 98.6)

    def test_negative_values(self):
        self.assertEqual(to_celsius(-40), -40)
        self.assertEqual(to_fahrenheit(-40), -40)

    def test_absolute_zero(self):
        self.assertAlmostEqual(to_celsius(-459.67), -273.15)
        self.assertAlmostEqual(to_fahrenheit(-273.15), -459.67)

    def test_float_input(self):
        self.assertAlmostEqual(to_celsius(50.5), 10.2777777, places=5)

    def test_invalid_input(self):
        with self.assertRaises(TypeError):
            to_celsius("hot")
        with self.assertRaises(TypeError):
            to_fahrenheit(None)


if __name__ == "__main__":
    unittest.main()
