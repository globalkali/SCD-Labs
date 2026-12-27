import random
import primary
import recovery

STUDENTS = [
    ("23FA-001-SE", 412), ("23FA-002-SE", 385), ("23FA-003-SE", 298),
    ("23FA-004-SE", 455), ("23FA-005-SE", 210), ("23FA-006-SE", 367),
    ("23FA-007-SE", 490), ("23FA-008-SE", 245), ("23FA-009-SE", 330),
    ("23FA-010-SE", 275), ("23FA-011-SE", 401), ("23FA-012-SE", 189),
    ("23FA-013-SE", 350), ("23FA-014-SE", 429), ("23FA-015-SE", 260),
    ("23FA-016-SE", 315), ("23FA-017-SE", 475), ("23FA-018-SE", 232),
    ("23FA-019-SE", 388), ("23FA-020-SE", 342),
]

random.seed(7)
state = recovery.new_state()
recovery.save_checkpoint(state)
failures = 0

while state["next_index"] < len(STUDENTS):
    try:
        primary.process_students(STUDENTS, state, recovery.save_checkpoint)
    except Exception as error:
        # main controller detects the failure and hands over to recovery
        failures += 1
        print(f"[FAILURE {failures}] {error}")
        state = recovery.restore_checkpoint()

print("\n===== FINAL RESULTS =====")
print("Total students processed:", state["processed"])
print("Passed students         :", state["passed"])
print("Failed students         :", state["failed"])
print("Class average           : {:.2f}%".format(state["percentage_sum"] / state["processed"]))
print("Failures recovered      :", failures)
