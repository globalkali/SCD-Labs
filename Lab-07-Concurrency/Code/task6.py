import threading
import multiprocessing


def increment_thread():
    global counter
    for _ in range(100000):
        counter += 1


def increment_process(shared_counter):
    for _ in range(100000):
        with shared_counter.get_lock():  # lock so two processes do not clash
            shared_counter.value += 1


if __name__ == "__main__":
    # 1. MULTITHREADING (threads share the global variable)
    counter = 0
    t1 = threading.Thread(target=increment_thread)
    t2 = threading.Thread(target=increment_thread)
    t1.start()
    t2.start()
    t1.join()
    t2.join()
    print("Thread counter:", counter)

    # 2. MULTIPROCESSING (shared counter created with multiprocessing.Value)
    shared_counter = multiprocessing.Value("i", 0)
    p1 = multiprocessing.Process(target=increment_process, args=(shared_counter,))
    p2 = multiprocessing.Process(target=increment_process, args=(shared_counter,))
    p1.start()
    p2.start()
    p1.join()
    p2.join()
    print("Process counter:", shared_counter.value)

# Explanation:
# Every process has its own memory, so a normal global variable is copied and
# each process changes only its own copy (the final value would stay 0).
# multiprocessing.Value keeps the number in shared memory that all processes
# can use, and its lock makes sure only one process updates it at a time.
