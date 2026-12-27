import unittest
from bank import BankAccount


class TestBankAccount(unittest.TestCase):
    def setUp(self):
        self.account = BankAccount()

    def test_initial_balance_is_zero(self):
        self.assertEqual(self.account.get_balance(), 0)

    def test_deposit(self):
        self.account.deposit(500)
        self.assertEqual(self.account.get_balance(), 500)

    def test_multiple_deposits(self):
        self.account.deposit(100)
        self.account.deposit(250)
        self.assertEqual(self.account.get_balance(), 350)

    def test_deposit_zero_is_invalid(self):
        with self.assertRaises(ValueError):
            self.account.deposit(0)
        self.assertEqual(self.account.get_balance(), 0)

    def test_deposit_negative_is_invalid(self):
        self.account.deposit(100)
        with self.assertRaises(ValueError):
            self.account.deposit(-50)
        self.assertEqual(self.account.get_balance(), 100)

    def test_withdraw(self):
        self.account.deposit(500)
        self.account.withdraw(200)
        self.assertEqual(self.account.get_balance(), 300)

    def test_withdraw_full_balance(self):
        self.account.deposit(500)
        self.account.withdraw(500)
        self.assertEqual(self.account.get_balance(), 0)

    def test_withdraw_more_than_balance(self):
        self.account.deposit(100)
        with self.assertRaises(ValueError):
            self.account.withdraw(150)
        self.assertEqual(self.account.get_balance(), 100)

    def test_withdraw_zero_or_negative_is_invalid(self):
        self.account.deposit(100)
        with self.assertRaises(ValueError):
            self.account.withdraw(0)
        with self.assertRaises(ValueError):
            self.account.withdraw(-20)
        self.assertEqual(self.account.get_balance(), 100)

    def test_withdraw_from_empty_account(self):
        with self.assertRaises(ValueError):
            self.account.withdraw(10)
        self.assertEqual(self.account.get_balance(), 0)


if __name__ == "__main__":
    unittest.main()
