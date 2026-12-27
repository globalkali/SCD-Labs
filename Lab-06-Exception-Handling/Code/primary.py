import random

TOTAL_MARKS = 500
PASS_PERCENTAGE = 50
FAILURE_CHANCE = 0.1


class ProcessingError(Exception):
    pass


def process_students(students, state, save_checkpoint):
    # continue from the record saved in state
    while state["next_index"] < len(students):
        student_id, marks = students[state["next_index"]]
        state["processed"] += 1  # counter changes first

        # simulate a random failure in the middle of the update
        if random.random() < FAILURE_CHANCE:
            raise ProcessingError(f"Simulated failure while processing {student_id}")

        percentage = marks / TOTAL_MARKS * 100
        if percentage >= PASS_PERCENTAGE:
            status = "Pass"
            state["passed"] += 1
        else:
            status = "Fail"
            state["failed"] += 1

        state["percentage_sum"] += percentage
        state["results"].append([student_id, marks, round(percentage, 1), status])
        state["next_index"] += 1
        save_checkpoint(state)  # record is complete, save it
        print(f"Processed {student_id}: {marks}/{TOTAL_MARKS} = {percentage:.1f}% {status}")
