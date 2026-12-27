class Matrix:
    def __init__(self, rows, columns, fill_value=0):
        self.rows = rows
        self.columns = columns
        self.data = [[fill_value for _ in range(columns)] for _ in range(rows)]

    def get(self, row, column):
        return self.data[row][column]

    def set(self, row, column, value):
        self.data[row][column] = value

    def add(self, other):
        if self.rows != other.rows or self.columns != other.columns:
            raise ValueError("Matrices must have the same size to add")
        result = Matrix(self.rows, self.columns)
        for i in range(self.rows):
            for j in range(self.columns):
                result.data[i][j] = self.data[i][j] + other.data[i][j]
        return result

    def multiply(self, other):
        if self.columns != other.rows:
            raise ValueError("Columns of first must equal rows of second")
        result = Matrix(self.rows, other.columns)
        for i in range(self.rows):
            for j in range(other.columns):
                total = 0
                for k in range(self.columns):
                    total += self.data[i][k] * other.data[k][j]
                result.data[i][j] = total
        return result

    def transpose(self):
        result = Matrix(self.columns, self.rows)
        for i in range(self.rows):
            for j in range(self.columns):
                result.data[j][i] = self.data[i][j]
        return result

    def display(self):
        for row in self.data:
            print(row)

a = Matrix(2, 3)
b = Matrix(2, 3, 1)
c = Matrix(3, 2)
values = 1
for i in range(2):
    for j in range(3):
        a.set(i, j, values)
        c.set(j, i, values)
        values += 1

print("Matrix A:")
a.display()
print("Matrix B:")
b.display()
print("A + B:")
a.add(b).display()
print("Matrix C:")
c.display()
print("A x C:")
a.multiply(c).display()
print("Transpose of A:")
a.transpose().display()
print("A.get(1, 2) =", a.get(1, 2))
try:
    a.add(c)
except ValueError as error:
    print("Error:", error)
