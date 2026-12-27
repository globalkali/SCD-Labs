import threading

# create a small file for the Reader thread to read
with open("input.txt", "w") as file:
    file.write("first line\nsecond line\nthird line\n")


def reader():
    name = threading.current_thread().name
    with open("input.txt") as file:
        line_number = 1
        for line in file:
            print(name + " - line " + str(line_number) + " - read: " + line.strip() + "\n", end="")
            line_number += 1


def writer():
    name = threading.current_thread().name
    with open("output.txt", "w") as file:
        for line_number in range(1, 4):
            file.write("written line " + str(line_number) + "\n")
            print(name + " - line " + str(line_number) + " - written\n", end="")


def logger():
    name = threading.current_thread().name
    for line_number in range(1, 4):
        print(name + " - line " + str(line_number) + " - logging a message\n", end="")


# each thread is given a name when it is created
t1 = threading.Thread(target=reader, name="Reader")
t2 = threading.Thread(target=writer, name="Writer")
t3 = threading.Thread(target=logger, name="Logger")

t1.start()
t2.start()
t3.start()

t1.join()
t2.join()
t3.join()
