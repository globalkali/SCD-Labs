class SparseMatrix:
    def __init__(self, rows, columns):
        self.rows = rows
        self.columns = columns
        self.row_list = []
        self.col_list = []
        self.value_list = []

    def find(self, row, column):
        for index in range(len(self.value_list)):
            if self.row_list[index] == row and self.col_list[index] == column:
                return index
        return -1

    def set(self, row, column, value):
        index = self.find(row, column)
        if value == 0:
            if index != -1:
                self.row_list.pop(index)
                self.col_list.pop(index)
                self.value_list.pop(index)
        elif index != -1:
            self.value_list[index] = value
        else:
            self.row_list.append(row)
            self.col_list.append(column)
            self.value_list.append(value)

    def get(self, row, column):
        index = self.find(row, column)
        if index == -1:
            return 0
        return self.value_list[index]

    def transpose(self):
        result = SparseMatrix(self.columns, self.rows)
        for index in range(len(self.value_list)):
            result.set(self.col_list[index], self.row_list[index], self.value_list[index])
        return result

    def add(self, other):
        if self.rows != other.rows or self.columns != other.columns:
            raise ValueError("Matrices must have the same size to add")
        result = SparseMatrix(self.rows, self.columns)
        for index in range(len(self.value_list)):
            result.set(self.row_list[index], self.col_list[index], self.value_list[index])
        for index in range(len(other.value_list)):
            r = other.row_list[index]
            c = other.col_list[index]
            result.set(r, c, result.get(r, c) + other.value_list[index])
        return result

    def to_dense(self):
        dense = [[0 for _ in range(self.columns)] for _ in range(self.rows)]
        for index in range(len(self.value_list)):
            dense[self.row_list[index]][self.col_list[index]] = self.value_list[index]
        return dense

    def non_zero_count(self):
        return len(self.value_list)

    def to_csr(self):
        values = []
        columns = []
        pointers = [0]
        for row in range(self.rows):
            for column in range(self.columns):
                value = self.get(row, column)
                if value != 0:
                    values.append(value)
                    columns.append(column)
            pointers.append(len(values))
        return values, columns, pointers

m = SparseMatrix(4, 4)
m.set(0, 0, 5)
m.set(1, 2, 8)
m.set(3, 1, 3)
m.set(2, 3, 6)

print("COO row list   :", m.row_list)
print("COO column list:", m.col_list)
print("COO value list :", m.value_list)
print("Non-zero count :", m.non_zero_count())
print("get(1, 2) =", m.get(1, 2), " get(0, 3) =", m.get(0, 3))
print("Dense matrix:")
for row in m.to_dense():
    print(row)

print("CSR values  :", m.to_csr()[0])
print("CSR columns :", m.to_csr()[1])
print("CSR pointers:", m.to_csr()[2])

print("Transpose:")
for row in m.transpose().to_dense():
    print(row)

n = SparseMatrix(4, 4)
n.set(0, 0, 1)
n.set(1, 2, 2)
n.set(3, 3, 9)
print("m + n:")
for row in m.add(n).to_dense():
    print(row)
