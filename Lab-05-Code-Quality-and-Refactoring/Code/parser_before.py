def parse_markdown_headers(text):
    result = []
    i = 0
    text_length = len(text)
    while i < text_length:
        at_line_start = (i == 0) or (text[i - 1] == '\n')
        if at_line_start and text[i] == '#':
            hash_count = 0
            j = i
            while j < text_length and text[j] == '#':
                hash_count += 1
                j += 1
            has_space_after_hashes = (j < text_length) and (text[j] == ' ')
            if has_space_after_hashes and (hash_count == 1 or hash_count == 2):
                header_start = j + 1
                k = header_start
                while k < text_length and text[k] != '\n':
                    k += 1
                header_text = text[header_start:k]
                if hash_count == 1:
                    result.append(header_text.upper())
                    result.append('\n')
                    result.append('=' * len(header_text))
                else:
                    result.append(header_text)
                    result.append('\n')
                    result.append('-' * len(header_text))
                i = k
                continue
        result.append(text[i])
        i += 1
    return ''.join(result)
