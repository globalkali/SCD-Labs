import parser_before
import parser_after

tests = {
    "test1": "# Main Title\nContent here\n## Subsection",
    "test2": "Text before\n# Header in middle\nText after",
    "test3": "### This should remain unchanged",
    "test4": "#### Also unchanged\n# But this gets formatted",
}
for name, text in tests.items():
    old = parser_before.parse_markdown_headers(text)
    new = parser_after.parse_markdown_headers(text)
    same = old == new
    print(name, "same output:", same)
print()
print(parser_after.parse_markdown_headers(tests["test1"]))
