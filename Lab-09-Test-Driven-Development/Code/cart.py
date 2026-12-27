class ShoppingCart:
    def __init__(self):
        self.items = {}
        self.discount = 0

    def add_item(self, name, price, quantity):
        if price <= 0:
            raise ValueError("Price must be positive")
        if quantity <= 0:
            raise ValueError("Quantity must be greater than zero")
        if name in self.items:
            self.items[name][1] += quantity
        else:
            self.items[name] = [price, quantity]

    def remove_item(self, name):
        if name not in self.items:
            raise ValueError("Item not found in cart")
        del self.items[name]

    def get_total(self):
        total = 0
        for price, quantity in self.items.values():
            total += price * quantity
        return total - total * self.discount / 100

    def get_item_count(self):
        count = 0
        for price, quantity in self.items.values():
            count += quantity
        return count

    def apply_discount(self, percentage):
        if percentage < 0 or percentage > 100:
            raise ValueError("Discount must be between 0 and 100")
        self.discount = percentage
