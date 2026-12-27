from multiprocessing import Process
import time


def print_numbers():
    for number in range(1, 11):
        print("Process 1: " + str(number) + "\n", end="")
        time.sleep(0.05)


def print_letters():
    for letter in "ABCDEFGHIJKLMNOPQRSTUVWXYZ":
        print("Process 2: " + letter + "\n", end="")
        time.sleep(0.05)


if __name__ == "__main__":
    p1 = Process(target=print_numbers)
    p2 = Process(target=print_letters)

    p1.start()
    p2.start()  # two separate processes, each with its own memory

    p1.join()
    p2.join()
