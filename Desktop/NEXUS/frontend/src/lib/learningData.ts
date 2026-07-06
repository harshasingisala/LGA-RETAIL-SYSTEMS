export type DomainKey = 'c' | 'python' | 'cybersecurity' | 'aiMl' | 'webDevelopment';

type ConceptNode = {
  id: string;
  label: string;
  description: string;
  state: 'STRONG' | 'IN_PROGRESS' | 'GAP' | 'MISCONCEPTION' | 'LOCKED' | 'UNEXPLORED';
  x: number;
  y: number;
};

type CalibrationQuestion = {
  id: string;
  text: string;
  options: string[];
  correctIndex: number;
  concept: string;
};

type MissionDefinition = {
  id: string;
  title: string;
  focus: string;
  recommendedMinutes: number;
  objective: string;
  why: string;
  explanation: string;
  example: string;
  task: string;
  resources?: { title: string; url: string }[];
};

type CheckpointQuestion = {
  id: string;
  prompt: string;
  options: { key: string; text: string; correct: boolean }[];
};

export type LearningDomain = {
  key: DomainKey;
  title: string;
  description: string;
  journeySize: string;
  conceptCount: number;
  difficulty: string;
  concepts: ConceptNode[];
  edges: [string, string][];
  calibrationQuestions: CalibrationQuestion[];
  missions: MissionDefinition[];
  checkpointQuestions: CheckpointQuestion[];
  resources: { title: string; url: string }[];
};

export const learningDomains: Record<DomainKey, LearningDomain> = {
  c: {
    key: 'c',
    title: 'C Programming',
    description: 'Core language fundamentals for efficient system-level code.',
    journeySize: '12 lessons',
    conceptCount: 12,
    difficulty: 'Beginner → Intermediate',
    concepts: [
      { id: 'programming_foundations', label: 'Programming Foundations', description: 'Core logic, syntax, and control flow.', state: 'IN_PROGRESS', x: -0.65, y: -0.5 },
      { id: 'variables_data_types', label: 'Variables & Data Types', description: 'Integers, floats, chars and type rules.', state: 'IN_PROGRESS', x: -0.2, y: -0.55 },
      { id: 'operators', label: 'Operators', description: 'Arithmetic, logical, and bitwise operations.', state: 'GAP', x: 0.25, y: -0.5 },
      { id: 'conditional_statements', label: 'Conditional Statements', description: 'if, else, and switch branching logic.', state: 'GAP', x: 0.7, y: -0.35 },
      { id: 'loops', label: 'Loops', description: 'for, while, and do-while repetition.', state: 'GAP', x: 0.75, y: 0.1 },
      { id: 'functions', label: 'Functions', description: 'Modular code and parameter passing.', state: 'LOCKED', x: 0.35, y: 0.3 },
      { id: 'arrays', label: 'Arrays', description: 'Indexed collections of values.', state: 'LOCKED', x: -0.05, y: 0.4 },
      { id: 'strings', label: 'Strings', description: 'Character arrays and text handling.', state: 'LOCKED', x: -0.5, y: 0.3 },
      { id: 'pointers', label: 'Pointers', description: 'Direct memory referencing and arithmetic.', state: 'LOCKED', x: 0.5, y: 0.55 },
      { id: 'structures', label: 'Structures', description: 'Custom data types and nested fields.', state: 'LOCKED', x: 0.8, y: 0.5 },
      { id: 'file_handling', label: 'File Handling', description: 'Reading and writing data streams.', state: 'UNEXPLORED', x: -0.7, y: 0.65 },
      { id: 'memory_management', label: 'Memory Management', description: 'Allocating, freeing, and debugging memory.', state: 'UNEXPLORED', x: 0.2, y: 0.75 },
    ],
    edges: [
      ['programming_foundations', 'variables_data_types'],
      ['variables_data_types', 'operators'],
      ['operators', 'conditional_statements'],
      ['conditional_statements', 'loops'],
      ['loops', 'functions'],
      ['functions', 'arrays'],
      ['arrays', 'strings'],
      ['functions', 'pointers'],
      ['pointers', 'structures'],
      ['structures', 'file_handling'],
      ['memory_management', 'file_handling'],
    ],
    calibrationQuestions: [
      {
        id: 'c_q1',
        text: 'What is the correct way to declare an integer variable in C?',
        options: ['integer x;', 'int x;', 'num x;', 'variable x;'],
        correctIndex: 1,
        concept: 'variables_data_types',
      },
      {
        id: 'c_q2',
        text: 'What does printf() do?',
        options: ['Takes input', 'Prints output', 'Creates a variable', 'Stops the program'],
        correctIndex: 1,
        concept: 'programming_foundations',
      },
      {
        id: 'c_q3',
        text: 'Which loop is commonly used when the number of iterations is known?',
        options: ['if', 'switch', 'for', 'break'],
        correctIndex: 2,
        concept: 'loops',
      },
      {
        id: 'c_q4',
        text: 'What is the first index of an array in C?',
        options: ['0', '1', '-1', 'Depends on compiler'],
        correctIndex: 0,
        concept: 'arrays',
      },
      {
        id: 'c_q5',
        text: 'Which symbol ends most C statements?',
        options: [':', ';', '.', ','],
        correctIndex: 1,
        concept: 'programming_foundations',
      },
    ],
    missions: [
      {
        id: 'mission_c_loops',
        title: 'Control Repetition with Loops',
        focus: 'Loops',
        recommendedMinutes: 18,
        objective: 'Understand how repeated instructions can be expressed without duplicating code.',
        why: 'Loops are the gateway from simple statements to algorithms, making code scalable and maintainable.',
        explanation: 'In C, loops let you repeat a block of statements until a condition changes. The for loop is best when you know how many times to repeat. The while loop keeps running while its condition is true. Use loops to iterate across arrays and process events without copying logic.',
        example: 'for (int i = 0; i < 5; i++) {\n  printf("%d\\n", i);\n}\n\nint count = 0;\nwhile (count < 5) {\n  count++;\n}',
        task: 'Write a short program that prints the numbers 0 through 4 using a for loop, then describe how the loop stops.',
        resources: [
          { title: 'C Control Structures', url: 'https://en.cppreference.com/w/c/language/for' },
        ],
      },
    ],
    checkpointQuestions: [
      {
        id: 'c_cp_1',
        prompt: 'Which line correctly prints the value of x in C?',
        options: [
          { key: 'A', text: 'printf("x = %d", x);', correct: true },
          { key: 'B', text: 'echo(x);', correct: false },
          { key: 'C', text: 'print(x);', correct: false },
          { key: 'D', text: 'console.log(x);', correct: false },
        ],
      },
      {
        id: 'c_cp_2',
        prompt: 'What is the output from this code?\nint a = 2; int b = 3; printf("%d", a + b);',
        options: [
          { key: 'A', text: '5', correct: true },
          { key: 'B', text: '23', correct: false },
          { key: 'C', text: 'a + b', correct: false },
          { key: 'D', text: 'Error', correct: false },
        ],
      },
      {
        id: 'c_cp_3',
        prompt: 'Which concept unlocks arrays and string handling after mastering loops?',
        options: [
          { key: 'A', text: 'Pointers', correct: false },
          { key: 'B', text: 'Functions', correct: true },
          { key: 'C', text: 'Structures', correct: false },
          { key: 'D', text: 'File Handling', correct: false },
        ],
      },
    ],
    resources: [
      { title: 'C Language Basics', url: 'https://en.cppreference.com/w/c/language' },
      { title: 'Learn C with Examples', url: 'https://www.learn-c.org/' },
    ],
  },
  python: {
    key: 'python',
    title: 'Python Programming',
    description: 'Beginner-friendly Python foundations for scripting and automation.',
    journeySize: '11 lessons',
    conceptCount: 11,
    difficulty: 'Beginner → Applied',
    concepts: [
      { id: 'programming_foundations', label: 'Programming Foundations', description: 'Syntax, variables, and code flow.', state: 'STRONG', x: -0.7, y: -0.4 },
      { id: 'variables_types', label: 'Variables & Types', description: 'Dynamic typing and value assignment.', state: 'IN_PROGRESS', x: -0.3, y: -0.55 },
      { id: 'conditions', label: 'Conditions', description: 'if, elif, and boolean logic.', state: 'IN_PROGRESS', x: 0.15, y: -0.4 },
      { id: 'loops', label: 'Loops', description: 'for and while iteration patterns.', state: 'GAP', x: 0.6, y: -0.2 },
      { id: 'functions', label: 'Functions', description: 'Reusable behavior and parameters.', state: 'LOCKED', x: 0.8, y: 0.2 },
      { id: 'lists_tuples', label: 'Lists & Tuples', description: 'Ordered collections and immutability.', state: 'LOCKED', x: 0.35, y: 0.45 },
      { id: 'dictionaries_sets', label: 'Dictionaries & Sets', description: 'Keyed data and unique values.', state: 'LOCKED', x: -0.1, y: 0.5 },
      { id: 'modules', label: 'Modules', description: 'Reuse code with imports and packages.', state: 'UNEXPLORED', x: -0.5, y: 0.25 },
      { id: 'file_handling', label: 'File Handling', description: 'Read/write files and data streams.', state: 'UNEXPLORED', x: 0.65, y: 0.55 },
      { id: 'error_handling', label: 'Error Handling', description: 'Exceptions and safe execution.', state: 'UNEXPLORED', x: 0.15, y: 0.75 },
      { id: 'oop_apis', label: 'OOP & APIs', description: 'Objects, classes, and integration.', state: 'UNEXPLORED', x: -0.6, y: 0.75 },
    ],
    edges: [
      ['programming_foundations', 'variables_types'],
      ['variables_types', 'conditions'],
      ['conditions', 'loops'],
      ['loops', 'functions'],
      ['functions', 'lists_tuples'],
      ['lists_tuples', 'dictionaries_sets'],
      ['functions', 'modules'],
      ['modules', 'file_handling'],
      ['modules', 'error_handling'],
      ['functions', 'oop_apis'],
    ],
    calibrationQuestions: [
      {
        id: 'py_q1',
        text: 'Which function displays output in Python?',
        options: ['echo()', 'display()', 'print()', 'output()'],
        correctIndex: 2,
        concept: 'programming_foundations',
      },
      {
        id: 'py_q2',
        text: 'Which of these creates a list?',
        options: ['(1, 2, 3)', '[1, 2, 3]', '{1:2}', '<1,2,3>'],
        correctIndex: 1,
        concept: 'lists_tuples',
      },
      {
        id: 'py_q3',
        text: 'Which keyword defines a function?',
        options: ['function', 'func', 'define', 'def'],
        correctIndex: 3,
        concept: 'functions',
      },
      {
        id: 'py_q4',
        text: 'What is the first index of a Python list?',
        options: ['0', '1', '-1', 'None of the above'],
        correctIndex: 0,
        concept: 'lists_tuples',
      },
      {
        id: 'py_q5',
        text: 'Which loop iterates directly over items in a list?',
        options: ['while loop', 'for loop', 'do-while loop', 'repeat loop'],
        correctIndex: 1,
        concept: 'loops',
      },
    ],
    missions: [
      {
        id: 'mission_py_loops',
        title: 'Iterate with Purpose in Python',
        focus: 'Loops',
        recommendedMinutes: 18,
        objective: 'Use Python loops to process items without repeating code.',
        why: 'Loops are essential for automation and data processing, letting you write compact, readable scripts.',
        explanation: 'The for loop in Python iterates directly over items in a sequence like a list or string. A while loop repeats while a condition holds true. Combining loops with lists lets you process data sets efficiently.',
        example: 'items = ["apple", "banana", "cherry"]\nfor fruit in items:\n    print(fruit)\n\ncount = 0\nwhile count < 3:\n    count += 1\n    print(count)',
        task: 'Write a Python loop that prints each item in a list of three names, then explain why this is easier than writing three print statements.',
        resources: [
          { title: 'Python Loops', url: 'https://docs.python.org/3/tutorial/controlflow.html#for-statements' },
        ],
      },
    ],
    checkpointQuestions: [
      {
        id: 'py_cp_1',
        prompt: 'Which code creates a list in Python?',
        options: [
          { key: 'A', text: '[1, 2, 3]', correct: true },
          { key: 'B', text: '(1, 2, 3)', correct: false },
          { key: 'C', text: '{1: 2}', correct: false },
          { key: 'D', text: '<1,2,3>', correct: false },
        ],
      },
      {
        id: 'py_cp_2',
        prompt: 'What does this code print?\nfor i in range(3):\n    print(i)',
        options: [
          { key: 'A', text: '0 1 2', correct: true },
          { key: 'B', text: '1 2 3', correct: false },
          { key: 'C', text: '0 1 2 3', correct: false },
          { key: 'D', text: 'Error', correct: false },
        ],
      },
      {
        id: 'py_cp_3',
        prompt: 'What keyword starts a function definition in Python?',
        options: [
          { key: 'A', text: 'def', correct: true },
          { key: 'B', text: 'func', correct: false },
          { key: 'C', text: 'function', correct: false },
          { key: 'D', text: 'define', correct: false },
        ],
      },
    ],
    resources: [
      { title: 'Python Official Tutorial', url: 'https://docs.python.org/3/tutorial/' },
      { title: 'Real Python', url: 'https://realpython.com/' },
    ],
  },
  cybersecurity: {
    key: 'cybersecurity',
    title: 'Cybersecurity',
    description: 'Defensive fundamentals for protecting systems and data.',
    journeySize: '10 lessons',
    conceptCount: 10,
    difficulty: 'Beginner → Defensive',
    concepts: [
      { id: 'security_foundations', label: 'Security Foundations', description: 'Core defensive principles and mindset.', state: 'IN_PROGRESS', x: -0.7, y: -0.45 },
      { id: 'cia_triad', label: 'CIA Triad', description: 'Confidentiality, Integrity, Availability.', state: 'IN_PROGRESS', x: -0.2, y: -0.55 },
      { id: 'threats_vulnerabilities', label: 'Threats & Vulnerabilities', description: 'Common attack types and weak points.', state: 'GAP', x: 0.25, y: -0.4 },
      { id: 'authentication', label: 'Authentication', description: 'Verifying identity and access control.', state: 'LOCKED', x: 0.7, y: -0.2 },
      { id: 'password_security', label: 'Password Security', description: 'Strong credentials and management.', state: 'LOCKED', x: 0.75, y: 0.15 },
      { id: 'network_basics', label: 'Networking Basics', description: 'Packet flow, services, and firewalls.', state: 'LOCKED', x: 0.35, y: 0.45 },
      { id: 'web_security', label: 'Web Security Basics', description: 'SQLi, XSS, CSRF, secure headers.', state: 'UNEXPLORED', x: -0.1, y: 0.45 },
      { id: 'cryptography', label: 'Cryptography Fundamentals', description: 'Encryption, hashing, and keys.', state: 'UNEXPLORED', x: 0.55, y: 0.65 },
      { id: 'secure_coding', label: 'Secure Coding', description: 'Avoid vulnerabilities while building software.', state: 'UNEXPLORED', x: -0.6, y: 0.75 },
      { id: 'incident_response', label: 'Incident Response', description: 'Detecting, containing, and recovering from breaches.', state: 'UNEXPLORED', x: 0.2, y: 0.8 },
    ],
    edges: [
      ['security_foundations', 'cia_triad'],
      ['cia_triad', 'threats_vulnerabilities'],
      ['threats_vulnerabilities', 'authentication'],
      ['authentication', 'password_security'],
      ['password_security', 'network_basics'],
      ['network_basics', 'web_security'],
      ['web_security', 'cryptography'],
      ['cryptography', 'secure_coding'],
      ['secure_coding', 'incident_response'],
    ],
    calibrationQuestions: [
      {
        id: 'sec_q1',
        text: 'What is phishing?',
        options: ['A secure login process', 'A fraudulent attempt to trick users into revealing information', 'Encryption of emails', 'A firewall configuration'],
        correctIndex: 1,
        concept: 'threats_vulnerabilities',
      },
      {
        id: 'sec_q2',
        text: 'What does encryption primarily do?',
        options: ['Speeds up network traffic', 'Makes information easier to read', 'Transforms readable information into protected coded form', 'Deletes old files'],
        correctIndex: 2,
        concept: 'cryptography',
      },
      {
        id: 'sec_q3',
        text: 'What is authentication?',
        options: ['Verifying identity', 'Stopping malware', 'Encrypting data', 'Scanning networks'],
        correctIndex: 0,
        concept: 'authentication',
      },
      {
        id: 'sec_q4',
        text: 'Which password is generally stronger?',
        options: ['password123', 'hunter2', 'Tr0ub4dor&3', 'letmein'],
        correctIndex: 2,
        concept: 'password_security',
      },
      {
        id: 'sec_q5',
        text: 'What is malware?',
        options: ['A network sensor', 'Software designed to harm or gain unauthorized access', 'A backup utility', 'A type of encryption key'],
        correctIndex: 1,
        concept: 'security_foundations',
      },
    ],
    missions: [
      {
        id: 'mission_sec_phishing',
        title: 'Build a Defensive Mindset',
        focus: 'Threats & Vulnerabilities',
        recommendedMinutes: 20,
        objective: 'Learn how attackers trick users and how to recognize the signs of social engineering.',
        why: 'Defensive awareness is the first line of cybersecurity. Many breaches begin with a simple phishing message.',
        explanation: 'Phishing is a deceptive technique where attackers pretend to be trusted parties to steal credentials or install malware. Recognizing suspicious URLs, unexpected attachments, and unusual requests helps you stop attacks before they start.',
        example: 'If an email claims to be from IT and asks for your password, do not reply. Instead, verify the sender through a separate channel.',
        task: 'Review three example emails and identify which ones are phishing attempts. Explain what made each one suspicious.',
        resources: [
          { title: 'OWASP Top 10', url: 'https://owasp.org/www-project-top-ten/' },
        ],
      },
    ],
    checkpointQuestions: [
      {
        id: 'sec_cp_1',
        prompt: 'What is the best reason to use a long, unique password for each account?',
        options: [
          { key: 'A', text: 'It makes passwords easier to remember', correct: false },
          { key: 'B', text: 'It reduces the impact of a single breach', correct: true },
          { key: 'C', text: 'It improves network speed', correct: false },
          { key: 'D', text: 'It prevents phishing', correct: false },
        ],
      },
      {
        id: 'sec_cp_2',
        prompt: 'Which definition best matches encryption?',
        options: [
          { key: 'A', text: 'A tool for debugging code', correct: false },
          { key: 'B', text: 'A method to verify user identity', correct: false },
          { key: 'C', text: 'Turning readable data into protected form', correct: true },
          { key: 'D', text: 'A way to scan networks for intrusions', correct: false },
        ],
      },
      {
        id: 'sec_cp_3',
        prompt: 'What does authentication confirm?',
        options: [
          { key: 'A', text: 'The origin of a file', correct: false },
          { key: 'B', text: 'The identity of a user or system', correct: true },
          { key: 'C', text: 'The strength of a password', correct: false },
          { key: 'D', text: 'The speed of a network connection', correct: false },
        ],
      },
    ],
    resources: [
      { title: 'Cybersecurity Basics', url: 'https://www.cisa.gov/cybersecurity' },
      { title: 'NIST Cybersecurity Framework', url: 'https://www.nist.gov/cyberframework' },
    ],
  },
  aiMl: {
    key: 'aiMl',
    title: 'AI & Machine Learning',
    description: 'Introductory AI and ML concepts with practical Python context.',
    journeySize: '11 lessons',
    conceptCount: 11,
    difficulty: 'Beginner → Applied',
    concepts: [
      { id: 'ai_foundations', label: 'AI Foundations', description: 'What AI is and how it is used.', state: 'IN_PROGRESS', x: -0.6, y: -0.5 },
      { id: 'python_for_data', label: 'Python for Data', description: 'Basic Python tools for datasets.', state: 'IN_PROGRESS', x: -0.2, y: -0.6 },
      { id: 'data_preparation', label: 'Data Preparation', description: 'Cleaning and shaping data for models.', state: 'GAP', x: 0.2, y: -0.35 },
      { id: 'features_labels', label: 'Features & Labels', description: 'What inputs and outputs mean.', state: 'GAP', x: 0.6, y: -0.15 },
      { id: 'supervised_learning', label: 'Supervised Learning', description: 'Training with labeled examples.', state: 'LOCKED', x: 0.8, y: 0.1 },
      { id: 'classification', label: 'Classification', description: 'Predicting categories from data.', state: 'LOCKED', x: 0.45, y: 0.4 },
      { id: 'regression', label: 'Regression', description: 'Predicting numeric values.', state: 'LOCKED', x: -0.1, y: 0.45 },
      { id: 'model_evaluation', label: 'Model Evaluation', description: 'Accuracy, validation, and metrics.', state: 'UNEXPLORED', x: 0.7, y: 0.6 },
      { id: 'overfitting', label: 'Overfitting', description: 'When models memorize training data.', state: 'UNEXPLORED', x: -0.5, y: 0.7 },
      { id: 'neural_networks', label: 'Neural Network Basics', description: 'Layers, neurons, and activations.', state: 'UNEXPLORED', x: 0.2, y: 0.8 },
      { id: 'responsible_ai', label: 'Responsible AI', description: 'Bias, fairness, and ethical design.', state: 'UNEXPLORED', x: -0.7, y: 0.2 },
    ],
    edges: [
      ['ai_foundations', 'python_for_data'],
      ['python_for_data', 'data_preparation'],
      ['data_preparation', 'features_labels'],
      ['features_labels', 'supervised_learning'],
      ['supervised_learning', 'classification'],
      ['supervised_learning', 'regression'],
      ['classification', 'model_evaluation'],
      ['regression', 'model_evaluation'],
      ['model_evaluation', 'overfitting'],
      ['model_evaluation', 'neural_networks'],
      ['ai_foundations', 'responsible_ai'],
    ],
    calibrationQuestions: [
      {
        id: 'ai_q1',
        text: 'What is machine learning?',
        options: ['A programming language', 'Systems learning patterns from data to make predictions', 'A hardware device', 'A type of database'],
        correctIndex: 1,
        concept: 'ai_foundations',
      },
      {
        id: 'ai_q2',
        text: 'What is a dataset?',
        options: ['A single number', 'A type of computer', 'A structured collection of data used for analysis', 'A programming loop'],
        correctIndex: 2,
        concept: 'data_preparation',
      },
      {
        id: 'ai_q3',
        text: 'What does model training mean?',
        options: ['Installing software', 'Adjusting a model based on data and an objective', 'Choosing a database', 'Writing documentation'],
        correctIndex: 1,
        concept: 'supervised_learning',
      },
      {
        id: 'ai_q4',
        text: 'What is classification?',
        options: ['Finding numerical trends', 'Predicting a category or class', 'Saving files', 'Encrypting data'],
        correctIndex: 1,
        concept: 'classification',
      },
      {
        id: 'ai_q5',
        text: 'Which is an example of supervised learning?',
        options: ['A model clustering plants by features without labels', 'A model trained on labeled emails to detect spam', 'A random data generator', 'A mathematics textbook'],
        correctIndex: 1,
        concept: 'supervised_learning',
      },
    ],
    missions: [
      {
        id: 'mission_ai_classification',
        title: 'Train Your First Classification Model',
        focus: 'Classification',
        recommendedMinutes: 22,
        objective: 'Understand how labeled examples teach a model to separate categories.',
        why: 'Classification is the backbone of many AI applications, from spam detection to image recognition.',
        explanation: 'A classification model learns from data pairs of inputs and labels. During training, it adjusts internal parameters so new inputs are mapped to the correct category. The quality of the labels and features determines how well the model learns.',
        example: 'Given a dataset of emails labeled "spam" or "not spam", the model learns patterns like keywords and sender behavior to classify new messages.',
        task: 'Describe one feature that could help a spam detector tell spam from legitimate email.',
        resources: [
          { title: 'Supervised Learning Overview', url: 'https://developers.google.com/machine-learning/crash-course' },
        ],
      },
    ],
    checkpointQuestions: [
      {
        id: 'ai_cp_1',
        prompt: 'What is a dataset?',
        options: [
          { key: 'A', text: 'A programming language', correct: false },
          { key: 'B', text: 'A structured collection of data for analysis', correct: true },
          { key: 'C', text: 'A training algorithm', correct: false },
          { key: 'D', text: 'A visualization chart', correct: false },
        ],
      },
      {
        id: 'ai_cp_2',
        prompt: 'What does classification predict?',
        options: [
          { key: 'A', text: 'A category or class', correct: true },
          { key: 'B', text: 'A numerical total', correct: false },
          { key: 'C', text: 'A software error', correct: false },
          { key: 'D', text: 'A network address', correct: false },
        ],
      },
      {
        id: 'ai_cp_3',
        prompt: 'Which example uses supervised learning?',
        options: [
          { key: 'A', text: 'Grouping news articles without labels', correct: false },
          { key: 'B', text: 'Training a model on labeled spam emails', correct: true },
          { key: 'C', text: 'Randomly generating text', correct: false },
          { key: 'D', text: 'Writing a story by hand', correct: false },
        ],
      },
    ],
    resources: [
      { title: 'AI Primer', url: 'https://ai.google/education/' },
      { title: 'ML Basics', url: 'https://developers.google.com/machine-learning/crash-course' },
    ],
  },
  webDevelopment: {
    key: 'webDevelopment',
    title: 'Web Development',
    description: 'Modern frontend and backend fundamentals for building interactive apps.',
    journeySize: '12 lessons',
    conceptCount: 12,
    difficulty: 'Beginner → Full Stack',
    concepts: [
      { id: 'web_foundations', label: 'Web Foundations', description: 'How the web works and core architecture.', state: 'IN_PROGRESS', x: -0.7, y: -0.45 },
      { id: 'html', label: 'HTML', description: 'Structuring webpage content.', state: 'IN_PROGRESS', x: -0.3, y: -0.55 },
      { id: 'css', label: 'CSS', description: 'Styling and layout.', state: 'IN_PROGRESS', x: 0.1, y: -0.35 },
      { id: 'responsive_design', label: 'Responsive Design', description: 'Adaptive layouts for all screens.', state: 'GAP', x: 0.5, y: -0.2 },
      { id: 'javascript_fundamentals', label: 'JavaScript Fundamentals', description: 'Browser behavior and scripting.', state: 'GAP', x: 0.8, y: 0.05 },
      { id: 'dom', label: 'DOM', description: 'Document Object Model and page updates.', state: 'LOCKED', x: 0.4, y: 0.4 },
      { id: 'async_js', label: 'Async JavaScript', description: 'Promises, fetch, and event loops.', state: 'LOCKED', x: -0.1, y: 0.45 },
      { id: 'apis', label: 'APIs', description: 'Connecting frontend and backend services.', state: 'UNEXPLORED', x: 0.7, y: 0.7 },
      { id: 'frontend_frameworks', label: 'Frontend Framework Concepts', description: 'Component-based UI and state.', state: 'UNEXPLORED', x: -0.6, y: 0.75 },
      { id: 'backend_fundamentals', label: 'Backend Fundamentals', description: 'Server logic and data flow.', state: 'UNEXPLORED', x: 0.2, y: 0.8 },
      { id: 'databases', label: 'Databases', description: 'Persistent storage and queries.', state: 'UNEXPLORED', x: -0.35, y: 0.25 },
      { id: 'deployment', label: 'Deployment', description: 'Publishing apps to the web.', state: 'UNEXPLORED', x: 0.5, y: 0.4 },
    ],
    edges: [
      ['web_foundations', 'html'],
      ['html', 'css'],
      ['css', 'responsive_design'],
      ['html', 'javascript_fundamentals'],
      ['javascript_fundamentals', 'dom'],
      ['javascript_fundamentals', 'async_js'],
      ['dom', 'apis'],
      ['backend_fundamentals', 'apis'],
      ['backend_fundamentals', 'databases'],
      ['apis', 'frontend_frameworks'],
      ['databases', 'deployment'],
    ],
    calibrationQuestions: [
      {
        id: 'web_q1',
        text: 'What is HTML mainly used for?',
        options: ['Styling pages', 'Structuring webpage content', 'Running server code', 'Encrypting traffic'],
        correctIndex: 1,
        concept: 'html',
      },
      {
        id: 'web_q2',
        text: 'What is CSS mainly used for?',
        options: ['Styling and layout', 'Handling server requests', 'Storing data', 'Compiling code'],
        correctIndex: 0,
        concept: 'css',
      },
      {
        id: 'web_q3',
        text: 'What is JavaScript commonly used for in the browser?',
        options: ['Data storage', 'Page structure', 'Behavior and interactivity', 'Server authorization'],
        correctIndex: 2,
        concept: 'javascript_fundamentals',
      },
      {
        id: 'web_q4',
        text: 'What does frontend mean?',
        options: ['The user-facing part of an application', 'The backend server logic', 'The database schema', 'The network protocols'],
        correctIndex: 0,
        concept: 'web_foundations',
      },
      {
        id: 'web_q5',
        text: 'What does a backend commonly handle?',
        options: ['Page layout and styling', 'User-facing visuals', 'Server logic and APIs', 'Browser compatibility'],
        correctIndex: 2,
        concept: 'backend_fundamentals',
      },
    ],
    missions: [
      {
        id: 'mission_web_dom',
        title: 'Make the Page React',
        focus: 'DOM',
        recommendedMinutes: 20,
        objective: 'Learn how JavaScript interacts with HTML structure to update the page dynamically.',
        why: 'Dynamic pages are the foundation of modern web applications. Manipulating the DOM unlocks interactive experiences.',
        explanation: 'The DOM is the browser\'s model of the page as objects. JavaScript can read and change these objects, allowing buttons to respond, content to update, and pages to react to user input.',
        example: 'const title = document.querySelector("h1");\ntitle.textContent = "Hello Nexus";',
        task: 'Identify one DOM element on a sample page and write a JavaScript command that updates its text.',
        resources: [
          { title: 'MDN DOM Guide', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model/Introduction' },
        ],
      },
    ],
    checkpointQuestions: [
      {
        id: 'web_cp_1',
        prompt: 'Which tag defines the structure of a webpage?',
        options: [
          { key: 'A', text: '<html>', correct: true },
          { key: 'B', text: '<style>', correct: false },
          { key: 'C', text: '<script>', correct: false },
          { key: 'D', text: '<link>', correct: false },
        ],
      },
      {
        id: 'web_cp_2',
        prompt: 'What does CSS control?',
        options: [
          { key: 'A', text: 'The page content', correct: false },
          { key: 'B', text: 'The browser engine', correct: false },
          { key: 'C', text: 'The styling and layout', correct: true },
          { key: 'D', text: 'Backend APIs', correct: false },
        ],
      },
      {
        id: 'web_cp_3',
        prompt: 'What does a backend commonly handle?',
        options: [
          { key: 'A', text: 'User-facing layout', correct: false },
          { key: 'B', text: 'Server logic and APIs', correct: true },
          { key: 'C', text: 'Font selection', correct: false },
          { key: 'D', text: 'Client-side animations', correct: false },
        ],
      },
    ],
    resources: [
      { title: 'MDN Web Docs', url: 'https://developer.mozilla.org/' },
      { title: 'FreeCodeCamp', url: 'https://www.freecodecamp.org/' },
    ],
  },
};
