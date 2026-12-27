import builtins


def run(answers):
    # feed scripted answers and echo them, like a person typing
    answers = iter(answers)

    def fake_input(prompt):
        answer = next(answers)
        print(prompt + answer)
        return answer
    builtins.input = fake_input
    try:
        print("You entered:", read_integer("Enter a positive integer: "))
    except TooManyAttemptsError as error:
        print("Stopped:", error)


run(["abc", "-5", "25"])
print()
run(["hello", "7.5", "-1"])
