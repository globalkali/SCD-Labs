import json
import os

CHECKPOINT_FILE = "checkpoint.json"


def new_state():
    # empty state: nothing processed yet
    return {"next_index": 0, "processed": 0, "passed": 0,
            "failed": 0, "percentage_sum": 0.0, "results": []}


def save_checkpoint(state):
    # write the last good state to a file
    with open(CHECKPOINT_FILE, "w") as file:
        json.dump(state, file)


def restore_checkpoint():
    # load the last saved state, so processing continues after the last completed record
    if not os.path.exists(CHECKPOINT_FILE):
        return new_state()
    with open(CHECKPOINT_FILE) as file:
        state = json.load(file)
    print(f"[RECOVERY] Checkpoint restored. Resuming from record {state['next_index'] + 1}")
    return state
