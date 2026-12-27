import unittest
from cart import ShoppingCart


class TestShoppingCart(unittest.TestCase):
    def setUp(self):
        self.cart = ShoppingCart()

    def test_empty_cart(self):
        self.assertEqual(self.cart.get_total(), 0)
        self.assertEqual(self.cart.get_item_count(), 0)

    def test_add_item(self):
        self.cart.add_item("Pen", 10, 3)
        self.assertEqual(self.cart.get_total(), 30)
        self.assertEqual(self.cart.get_item_count(), 3)

    def test_add_multiple_items(self):
        self.cart.add_item("Pen", 10, 3)
        self.cart.add_item("Book", 50, 2)
        self.assertEqual(self.cart.get_total(), 130)
        self.assertEqual(self.cart.get_item_count(), 5)

    def test_add_same_item_updates_quantity(self):
        self.cart.add_item("Pen", 10, 3)
        self.cart.add_item("Pen", 10, 2)
        self.assertEqual(self.cart.get_item_count(), 5)
        self.assertEqual(self.cart.get_total(), 50)

    def test_invalid_price(self):
        with self.assertRaises(ValueError):
            self.cart.add_item("Pen", 0, 1)
        with self.assertRaises(ValueError):
            self.cart.add_item("Pen", -5, 1)
        self.assertEqual(self.cart.get_item_count(), 0)

    def test_invalid_quantity(self):
        with self.assertRaises(ValueError):
            self.cart.add_item("Pen", 10, 0)
        with self.assertRaises(ValueError):
            self.cart.add_item("Pen", 10, -2)
        self.assertEqual(self.cart.get_item_count(), 0)

    def test_remove_item(self):
        self.cart.add_item("Pen", 10, 3)
        self.cart.add_item("Book", 50, 1)
        self.cart.remove_item("Pen")
        self.assertEqual(self.cart.get_total(), 50)
        self.assertEqual(self.cart.get_item_count(), 1)

    def test_remove_missing_item(self):
        self.cart.add_item("Pen", 10, 3)
        with self.assertRaises(ValueError):
            self.cart.remove_item("Laptop")
        self.assertEqual(self.cart.get_item_count(), 3)

    def test_apply_discount(self):
        self.cart.add_item("Book", 100, 2)
        self.cart.apply_discount(25)
        self.assertEqual(self.cart.get_total(), 150)

    def test_discount_limits(self):
        self.cart.add_item("Book", 100, 1)
        self.cart.apply_discount(0)
        self.assertEqual(self.cart.get_total(), 100)
        self.cart.apply_discount(100)
        self.assertEqual(self.cart.get_total(), 0)

    def test_invalid_discount(self):
        self.cart.add_item("Book", 100, 1)
        with self.assertRaises(ValueError):
            self.cart.apply_discount(-5)
        with self.assertRaises(ValueError):
            self.cart.apply_discount(101)
        self.assertEqual(self.cart.get_total(), 100)


if __name__ == "__main__":
    unittest.main()
