"""
CSE-301 Software Construction and Development - Lab 03, Task 1
Imperative / procedural text parsing: a character-level state machine that
converts markdown-style '#' and '##' headers to ASCII-art formatting.

Design notes (the "states" the while-loop moves through):
    - NORMAL: just copied the current character through unchanged.
    - LINE_START: i == 0, or the character before i is '\n'. This is the
      only position a header is allowed to start at.
    - COUNTING_HASHES: at a line start, count how many '#' characters run
      together before anything else.
    - CHECKING_SPACE: a header also needs exactly one space right after the
      '#' run; without it, what looked like a header is just normal text.
    - EXTRACTING_HEADER_TEXT: scan from just after that space up to the next
      '\n' (or the end of the string) to pull out the header's text.
    - EMITTING: for one '#', emit the text upper-cased, a newline, then a
      '=' underline of the same length; for two '#', emit the text as-is,
      a newline, then a '-' underline of the same length.
    - '###' or more: deliberately falls through to NORMAL, so it is copied
      through byte-for-byte, exactly as the spec requires.

No regex, no .split(), no .startswith() are used anywhere below - only a
while loop, plain comparisons, and indexing/slicing.
"""


def parse_markdown_headers(text):
    """
    Convert markdown headers to ASCII formatting using character-level parsing.

    Specifications:
    Input: "# Header 1\\nSome text\\n## Header 2\\nMore text\\n### Ignored Header"
    Output: "HEADER 1\\n========\\nSome text\\nHeader 2\\n--------\\nMore text\\n### Ignored Header"

    Rules:
    - # Header  -> HEADER (uppercase) followed by ======== (same length as header text)
    - ## Header -> Header (normal case) followed by -------- (same length)
    - ###+ Headers -> no formatting (left exactly as-is)
    - Headers can appear anywhere in the text, not only as its very first line -
      any position right after a '\\n' counts as a line start.

    Constraints:
    - No regex, no .split(), no .startswith()
    - Only loops, conditionals, and basic string indexing/slicing
    """
    result = []
    i = 0
    text_length = len(text)

    while i < text_length:
        # A header may only start at the beginning of the text or right
        # after a newline - never in the middle of a line.
        at_line_start = (i == 0) or (text[i - 1] == '\n')

        if at_line_start and text[i] == '#':
            # --- COUNTING_HASHES: count the run of consecutive '#' chars ---
            hash_count = 0
            j = i
            while j < text_length and text[j] == '#':
                hash_count += 1
                j += 1

            # --- CHECKING_SPACE: a real header needs exactly one space
            #     immediately after the '#' run ---
            has_space_after_hashes = (j < text_length) and (text[j] == ' ')

            if has_space_after_hashes and (hash_count == 1 or hash_count == 2):
                # --- EXTRACTING_HEADER_TEXT: everything from just past
                #     that space up to the next '\n' (or end of text) ---
                header_start = j + 1
                k = header_start
                while k < text_length and text[k] != '\n':
                    k += 1
                header_text = text[header_start:k]

                # --- EMITTING: build the ASCII-formatted replacement ---
                if hash_count == 1:
                    result.append(header_text.upper())
                    result.append('\n')
                    result.append('=' * len(header_text))
                else:  # hash_count == 2
                    result.append(header_text)
                    result.append('\n')
                    result.append('-' * len(header_text))

                # Resume scanning at the newline that ended the header line
                # (or at text_length if there wasn't one) - it is copied
                # through normally on the next loop iteration.
                i = k
                continue
            # else: '#'-run with no following space, or 3+ '#'s -> falls
            # through and is copied one character at a time below, exactly
            # as it appeared in the input.

        # --- NORMAL: copy the current character through unchanged ---
        result.append(text[i])
        i += 1

    return ''.join(result)


if __name__ == "__main__":
    # Test cases from the lab boilerplate
    test1 = "# Main Title\nContent here\n## Subsection"
    test2 = "Text before\n# Header in middle\nText after"
    test3 = "### This should remain unchanged"
    test4 = "#### Also unchanged\n# But this gets formatted"

    # Worked example straight from the lab's docstring, used as a regression check
    worked_example_input = (
        "# Header 1\nSome text\n## Header 2\nMore text\n### Ignored Header"
    )
    worked_example_expected = (
        "HEADER 1\n========\nSome text\nHeader 2\n--------\nMore text\n### Ignored Header"
    )

    for name, text in [
        ("test1", test1),
        ("test2", test2),
        ("test3", test3),
        ("test4", test4),
        ("worked_example", worked_example_input),
    ]:
        output = parse_markdown_headers(text)
        print(f"--- {name} ---")
        print("INPUT:")
        print(text)
        print("OUTPUT:")
        print(output)
        print()

    assert parse_markdown_headers(worked_example_input) == worked_example_expected, (
        "Output does not match the worked example in the lab spec"
    )
    assert parse_markdown_headers(test3) == test3, "'###' text must be left unchanged"
    print("All checks passed.")
