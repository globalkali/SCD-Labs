import threading
import time


def print_every(name, seconds, times):
    for _ in range(times):
        print(name + " prints after " + str(seconds) + " seconds\n", end="")
        time.sleep(seconds)  # the thread sleeps, the other thread keeps running


thread_a = threading.Thread(target=print_every, args=("A", 0.1, 9))
thread_b = threading.Thread(target=print_every, args=("B", 0.3, 3))

thread_a.start()
thread_b.start()

thread_a.join()
thread_b.join()

# Explanation:
# Both threads run together, but each one sleeps between its prints.
# A sleeps only 0.1 seconds, so it wakes up 3 times while B is still
# sleeping for 0.3 seconds. In the same time A prints 3 times and B prints
# once, so A prints more often. While one thread sleeps it does not stop
# the other thread.
