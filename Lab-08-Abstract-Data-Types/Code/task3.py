class TextEditor:
    def __init__(self):
        self.text = ""
        self.undo_stack = []
        self.redo_stack = []

    def write(self, text):
        self.text = self.text + text
        self.undo_stack.append(("write", text))
        self.redo_stack.clear()

    def delete(self, n_chars):
        removed = self.text[len(self.text) - n_chars:]
        self.text = self.text[:len(self.text) - len(removed)]
        self.undo_stack.append(("delete", removed))
        self.redo_stack.clear()

    def undo(self):
        if len(self.undo_stack) == 0:
            print("Nothing to undo")
            return
        action, text = self.undo_stack.pop()
        if action == "write":
            self.text = self.text[:len(self.text) - len(text)]
        else:
            self.text = self.text + text
        self.redo_stack.append((action, text))

    def redo(self):
        if len(self.redo_stack) == 0:
            print("Nothing to redo")
            return
        action, text = self.redo_stack.pop()
        if action == "write":
            self.text = self.text + text
        else:
            self.text = self.text[:len(self.text) - len(text)]
        self.undo_stack.append((action, text))

    def show(self, label):
        print(label.ljust(22), repr(self.text))

editor = TextEditor()
editor.write("Hello")
editor.show("write('Hello')")
editor.write(" World")
editor.show("write(' World')")
editor.delete(3)
editor.show("delete(3)")
editor.undo()
editor.show("undo (delete)")
editor.undo()
editor.show("undo (write World)")
editor.redo()
editor.show("redo")
editor.redo()
editor.show("redo")
editor.redo()
editor.write("!")
editor.show("write('!')")
editor.redo()
