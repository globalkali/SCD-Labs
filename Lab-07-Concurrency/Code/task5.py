import threading
import multiprocessing
import time


def count():
    total = 0
    for number in range(1, 5000001):  # loop from 1 to 5 million, nothing is printed
        total += number


if __name__ == "__main__":
    # run the function in 2 threads
    start = time.time()
    t1 = threading.Thread(target=count)
    t2 = threading.Thread(target=count)
    t1.start()
    t2.start()
    t1.join()
    t2.join()
    thread_time = time.time() - start
    print("2 threads   :", round(thread_time, 2), "seconds")

    # run the function in 2 processes
    start = time.time()
    p1 = multiprocessing.Process(target=count)
    p2 = multiprocessing.Process(target=count)
    p1.start()
    p2.start()
    p1.join()
    p2.join()
    process_time = time.time() - start
    print("2 processes :", round(process_time, 2), "seconds")

# Explanation:
# The processes finished faster than the threads. Python has a GIL, so only
# one thread can run Python code at a time and the 2 threads actually take
# turns (about the same time as running the loop twice one after the other).
# Each process has its own interpreter and its own GIL, so the 2 processes
# run on 2 CPU cores at the same time and finish in about half the time.
# (Starting a process costs a little extra time, which is small here.)
