// Original LearnLoop lesson text. Technical claims follow the official Python tutorial.
export default {
  id: 'python-basics',
  title: 'Python Programming',
  category: 'Programming',
  level: 'Beginner',
  version: 1,
  thumbnail: '/thumbnails/python.jpg',
  summary: 'Write small Python programs using variables, decisions, loops, functions and collections.',
  description:
    'You will learn how Python stores values, how a program makes decisions and repeats work, and how to organise code into functions that operate on lists and dictionaries. By the end you can read and write short scripts such as a grade calculator or a word counter.',
  audience: 'Students and self-learners writing their first programs.',
  prerequisites: 'None. To run the examples you need Python 3 on a computer, or any online Python editor.',
  outcomes: [
    'Choose a suitable data type and convert between types',
    'Control program flow with if, for and while',
    'Write functions with parameters and return values',
    'Store and search data with lists and dictionaries',
  ],
  source: { name: 'LearnLoop original content', reference: 'https://docs.python.org/3/tutorial/', licence: 'Original content' },
  lessons: [
    {
      id: 'py-01',
      title: 'Variables and data types',
      minutes: 12,
      objective: 'Store values in variables, recognise the four basic types and convert between them.',
      sections: [
        {
          heading: 'Names that refer to values',
          blocks: [
            { type: 'p', text: 'A variable is a name that refers to a value. You create one with the assignment operator, a single equals sign. The name goes on the left and the value goes on the right.' },
            { type: 'code', language: 'python', code: 'course = "Python"\nlessons = 3\nprint(course, lessons)   # Python 3' },
            { type: 'p', text: 'Assignment is not a statement of mathematical equality. The line count = count + 1 means: work out the old value plus one, then make the name count refer to that result.' },
          ],
        },
        {
          heading: 'The four basic types',
          blocks: [
            { type: 'p', text: 'Every value has a type, and the type decides what you can do with the value.' },
            { type: 'table', head: ['Type', 'Holds', 'Example'], rows: [['int', 'Whole numbers', '42'], ['float', 'Numbers with a decimal point', '3.5'], ['str', 'Text', '"hello"'], ['bool', 'True or False', 'True']] },
            { type: 'code', language: 'python', code: 'price = 19.5\nprint(type(price))       # <class \'float\'>\nprint(7 / 2)             # 3.5  (true division)\nprint(7 // 2)            # 3    (floor division)\nprint(7 % 2)             # 1    (remainder)' },
          ],
        },
        {
          heading: 'Converting between types',
          blocks: [
            { type: 'p', text: 'The built-in input() function always returns a string, even when the user types digits. Convert it with int() or float() before doing arithmetic.' },
            { type: 'code', language: 'python', code: 'age_text = input("Your age: ")   # for example "18"\nage = int(age_text)\nprint("Next year you will be", age + 1)' },
            { type: 'note', text: 'Adding a string to a number, as in "5" + 1, raises a TypeError. Python does not guess which of the two you meant.' },
          ],
        },
      ],
      takeaways: [
        'A variable is a name bound to a value with =.',
        'int, float, str and bool cover most beginner programs.',
        'input() returns text, so convert it before calculating.',
      ],
      terms: ['variable', 'assignment', 'data type', 'type conversion'],
      quiz: [
        { q: 'What does input() return when the user types 25?', options: ['The integer 25', 'The string "25"', 'The float 25.0', 'True'], answer: 1, why: 'input() always returns a string. Use int() to turn it into a number.' },
        { q: 'What is the value of 9 // 4?', options: ['2.25', '1', '2', '3'], answer: 2, why: '// is floor division: it divides and rounds down, so 2.25 becomes 2.' },
        { q: 'Which value has the type bool?', options: ['"True"', '1.0', 'False', '"0"'], answer: 2, why: 'False without quotes is a boolean. Anything in quotes is a string.' },
      ],
    },
    {
      id: 'py-02',
      title: 'Conditions and loops',
      minutes: 15,
      objective: 'Make decisions with if statements and repeat work with for and while loops.',
      sections: [
        {
          heading: 'Making decisions',
          blocks: [
            { type: 'p', text: 'An if statement runs a block of code only when a condition is True. Add elif for further conditions and else for everything left over. Python checks them from top to bottom and runs the first block that matches.' },
            { type: 'code', language: 'python', code: 'score = 72\n\nif score >= 90:\n    grade = "A"\nelif score >= 60:\n    grade = "Pass"\nelse:\n    grade = "Retry"\n\nprint(grade)   # Pass' },
            { type: 'note', text: 'Indentation is part of the syntax. The indented lines belong to the statement above them. The usual style is four spaces.' },
          ],
        },
        {
          heading: 'Repeating with for',
          blocks: [
            { type: 'p', text: 'A for loop visits each item of a sequence. range(n) produces the numbers from 0 up to, but not including, n.' },
            { type: 'code', language: 'python', code: 'total = 0\nfor number in range(1, 5):   # 1, 2, 3, 4\n    total += number\nprint(total)                 # 10' },
          ],
        },
        {
          heading: 'Repeating with while',
          blocks: [
            { type: 'p', text: 'A while loop repeats as long as its condition stays True. Use it when you do not know in advance how many repetitions you need. Something inside the loop must eventually make the condition False.' },
            { type: 'code', language: 'python', code: 'balance = 100\nyears = 0\nwhile balance < 150:\n    balance *= 1.10\n    years += 1\nprint(years)   # 5' },
            { type: 'p', text: 'The keyword break leaves a loop immediately, and continue skips to the next repetition.' },
          ],
        },
      ],
      takeaways: [
        'Only the first matching branch of if / elif / else runs.',
        'Use for to walk through a sequence and while to wait for a condition to change.',
        'range() stops before its end value.',
      ],
      terms: ['condition', 'branch', 'iteration', 'indentation'],
      quiz: [
        { q: 'How many times does the body of "for i in range(3)" run?', options: ['2', '3', '4', 'Until you press a key'], answer: 1, why: 'range(3) yields 0, 1 and 2: three values.' },
        { q: 'score is 95 and the checks are: if score >= 60, then elif score >= 90. Which block runs?', options: ['Only the first', 'Only the second', 'Both', 'Neither'], answer: 0, why: 'Python runs the first true branch and skips the rest, so the order of conditions matters.' },
        { q: 'Which statement leaves a loop immediately?', options: ['continue', 'stop', 'break', 'pass'], answer: 2, why: 'break exits the loop. continue only skips the current repetition.' },
      ],
    },
    {
      id: 'py-03',
      title: 'Functions and collections',
      minutes: 18,
      objective: 'Group code into functions and work with lists and dictionaries.',
      sections: [
        {
          heading: 'Writing a function',
          blocks: [
            { type: 'p', text: 'A function is a named block of code that you can run whenever you need it. Parameters receive the inputs, and return sends a result back to the caller.' },
            { type: 'code', language: 'python', code: 'def average(values):\n    if not values:\n        return 0\n    return sum(values) / len(values)\n\nprint(average([70, 80, 90]))   # 80.0' },
            { type: 'p', text: 'A function without a return statement returns None. Printing a value shows it on screen but does not give it back to your program.' },
          ],
        },
        {
          heading: 'Lists',
          blocks: [
            { type: 'p', text: 'A list keeps items in order and can be changed. Positions start at 0, and negative positions count from the end.' },
            { type: 'code', language: 'python', code: 'topics = ["loops", "lists"]\ntopics.append("functions")\nprint(topics[0])     # loops\nprint(topics[-1])    # functions\nprint(len(topics))   # 3' },
          ],
        },
        {
          heading: 'Dictionaries',
          blocks: [
            { type: 'p', text: 'A dictionary maps keys to values. Use it when you want to look something up by name instead of by position.' },
            { type: 'code', language: 'python', code: 'def count_words(sentence):\n    counts = {}\n    for word in sentence.lower().split():\n        counts[word] = counts.get(word, 0) + 1\n    return counts\n\nprint(count_words("to be or not to be"))\n# {\'to\': 2, \'be\': 2, \'or\': 1, \'not\': 1}' },
          ],
        },
      ],
      takeaways: [
        'return hands a value back; print only displays it.',
        'Lists are ordered and indexed from 0.',
        'Dictionaries look values up by key, and get() supplies a default for missing keys.',
      ],
      terms: ['function', 'parameter', 'list', 'dictionary'],
      quiz: [
        { q: 'What does a function return if it has no return statement?', options: ['0', 'An empty string', 'None', 'The last printed value'], answer: 2, why: 'Python returns None when a function finishes without an explicit return value.' },
        { q: 'items = [4, 8, 15]. What is items[-1]?', options: ['4', '8', '15', 'An error'], answer: 2, why: 'Index -1 refers to the last item.' },
        { q: 'Which structure suits looking up a phone number by a person\'s name?', options: ['A dictionary', 'A boolean', 'A range', 'A float'], answer: 0, why: 'A dictionary maps a key (the name) directly to a value (the number).' },
      ],
    },
  ],
};
