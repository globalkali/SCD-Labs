import threading
import time


def print_message(text):
    for _ in range(5):
        print(text + "\n", end="")  # one single write so lines do not mix
        time.sleep(0.1)  # short pause so the two threads take turns


# two threads, each runs the same function with its own message
thread_a = threading.Thread(target=print_message, args=("Hello from A",))
thread_b = threading.Thread(target=print_message, args=("Hello from B",))

thread_a.start()
thread_b.start()  # both threads now run at the same time

thread_a.join()
thread_b.join()  # wait until both are finished
