"""Markdown header parser, refactored (Extract Method, Rename Variable)."""
from typing import List

NEWLINE = "\n"


def is_line_start(text: str, index: int) -> bool:
    """A line starts at index 0 or right after a newline."""
    return index == 0 or text[index - 1] == NEWLINE


def count_hashes(text: str, start: int) -> int:
    """Count how many '#' characters begin at position start."""
    count = 0
    while start + count < len(text) and text[start + count] == "#":
        count += 1
    return count


def find_line_end(text: str, start: int) -> int:
    """Return the index of the newline that ends the line (or len(text))."""
    end = start
    while end < len(text) and text[end] != NEWLINE:
        end += 1
    return end


def format_header(title: str, level: int) -> str:
    """Level 1 -> UPPERCASE with '=' underline, level 2 -> '-' underline."""
    if level == 1:
        return title.upper() + NEWLINE + "=" * len(title)
    return title + NEWLINE + "-" * len(title)


def parse_markdown_headers(text: str) -> str:
    output: List[str] = []
    position = 0
    while position < len(text):
        if is_line_start(text, position) and text[position] == "#":
            level = count_hashes(text, position)
            title_start = position + level + 1
            has_space = text[position + level:title_start] == " "
            if has_space and level in (1, 2):
                line_end = find_line_end(text, title_start)
                output.append(format_header(text[title_start:line_end], level))
                position = line_end
                continue
        output.append(text[position])
        position += 1
    return "".join(output)
